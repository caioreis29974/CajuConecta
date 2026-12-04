# CajuConecta Web

Versão site do app (mesma API, mesmas telas). React + Vite, responsivo de celular a TV, pronto para a Vercel.

## Publicar na Vercel (24h)
1. Suba esta pasta para um repositório no GitHub.
2. Vercel > Add New > Project > importe o repositório (detecta Vite sozinho).
3. Em Settings > Environment Variables crie `API_ORIGIN` = endereço **público https** do back-end Spring Boot, sem `/api` no final (ex.: `https://cajuconecta-api.onrender.com`). Faça Redeploy.

O site chama `/api/*`; a função `api/[...path].js` repassa para o `API_ORIGIN` (sem problema de CORS).

> O back-end NÃO pode ficar em `localhost:8080`: a Vercel não alcança o seu computador. Ele precisa estar hospedado em algum lugar 24h (Render, Railway, Fly.io, VPS) com HTTPS.

## Rodar no seu computador
```
npm install
npm run dev          # usa o back-end em http://localhost:8080 (ou API_ORIGIN=... npm run dev)
```
Sem o back-end: `npm run mock` (outro terminal) e entre com `maria@ex.com` / `senha1234`.
