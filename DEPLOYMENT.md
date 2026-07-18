# Deploying LLM Clinical SOAP Scribe to AWS EC2 (Free Tier)

Full stack: **React (UI) → Express (core_service) → FastAPI (genAI_service)**
Hosted on a single free-tier EC2 box with nginx, HTTPS, and PM2.

---

## 0. Architecture Overview

```
Browser → https://clinical-scribe.duckdns.org  (nginx :443, SSL)
            ├── /       → React static build
            └── /api/   → Express (127.0.0.1:8080)
                            └── FastAPI (127.0.0.1:8000) → OpenAI + Pinecone
```
Only nginx (ports 80/443) is public. Express and FastAPI stay on localhost.

### How it works (in short)

When a user opens `https://clinical-scribe.duckdns.org`, DuckDNS resolves the domain
to the EC2 server's public IP, and the browser connects to **nginx** on port 443
(HTTPS). nginx is the single public entry point and acts as a reverse proxy: requests
for `/` are served the compiled React static files, while requests to `/api/...` are
forwarded internally to the **Express** service on `127.0.0.1:8080`. Express handles
auth (Google/JWT) and MongoDB, and for SOAP generation it calls the **FastAPI**
GenAI service on `127.0.0.1:8000`, which loads a local PubMedBERT embedding model
and calls OpenAI + Pinecone. Both Express and FastAPI listen only on localhost, so
they are never exposed to the internet directly — everything flows through nginx.
Port 80 (HTTP) exists only to redirect visitors to HTTPS and to let certbot renew
the SSL certificate. PM2 keeps Express and FastAPI running and auto-restarts them on
reboot.

### Which port is nginx on?

Both. After SSL is set up, nginx listens on:
- **443 (HTTPS)** → serves the actual site (encrypted).
- **80 (HTTP)** → only redirects visitors to 443.

So real traffic is served on **443**; port 80 just bounces requests to the secure version.

### Three `.env` files (each service loads its own)
- `/.env`                       → FastAPI (OPENAI / OPENROUTER / PINECONE keys)
- `/frontend/.env`              → React (Google client ID + API URL)
- `/backend/core_service/.env`  → Express (DB, JWT, Google, CLIENT_URL, FastAPI URL)

---

## 1. Create the EC2 Instance

1. AWS Console → **EC2 → Launch instance**.
2. **Name**: `soap-scribe`.
3. **AMI**: Amazon Linux 2023 (Free tier eligible).
4. **Instance type**: `t3.micro` (or `t2.micro`) — Free tier.
5. **Key pair**: create new → RSA / `.pem` → download `llm-soap-scribe-key.pem` (save it safely).
6. **Storage**: 30 GB gp3 (free-tier max).
7. Launch, wait for **Running** + **2/2 checks passed**.

---

## 2. Security Group (Inbound Rules)

| Type  | Port | Source              | Purpose                 |
|-------|------|---------------------|-------------------------|
| SSH   | 22   | My IP               | Your login only         |
| HTTP  | 80   | Anywhere-IPv4       | Web + certbot           |
| HTTPS | 443  | Anywhere-IPv4       | SSL site                |

Do NOT open 8080 (Express) or 8000 (FastAPI) — they stay internal.

### What HTTP vs HTTPS mean here
These are two "doors" into the server:
- **HTTP (port 80)** = plain, **unencrypted** web. Labeled "web + certbot" because
  (a) it's the basic web door, and (b) **certbot** (Let's Encrypt) needs port 80 open
  to prove you own the domain when issuing/renewing the free SSL certificate. After
  setup, port 80 simply redirects to HTTPS.
- **HTTPS (port 443)** = **encrypted** web ("SSL site") — the secure version with the
  padlock. Required for Google login and protects data in transit. This is where the
  site actually runs.

---

## 3. Connect via SSH

```bash
chmod 400 ~/path/to/llm-soap-scribe-key.pem
ssh -i ~/path/to/llm-soap-scribe-key.pem ec2-user@YOUR_PUBLIC_IP
```
(Amazon Linux user = `ec2-user`.)
Tip: the server's real public IP is shown by `curl -s http://checkip.amazonaws.com` — don't confuse it with your home "My IP".

---

## 4. Environment Setup (run on the server)

```bash
# System + tools
sudo dnf update -y
sudo dnf install -y git
sudo dnf groupinstall -y "Development Tools"

# Node.js 20 + npm
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo dnf install -y nodejs

# Python 3.12 + pip
sudo dnf install -y python3.12 python3.12-pip python3.12-devel

# nginx
sudo dnf install -y nginx
sudo systemctl enable --now nginx

# PM2 (process manager for Express + FastAPI)
sudo npm install -g pm2

# 4 GB swap (free-tier RAM boost; survives reboot)
#I am using a t3.micro instance which has 1 vCPU and 1 GB RAM. My AI model requires more than 1 GB of memory, so it cannot #fit in RAM and crashes. To solve this, I create a 4 GB swap space using Amazon EBS (disk storage). This allows the disk to #act as extra (virtual) pretend RAM, so the model can run, although it may be slower.
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Verify:
```bash
git --version && node -v && npm -v && python3.12 --version && nginx -v && pm2 -v && free -h
```

---

## 5. Clone the Repo (GitHub PAT)

1. Create a **fine-grained PAT** at github.com/settings/tokens →
   repo: `llm-clinical-soap-scribe`, **Contents: Read-only**.
2. Clone into `/var/www` (fix ownership so no sudo needed):
```bash
sudo mkdir -p /var/www
sudo chown -R ec2-user:ec2-user /var/www
cd /var/www
git clone https://YOUR_PAT@github.com/sudiptabhatta/llm-clinical-soap-scribe.git
```
Project path: `/var/www/llm-clinical-soap-scribe`.
(Optional: remove `notebooks/`, `data/`, `ingestion_scripts/` — not needed at runtime.)

---

## 6. Bring Up React (UI)

### 6.1 `frontend/.env`
```bash
cd /var/www/llm-clinical-soap-scribe/frontend
nano .env
```
```
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
REACT_APP_NODE_API_URL=https://clinical-scribe.duckdns.org
```
> Note: NO `/api` suffix (frontend services already include `/api`). Value is
> baked in at build time — rebuild whenever it changes.

### 6.2 Build
```bash
npm install
npm run build
```

### 6.3 nginx config
```bash
sudo nano /etc/nginx/conf.d/soap-scribe.conf
```
```nginx
server {
    listen 80;
    server_name clinical-scribe.duckdns.org;

    root /var/www/llm-clinical-soap-scribe/frontend/build;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri /index.html;
    }
}
```
```bash
sudo nginx -t && sudo systemctl reload nginx
```
Check `http://YOUR_IP` → React app should load.

---

## 7. Bring Up Express (core_service)

### 7.1 `backend/core_service/.env`
```
JWT_SECRET=your-jwt-secret
GOOGLE_CLIENT_ID=your-google-client-id
CLIENT_URL=https://clinical-scribe.duckdns.org
DB_USER=your-mongo-user
DB_PASSWORD=your-mongo-password
DB_ADDRESS=your-cluster-host.mongodb.net
DB_NAME=your-db-name
FASTAPI_SERVER_URL=http://127.0.0.1:8000
```
> `CLIENT_URL` must exactly match the public site URL (for CORS): protocol + host,
> no trailing slash, no path.

### 7.2 Install + MongoDB Atlas whitelist
```bash
cd /var/www/llm-clinical-soap-scribe/backend/core_service
npm install
```
In MongoDB Atlas → **Network Access** → add the EC2 public IP (or 0.0.0.0/0 for demo).

### 7.3 Start with PM2
```bash
pm2 start app.js --name core_service
pm2 save
pm2 startup   # run the command it prints (auto-start on reboot)
pm2 logs core_service --lines 20   # expect "Connected to Mongo"
```
Express listens on 8080; nginx `/api/` proxy already forwards to it.

---

## 8. Domain + HTTPS (required for Google login)

> Google OAuth rejects bare IP / http origins. You need a real domain + SSL.

### 8.1 Free domain (DuckDNS)
- duckdns.org → sign in → create `clinical-scribe` → set current IP = EC2 public IP.

### 8.2 nginx server_name
Already set to `clinical-scribe.duckdns.org` in the config above.

### 8.3 certbot (Let's Encrypt) on AL2023
```bash
sudo dnf install -y certbot python3-certbot-nginx
# fallback if not found:
# sudo dnf install -y augeas-libs && sudo python3 -m pip install certbot certbot-nginx

sudo certbot --nginx -d clinical-scribe.duckdns.org
# choose "Redirect" (HTTP → HTTPS)
sudo nginx -t && sudo systemctl reload nginx
```
certbot automatically adds the port-443 SSL server block and the port-80 → 443 redirect.

Auto-renewal:
```bash
sudo systemctl enable --now certbot-renew.timer 2>/dev/null || \
  echo "0 0,12 * * * root certbot renew --quiet" | sudo tee /etc/cron.d/certbot-renew
sudo certbot renew --dry-run
```

### 8.4 Update Google OAuth
Google Cloud Console → APIs & Services → Credentials → your OAuth client →
**Authorized JavaScript origins** → add exactly:
```
https://clinical-scribe.duckdns.org
```
(No trailing slash, no path. Must match the browser URL exactly — otherwise
`Error 400: origin_mismatch`.)

### 8.5 Confirm `.env` values use the domain, then rebuild/restart
- `frontend/.env`  → `REACT_APP_NODE_API_URL=https://clinical-scribe.duckdns.org`
- `core_service/.env` → `CLIENT_URL=https://clinical-scribe.duckdns.org`
```bash
cd /var/www/llm-clinical-soap-scribe/frontend && npm run build
pm2 restart core_service
```
Open `https://clinical-scribe.duckdns.org` → Google login should work.

---

## 9. Bring Up FastAPI (genAI_service)

### 9.1 Root `.env` (the 3 AI keys)
```bash
cd /var/www/llm-clinical-soap-scribe
nano .env
```
```
OPENAI_API_KEY=your-openai-key
OPENROUTER_API_KEY=your-openrouter-key
PINECONE_API_KEY=your-pinecone-key
```

### 9.2 Virtualenv + dependencies
```bash
python3.12 -m venv venv
source venv/bin/activate
pip install --upgrade pip

# CPU-only PyTorch (avoids ~1 GB CUDA download; no GPU on this box)
pip install torch --index-url https://download.pytorch.org/whl/cpu

# IMPORTANT: install the PINNED versions from Pipfile.lock.
# A loose "pip install langchain" pulls langchain 1.x which removes
# langchain.prompts and crashes the app with:
#   ModuleNotFoundError: No module named 'langchain.prompts'
pip install \
  "langchain==0.3.27" "langchain-core==0.3.75" "langchain-community==0.3.29" \
  "langchain-openai==0.3.32" "langchain-text-splitters==0.3.9" \
  "openai==1.102.0" "pinecone==7.3.0" "sentence-transformers==5.1.0" \
  "tenacity==9.1.2" "fastapi==0.116.1" "fastapi-cli==0.0.8" \
  "uvicorn[standard]" python-dotenv pandas rouge tqdm
```

### 9.3 Start with PM2
> FastAPI uses absolute imports (`backend.genAI_service...`), so it must run from
> the repo root. PM2 defaults to Node for non-`.py` files, so use `--interpreter none`
> and launch via the venv Python with `-m uvicorn`.
```bash
cd /var/www/llm-clinical-soap-scribe
pm2 start venv/bin/python --name genai --interpreter none \
  --cwd /var/www/llm-clinical-soap-scribe -- \
  -m uvicorn backend.genAI_service.main:app --host 127.0.0.1 --port 8000
pm2 save
```
First start downloads the PubMedBERT model (~400 MB) — takes 1–3 min and uses swap.
Expect: `Application startup complete` / `Uvicorn running on http://127.0.0.1:8000`.

### 9.4 Test
```bash
curl -X POST http://127.0.0.1:8000/generate-soap \
  -H "Content-Type: application/json" \
  -d '{"transcript":"Patient reports a sore throat for three days.","model_id":"gpt-4o"}'
```
Then generate a SOAP note from the live site (React → Express → FastAPI).

> Use `model_id: "gpt-4o"`. The `"mistral"` option points at a home LAN address
> (192.168.1.69) and won't work on EC2.

---

## 10. Ongoing / Maintenance

**Deploy code updates (never re-clone):**
```bash
# On your Mac: commit + push
# On the server:
cd /var/www/llm-clinical-soap-scribe && git pull
cd frontend && npm run build          # if frontend changed
pm2 restart core_service              # if Express changed
pm2 restart genai                     # if FastAPI changed
```

**Rules to remember:**
- `.env` files live only on the server, are gitignored, and are untouched by `git pull`.
- Any frontend code or `.env` change → `npm run build` (values are compiled in).
- If the EC2 IP changes (stop/start) → just update the IP in DuckDNS; domain/SSL/.env stay the same.
- Swap keeps the model alive on 1 GB RAM; verify with `free -h` / `swapon --show`.
- Stop the instance when idle to save free-tier hours.

**Process status:**
```bash
pm2 list
pm2 logs genai --lines 30
```
