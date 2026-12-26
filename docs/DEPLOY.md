# Hosting Fantasy HQ in the cloud

Run the app on a small always-on server so you can use it from your phone. These steps use an
Oracle Cloud **Always Free** Ubuntu VM, but anything that runs Docker works.

The server is protected by one shared password (`APP_PASSWORD`). **Never expose it without one:**
anyone who gets in can spend your Claude plan. ESPN stays read-only.

## 1. Create the VM

1. Sign up at <https://cloud.oracle.com> (a card is needed for verification; Always Free resources aren't billed).
2. Compute -> Instances -> Create instance. Image: **Ubuntu 22.04 or 24.04**. Shape: `VM.Standard.A1.Flex`
   (Arm, 1-2 OCPU / 6-12 GB) or `VM.Standard.E2.1.Micro`. Both are Always Free; the Arm image builds fine.
3. Add your SSH public key (or download the generated key) and create it. Note the **public IP**.

## 2. Open ports 80 and 443

Two layers block traffic by default:

- **Oracle network**: Instance -> Subnet -> Security List -> Add Ingress Rules: source `0.0.0.0/0`, TCP, destination port `80`, then again for `443`.
- **The VM's firewall** (Oracle's Ubuntu images ship restrictive iptables rules):

```bash
sudo iptables -I INPUT 6 -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
```

## 3. Install Docker

```bash
ssh ubuntu@<public-ip>
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && exit   # log back in so the group applies
```

## 4. Get a free hostname (DuckDNS)

Caddy needs a hostname to issue an HTTPS certificate. At <https://www.duckdns.org> sign in, create a
subdomain (e.g. `myleague`), and set its IP to the VM's public IP. You'll use `myleague.duckdns.org`.

## 5. Clone and configure

```bash
git clone <your-repo-url> fantasyBasketball && cd fantasyBasketball
cp .env.example .env
nano .env
```

Fill in:

| Variable | Value |
| --- | --- |
| `ESPN_LEAGUE_ID` | from your league URL |
| `ESPN_S2`, `ESPN_SWID` | ESPN cookies (private leagues); see the README |
| `APP_PASSWORD` | a long passphrase: the app's login |
| `CLAUDE_CODE_OAUTH_TOKEN` | run `claude setup-token` on a machine where you're logged in to Claude, paste the token |
| `DOMAIN` | `myleague.duckdns.org` |

Uncomment `CLAUDE_CODE_OAUTH_TOKEN` and `DOMAIN` in `.env`. `.env` is gitignored and not copied into the image.

## 6. Start it

```bash
echo "COMPOSE_FILE=docker-compose.yml:docker-compose.caddy.yml" >> .env
docker compose up -d --build
```

Open `https://myleague.duckdns.org` and sign in. The first start takes a few minutes (image build and
certificate). Chats and league notes persist in the `fbb-data` Docker volume (`/app/.fbb`).

Without a domain, skip the `COMPOSE_FILE` line: the app listens on the VM's `127.0.0.1:8000` only
(reach it with `ssh -L 8000:localhost:8000 ubuntu@<ip>`). Don't publish port 8000 publicly over plain HTTP.

## Operating it

```bash
docker compose logs -f fbb          # app logs (add caddy for HTTPS issues)
docker compose ps                   # status
git pull && docker compose up -d --build   # update
docker compose restart fbb          # after editing .env
```

Back up notes and chats: `docker run --rm -v fantasybasketball_fbb-data:/d -v $PWD:/b alpine tar czf /b/fbb-data.tgz -C /d .`
(volume name is `<folder>_fbb-data`; check `docker volume ls`).

Signing in sets a cookie that lasts 90 days. Failed logins are slowed down and an IP is locked out for
15 minutes after 5 misses. Changing `APP_PASSWORD` signs everyone out.

## Other hosts: Render free tier

Render can run the Dockerfile, but the free tier **sleeps after ~15 minutes idle** (a 30-60 s cold start on the
next visit) and has an **ephemeral disk**: chats and league notes are lost on every restart/deploy unless you
pay for a persistent disk. Set the same environment variables in its dashboard; it provides HTTPS itself. An
always-on VM is the better fit.
