Configuração correta para a Render

Este projeto é Vite + React Router e deve ser publicado como Static Site.

Use assim na Render:
- Service type: Static Site
- Build Command: npm install && npm run build
- Publish Directory: dist

IMPORTANTE:
- NÃO use Publish Directory = .
- Adicione as env vars VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY e VITE_SUPABASE_PROJECT_ID
- Em Redirects/Rewrites, use:
  Source: /*
  Destination: /index.html
  Action: Rewrite

Se importar via Blueprint/render.yaml:
- A Render deve ler este arquivo automaticamente.
