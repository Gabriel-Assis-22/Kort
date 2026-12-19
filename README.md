# Kort — Plataforma de Agendamento e Gestão para Barbearia

Sistema completo (*white-label*, *single-barber*) com agendamento online, prevenção de *double booking*, Pix Estático (BR Code / CRC16), controle financeiro e fiado, exportação de agenda para Stories/Status (`1080×1920`), Modo TV integrado ao YouTube (`/tv`), PWA com Web Push, encaixe inteligente, comunicação via E-mail e WhatsApp (Meta Cloud API) e motor de temas **60-30-10** (Claro/Escuro + Glass/Sólido).

## Arquitetura

- **`backend/`** — `.NET 10 (LTS)` (`Kort.sln` com 2 projetos: `Kort.Api` e `Kort.Core`), PostgreSQL + EF Core (Code First + Migrations), SignalR (`/hubs/kort`), `BackgroundService` (expiração de reserva, alertas pré/pós-atendimento, expiração de encaixe), JWT + Refresh Token com rotação e BCrypt.
- **`frontend/`** — React + TypeScript + Vite + Tailwind CSS v4 + PWA (`vite-plugin-pwa` em modo `injectManifest`), com *code-splitting* por rota e artes nativas (`src/components/artes/`).
- **`docker-compose.yml`** — PostgreSQL 16 + Mailpit (SMTP local) para desenvolvimento.

---

## Como rodar localmente (3 terminais)

1. Copie `backend/.env.example` → `backend/.env` e `frontend/.env.example` → `frontend/.env`.
2. **Terminal 1 (WSL — Banco + Mailpit):**
   ```bash
   docker compose up
   ```
3. **Terminal 2 (Backend — aplica *migrations* e *seed* automaticamente):**
   ```powershell
   dotnet run --project backend/Kort.Api
   ```
4. **Terminal 3 (Frontend):**
   ```powershell
   npm --prefix frontend run dev
   ```

**URLs locais:**
- Frontend: `http://localhost:5173`
- Swagger: `http://localhost:5000/swagger`
- Health check: `http://localhost:5000/health`
- Mailpit (e-mails locais): `http://localhost:8025`

### Gerar chaves VAPID (Web Push)
```bash
npx web-push generate-vapid-keys
```
Preencha `WebPush__PublicKey` e `WebPush__PrivateKey` em `backend/.env` e `VITE_VAPID_PUBLIC_KEY` em `frontend/.env`.

### Templates WhatsApp (Meta Cloud API — opcionais)
Quando ativar `WhatsAppAtivo` no painel, aprove na Meta (idioma `pt_BR`):
- **`kort_lembrete_agendamento`** — 3 variáveis no corpo: `{{1}}` nome, `{{2}}` data/hora, `{{3}}` serviços.
- **`kort_oferta_encaixe`** — 4 variáveis no corpo: `{{1}}` nome, `{{2}}` horário atual, `{{3}}` novo horário, `{{4}}` link de resposta.

---

## Deploy em Produção (Render + Vercel)

### 1. Render (PostgreSQL + Backend Docker)
1. Crie uma instância **PostgreSQL** na Render e copie a *Internal Database URL*.
2. Crie um **Web Service** apontando para este repositório:
   - **Root Directory:** `backend`
   - **Runtime:** `Docker` (usa `backend/Dockerfile`)
   - **Health Check Path:** `/health`
3. Configure as variáveis de ambiente (consulte `backend/.env.example`):
   - `DATABASE_URL` (Internal Database URL da Render)
   - `App__FrontendUrl` (URL do frontend na Vercel, ex.: `https://kort.vercel.app`)
   - `Jwt__Secret` (chave forte ≥ 32 caracteres)
   - `SeedAdmin__Nome`, `SeedAdmin__Telefone`, `SeedAdmin__Email`, `SeedAdmin__Senha`
   - `Email__Provider` (`Resend` com domínio verificado, ou `Brevo` gratuito até 300/dia sem domínio), `Email__ApiKey`, `Email__RemetenteEmail`, `Email__RemetenteNome`
   - `WebPush__Subject`, `WebPush__PublicKey`, `WebPush__PrivateKey`
   - `WhatsApp__*` (apenas se for habilitar WhatsApp)
4. *Obs.:* Para que os `BackgroundService` e o SignalR da TV fiquem sempre ativos sem hibernação, utilize plano **Starter** (ou superior) na Render.

### 2. Vercel (Frontend PWA)
1. Importe o repositório na Vercel com **Root Directory:** `frontend` (o `frontend/vercel.json` já configura *rewrites* SPA e cache de `sw.js`).
2. Defina as variáveis de ambiente:
   - `VITE_API_URL` (URL do Web Service na Render, ex.: `https://kort-api.onrender.com`)
   - `VITE_VAPID_PUBLIC_KEY` (mesma chave pública VAPID configurada na Render)
3. Faça o deploy e teste `/health`, `/login`, `/tv` e a instalação do PWA em HTTPS.
