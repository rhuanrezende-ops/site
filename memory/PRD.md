# PRD — Site Rhuan (Campo Vivo)

## Problema original
> "eu quero que voce use este projeto aqui e deixe ele ai
> https://github.com/rhuanrezende-ops/site
> quero que adicione um poup escrito feito por rhuan 1 b"

## Origem do código
- Clonado de: https://github.com/rhuanrezende-ops/site
- Stack: Vite + React 18 + TailwindCSS + Radix UI + Base44 SDK
- Configurado para rodar via `yarn start` na porta 3000 (supervisor)

## O que foi implementado (Jan/2026)
- Repositório `rhuanrezende-ops/site` clonado e instalado em `/app/frontend`
- `vite.config.js` ajustado para `host 0.0.0.0`, `port 3000`, HMR via wss/443
- Script `start` adicionado ao `package.json` para compatibilidade com supervisor
- Componente `src/components/RhuanPopup.jsx` criado: popup automático que aparece
  ao carregar a Home com a mensagem **"Feito por Rhuan — 1°B"**, com botão
  "Entendido", botão "X" e fechamento ao clicar fora
- Popup integrado no `src/App.jsx` (renderizado dentro do AuthProvider)

## Backlog / Próximas ações
- P2: Persistir fechamento do popup em `localStorage` para não reaparecer a cada visita
- P2: Internacionalização (popup somente em PT-BR)
- P2: Ajustar cores/estilo do popup conforme novo design, se solicitado
