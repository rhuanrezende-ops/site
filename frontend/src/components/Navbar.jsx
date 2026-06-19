import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Mercado', href: '#mercado' },
  { label: 'Clima', href: '#clima' },
  { label: 'Notícias', href: '/noticias', external: true },
  { label: 'Setores', href: '#setores' },
  { label: 'Sobre', href: '#sobre' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? 'bg-[#080A0F]/70 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'
    }`}>
      <div className="mx-auto max-w-7xl px-6 flex items-center justify-between h-16 md:h-20">
        <a href="#" className="flex items-center gap-2 text-white">
          <Sprout className="h-6 w-6 text-primary" />
          <span className="font-display text-lg font-semibold">Campo Vivo</span>
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(l => (
            l.external
              ? <Link key={l.href} to={l.href} className="text-sm text-white/70 hover:text-white transition-colors">{l.label}</Link>
              : <a key={l.href} href={l.href} className="text-sm text-white/70 hover:text-white transition-colors">{l.label}</a>
          ))}
        </div>

        <a
          href="#newsletter"
          className="hidden md:inline-flex items-center rounded-full border border-primary/40 bg-primary/10 px-5 py-2 text-sm font-medium text-primary backdrop-blur transition hover:bg-primary/20"
        >
          Assinar boletim
        </a>

        {/* Mobile toggle */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white">
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#080A0F]/90 backdrop-blur-xl border-t border-white/5 px-6 pb-6 pt-4 space-y-4">
          {NAV_LINKS.map(l => (
            l.external
              ? <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)} className="block text-sm text-white/70 hover:text-white transition-colors">{l.label}</Link>
              : <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block text-sm text-white/70 hover:text-white transition-colors">{l.label}</a>
          ))}
          <a href="#newsletter" className="inline-flex items-center rounded-full border border-primary/40 bg-primary/10 px-5 py-2 text-sm font-medium text-primary">
            Assinar boletim
          </a>
        </div>
      )}
    </nav>
  );
}