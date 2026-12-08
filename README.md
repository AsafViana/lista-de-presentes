# 🏡 Lista de presentes da casa nova

App web (Next.js + Postgres via Supabase) onde convidados veem a lista de presentes e avisam pelo WhatsApp o que vão dar. Só o admin cadastra, edita, exclui e marca presentes como dados em `/admin`.

## Rodar localmente

1. Instale dependências: `bun install` (ou `npm install`).
2. Crie um projeto no [Supabase](https://supabase.com) e execute `schema.sql` no SQL Editor (é idempotente).
3. Copie `.env.example` para `.env.local` e preencha:
   - `DATABASE_URL`: connection string do Supabase (Project Settings → Database → Connection string, modo pooler).
   - `ADMIN_PASSWORD`: senha do `/admin`. Sem ela, nenhum login é aceito.
   - `WHATSAPP_NUMERO`: DDI + DDD + número, só dígitos (ex.: `5511999999999`). Sem ele, o botão "Vou dar este 🎁" não aparece.
   - `MENSAGEM_BOAS_VINDAS`: texto abaixo do título. Use `\n` para quebra de linha em arquivos `.env`.
4. Rode `bun dev` e abra <http://localhost:3000>. O painel fica em <http://localhost:3000/admin>.

## Deploy no Vercel

1. Envie o repositório para o GitHub.
2. No Vercel, **Add New → Project** e importe o repositório.
3. Em **Settings → Environment Variables**, defina as 4 variáveis de `.env.example`.
4. Faça o deploy. Após alterar variáveis, faça um novo deploy.

## Notas

- A lista pública é lida do banco a cada requisição (sem cache).
- O preço aparece só no admin.
- A sessão do admin é um cookie `httpOnly` de 30 dias derivado de `ADMIN_PASSWORD` (HMAC). Trocar a senha encerra todas as sessões.
