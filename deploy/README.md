# ComposeUI: VPS deploy + Dodo Payments live

A push to `main` runs GitHub Actions, which builds the image and pushes it to `ghcr.io/subham12r/compose` (tagged `latest` and the commit sha). The workflow then copies `deploy/docker-compose.yml` to `/opt/apps/composeui` over SSH, and runs `docker compose pull && up` there. nginx and certbot sit in front, and the app listens on `127.0.0.1:3100`, a port the other apps on the VPS don't use.

Files:

| File | What |
|---|---|
| `.github/workflows/deploy.yml` | build → GHCR → scp → ssh pull/up/health check |
| `deploy/docker-compose.yml` | web (GHCR image) + mongo:8.0, named volumes `database` and `uploads` |
| `deploy/nginx/compose.subham12r.dev.conf` | nginx site, 2 MB body limit, real client IP |

The current root `Dockerfile` works as is: it uses Next standalone output and has no secrets or `NEXT_PUBLIC_` vars, so no build args are needed. The root `compose.yaml` and `scripts/deploy-vps.sh` can stay for local use.

---

## 0. Required env

- The API key variable is **`DODO_PAYMENTS_API_KEY`** (`lib/dodo.ts`), not `DODO_API_KEY`.
- Checkout only turns on when all four of `DODO_PAYMENTS_API_KEY`, `DODO_PAYMENTS_WEBHOOK_KEY`, `DODO_SPONSOR_PRODUCT_ID` and `DODO_RETURN_URL` are set.

## 1. DNS

`A` record for `compose.subham12r.dev` pointing at `<your-vps-ip>`.

## 2. VPS (one-time)

```bash
ssh <user>@<your-vps-ip>
# On the VPS:
sudo install -d -m 750 -o subham -g "$(id -gn subham)" /opt/apps/composeui
cd /opt/apps/composeui
umask 077
touch .env && chmod 600 .env
grep -q '^MONGO_ROOT_PASSWORD=' .env || echo "MONGO_ROOT_PASSWORD=$(openssl rand -hex 32)" >> .env
grep -q '^SPONSOR_DB_PASSWORD=' .env || echo "SPONSOR_DB_PASSWORD=$(openssl rand -hex 32)" >> .env
nano .env   # add the Dodo block below
```

Set both Mongo passwords **before the first deploy**. Mongo creates its users only once, on an empty volume.

### `/opt/apps/composeui/.env`

```dotenv
MONGO_ROOT_PASSWORD=<hex>
SPONSOR_DB_PASSWORD=<hex>
# MONGODB_URI is not needed: docker-compose.yml builds it.

DODO_PAYMENTS_ENVIRONMENT=test_mode          # -> live_mode at go-live
DODO_PAYMENTS_API_KEY=<key>
DODO_PAYMENTS_WEBHOOK_KEY=<whsec_...>
DODO_SPONSOR_PRODUCT_ID=<pdt_...>
DODO_RETURN_URL=https://compose.subham12r.dev/#sponsors

# Optional pricing (defaults shown, = USD 31.10)
SPONSOR_BASE_PRICE_USD=30
SPONSOR_FEE_PERCENT=3
SPONSOR_GST_PERCENT=18
SPONSOR_CURRENCY=USD
# USD_TO_INR_RATE=85
# APP_PORT=3100                              # keep nginx upstream in sync
# Sponsor logos: Cloudinary when set, otherwise the uploads volume
# CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>   # Cloudinary dashboard > API Keys
# CLOUDINARY_FOLDER=composeui/sponsors
```

## 3. nginx + TLS

Run this once after Actions has copied the Nginx template.

```bash
cd /opt/apps/composeui
sudo cp compose.subham12r.dev.conf /etc/nginx/sites-available/compose.subham12r.dev
sudo ln -s /etc/nginx/sites-available/compose.subham12r.dev /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d compose.subham12r.dev
```

This conf sets `X-Forwarded-For $remote_addr` rather than `$proxy_add_x_forwarded_for`. The sponsor rate limiter trusts the first entry in that header, so appending would let anyone dodge the limit by sending a fake value.

Public routes:

| Path | Purpose |
|---|---|
| `/` , `/#sponsors` | site + sponsor section |
| `GET /api/sponsors` | slot list (deploy health check) |
| `POST /api/sponsors/upload` | logo upload, 1 MB |
| `POST /api/sponsors/checkout` | creates Dodo checkout session |
| `GET /api/sponsors/logo/<uuid>.<ext>` | uploaded logos |
| `POST /api/webhooks/dodo` | Dodo webhook (signature-verified) |
| `GET/POST /api/visit` | anonymous visitor counter (MongoDB `site_*` collections) |

## 4. GitHub secrets (repo `Subham12R/compose`)

Settings > Secrets and variables > Actions. Same secrets as the other apps on this VPS:

| Secret | Value |
|---|---|
| `VPS_HOST` | `<your-vps-ip>` |
| `VPS_USER` | `subham` |
| `VPS_SSH_KEY` | Private key whose public key is authorized for `subham` |
| `VPS_PORT` | optional |

GHCR needs nothing extra, because the workflow uses its own `GITHUB_TOKEN`. Then push to `main`, or run the workflow by hand.

## 5. Day-to-day on the VPS

```bash
cd /opt/apps/composeui
docker compose logs -f web
docker compose up -d                      # after editing .env (no rebuild needed)
IMAGE_TAG=<full-commit-sha> docker compose up -d   # roll back
```

Never run `docker compose down -v`: it deletes the `composeui_database` and `composeui_uploads` volumes.

## 6. Dodo in test mode first

In the Dodo dashboard with **Test Mode** on:

1. **Product:** create a one-time, **pay what you want** product in USD. The app sends the amount itself. Copy its `pdt_...` into `DODO_SPONSOR_PRODUCT_ID`.
2. **API key:** Developer > API Keys. Copy it into `DODO_PAYMENTS_API_KEY`.
3. **Webhook:** Developer > Webhooks > add endpoint:
   - URL `https://compose.subham12r.dev/api/webhooks/dodo`
   - Events: `payment.succeeded`, `payment.failed`, `payment.cancelled`, `refund.succeeded`
   - Copy the signing secret into `DODO_PAYMENTS_WEBHOOK_KEY`.
4. Run `docker compose up -d` on the VPS.
5. Buy a slot with a test card. You should be redirected back to `/#sponsors`, the slot should go active, and Dodo should show the webhook delivery as **204**. A **401** means the webhook secret is wrong. A **503** means it's missing.

## 7. Go live

Live mode has its own keys, products and webhooks. Nothing carries over from test mode.

1. Finish business verification in Dodo.
2. Switch the dashboard to **Live Mode** and repeat section 6 steps 1 to 3 to get a live product, a live API key and a live webhook (same URL and events, new secret).
3. Update `.env`:
   ```dotenv
   DODO_PAYMENTS_ENVIRONMENT=live_mode
   DODO_PAYMENTS_API_KEY=<live key>
   DODO_PAYMENTS_WEBHOOK_KEY=<live whsec_...>
   DODO_SPONSOR_PRODUCT_ID=<live pdt_...>
   ```
4. Clear the test purchases, or they keep holding slots. This deletes **all** sponsor records, so only run it before real sponsors exist:
   ```bash
   docker compose exec mongo sh -c 'mongosh -u sponsors -p "$SPONSOR_DB_PASSWORD" --authenticationDatabase compose compose --eval "db.sponsors.deleteOne({_id:\"slots\"})"'
   ```
5. Run `docker compose up -d`. No new image is needed.
6. Make one real purchase, confirm the live webhook shows 204, then refund it in Dodo. The `refund.succeeded` event frees the slot.

## 8. Backups

```bash
cd /opt/apps/composeui
docker compose exec -T mongo sh -c 'mongodump -u admin -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --archive --gzip' > ~/composeui-db-$(date +%F).archive.gz
docker run --rm -v composeui_uploads:/u -v ~/:/b alpine tar czf /b/composeui-uploads-$(date +%F).tgz -C /u .
```

Sources: [Dodo: Test vs Live mode](https://docs.dodopayments.com/miscellaneous/test-mode-vs-live-mode), [Dodo: Integration guide](https://docs.dodopayments.com/developer-resources/integration-guide)
