from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import requests


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


@api_router.get("/")
async def root():
    return {"message": "Hello World"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


# ---------------------------------------------------------------------------
# Commodity prices (Yahoo Finance proxy with BRL conversion)
# ---------------------------------------------------------------------------

YAHOO_CHART = "https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?interval=1d&range=5d"
LB_PER_KG = 2.2046226218

# (symbol, display_name, unit, brl_per_unit_converter(price_usd, fx_brl))
# Yahoo futures quotes:
#  - ZS=F (Soybean): US cents per bushel (1 bushel = 27.2155 kg)
#  - ZC=F (Corn): US cents per bushel (1 bushel = 25.4012 kg)
#  - KC=F (Coffee Arabica): US cents per lb
#  - LE=F (Live Cattle): US cents per lb
#  - CT=F (Cotton): US cents per lb
#  - SB=F (Sugar #11): US cents per lb
def _per_saca60_from_bushel(price_cents_per_bu, fx, kg_per_bu):
    usd_per_kg = (price_cents_per_bu / 100.0) / kg_per_bu
    return usd_per_kg * 60.0 * fx


def _per_saca60_from_lb(price_cents_per_lb, fx):
    usd_per_lb = price_cents_per_lb / 100.0
    return usd_per_lb * (60.0 * LB_PER_KG) * fx


def _per_arroba_from_lb(price_cents_per_lb, fx):
    usd_per_lb = price_cents_per_lb / 100.0
    return usd_per_lb * (15.0 * LB_PER_KG) * fx


def _per_saca50_from_lb(price_cents_per_lb, fx):
    usd_per_lb = price_cents_per_lb / 100.0
    return usd_per_lb * (50.0 * LB_PER_KG) * fx


COMMODITIES = [
    {"name": "Soja", "unit": "saca 60kg", "symbol": "ZS=F",
     "to_brl": lambda p, fx: _per_saca60_from_bushel(p, fx, 27.2155)},
    {"name": "Milho", "unit": "saca 60kg", "symbol": "ZC=F",
     "to_brl": lambda p, fx: _per_saca60_from_bushel(p, fx, 25.4012)},
    {"name": "Café Arábica", "unit": "saca 60kg", "symbol": "KC=F",
     "to_brl": lambda p, fx: _per_saca60_from_lb(p, fx)},
    {"name": "Boi Gordo", "unit": "arroba (@)", "symbol": "LE=F",
     "to_brl": lambda p, fx: _per_arroba_from_lb(p, fx)},
    {"name": "Algodão", "unit": "arroba (@)", "symbol": "CT=F",
     "to_brl": lambda p, fx: _per_arroba_from_lb(p, fx)},
    {"name": "Açúcar", "unit": "saca 50kg", "symbol": "SB=F",
     "to_brl": lambda p, fx: _per_saca50_from_lb(p, fx)},
]


def _fetch_yahoo(symbol: str):
    headers = {"User-Agent": "Mozilla/5.0 (compatible; CampoVivo/1.0)"}
    r = requests.get(YAHOO_CHART.format(symbol=symbol), headers=headers, timeout=8)
    r.raise_for_status()
    data = r.json()
    result = data.get("chart", {}).get("result", [])
    if not result:
        raise ValueError(f"No data for {symbol}")
    meta = result[0]["meta"]
    price = meta.get("regularMarketPrice")
    prev = meta.get("chartPreviousClose") or meta.get("previousClose")
    if price is None or prev is None:
        raise ValueError(f"Missing price for {symbol}")
    return float(price), float(prev)


def _fmt_brl(value: float) -> str:
    # 1234.56 -> "R$ 1.234,56"
    s = f"{value:,.2f}"
    s = s.replace(",", "X").replace(".", ",").replace("X", ".")
    return f"R$ {s}"


@api_router.get("/commodities")
async def get_commodities():
    try:
        fx_price, _ = _fetch_yahoo("BRL=X")  # USD/BRL spot
    except Exception as e:
        logger.warning(f"FX fetch failed: {e}")
        raise HTTPException(status_code=502, detail="Falha ao obter câmbio USD/BRL")

    items = []
    for c in COMMODITIES:
        try:
            price, prev = _fetch_yahoo(c["symbol"])
            brl_now = c["to_brl"](price, fx_price)
            brl_prev = c["to_brl"](prev, fx_price)
            change_pct = ((brl_now - brl_prev) / brl_prev) * 100.0 if brl_prev else 0.0
            items.append({
                "name": c["name"],
                "unit": c["unit"],
                "price": _fmt_brl(brl_now),
                "change": f"{'+' if change_pct >= 0 else ''}{change_pct:.2f}%",
                "up": change_pct >= 0,
                "raw_brl": round(brl_now, 2),
            })
        except Exception as e:
            logger.warning(f"Failed fetching {c['symbol']}: {e}")
            continue

    if not items:
        raise HTTPException(status_code=502, detail="Nenhuma cotação disponível no momento")

    return {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "source": "Yahoo Finance · futuros internacionais convertidos a BRL",
        "usd_brl": round(fx_price, 4),
        "commodities": items,
    }


# ---------------------------------------------------------------------------
# News (RSS aggregator from public Brazilian agro sources)
# ---------------------------------------------------------------------------

import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
import re


# Public RSS feeds covering agro news in pt-BR (no auth required)
RSS_FEEDS = [
    {"url": "https://www.canalrural.com.br/feed/", "source": "Canal Rural", "tag_default": "Mercado"},
    {"url": "https://www.noticiasagricolas.com.br/rss/noticias", "source": "Notícias Agrícolas", "tag_default": "Mercado"},
    {"url": "https://www.embrapa.br/rss/-/asset_publisher/yJxe/rss", "source": "Embrapa", "tag_default": "Tecnologia"},
]

TAG_KEYWORDS = {
    "Safra": ["safra", "plantio", "colheita", "produtividade", "soja", "milho", "trigo", "café"],
    "Mercado": ["mercado", "exportação", "exportacao", "importação", "preço", "preco", "cotação", "cotacao", "bolsa", "dólar", "dolar"],
    "Tecnologia": ["tecnologia", "agtech", "drone", "ia ", " ia,", "inteligência artificial", "robô", "sensor", "iot", "startup", "inovação", "embrapa"],
    "Clima": ["clima", "chuva", "seca", "estiagem", "el niño", "la niña", "temperatura", "frente fria", "geada"],
    "Política": ["governo", "ministério", "ministerio", "lei", "decreto", "congresso", "plano safra", "subsídio", "tarifa"],
}


def _classify(title: str, desc: str, default: str) -> str:
    text = f"{title} {desc}".lower()
    for tag, kws in TAG_KEYWORDS.items():
        if any(k in text for k in kws):
            return tag
    return default


def _strip_html(s: str) -> str:
    s = re.sub(r"<[^>]+>", "", s or "")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _extract_image(item_elem, desc_html: str) -> Optional[str]:
    # Try common RSS patterns: media:content, enclosure, image in description
    ns = {"media": "http://search.yahoo.com/mrss/", "content": "http://purl.org/rss/1.0/modules/content/"}
    for path in ["media:content", "media:thumbnail"]:
        el = item_elem.find(path, ns)
        if el is not None and el.get("url"):
            return el.get("url")
    enc = item_elem.find("enclosure")
    if enc is not None and enc.get("url"):
        return enc.get("url")
    if desc_html:
        m = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', desc_html)
        if m:
            return m.group(1)
    return None


def _parse_feed(feed_url: str, source: str, default_tag: str):
    headers = {"User-Agent": "Mozilla/5.0 (compatible; CampoVivo/1.0)"}
    r = requests.get(feed_url, headers=headers, timeout=8)
    r.raise_for_status()
    root = ET.fromstring(r.content)
    items = []
    # RSS 2.0
    for item in root.iter("item"):
        title = _strip_html(item.findtext("title") or "")
        desc_html = item.findtext("description") or ""
        desc = _strip_html(desc_html)
        link = (item.findtext("link") or "").strip()
        pub = item.findtext("pubDate") or ""
        try:
            dt = parsedate_to_datetime(pub) if pub else None
        except Exception:
            dt = None
        image = _extract_image(item, desc_html)
        tag = _classify(title, desc, default_tag)
        items.append({
            "title": title[:160],
            "desc": (desc[:240] + "…") if len(desc) > 240 else desc,
            "link": link,
            "image": image,
            "date": dt.strftime("%d %b %Y").lower() if dt else "",
            "date_iso": dt.isoformat() if dt else "",
            "tag": tag,
            "source": source,
        })
    return items


@api_router.get("/news")
async def get_news(limit: int = 24):
    all_items = []
    for feed in RSS_FEEDS:
        try:
            all_items.extend(_parse_feed(feed["url"], feed["source"], feed["tag_default"]))
        except Exception as e:
            logger.warning(f"Failed parsing {feed['url']}: {e}")
            continue

    # Filter items with title and reasonable content
    all_items = [n for n in all_items if n.get("title") and len(n["title"]) > 8]
    # Sort by date_iso desc
    all_items.sort(key=lambda x: x.get("date_iso") or "", reverse=True)
    # De-dup by title
    seen = set()
    deduped = []
    for n in all_items:
        key = n["title"].lower()[:80]
        if key in seen:
            continue
        seen.add(key)
        deduped.append(n)

    return {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "count": len(deduped[:limit]),
        "items": deduped[:limit],
    }


# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
