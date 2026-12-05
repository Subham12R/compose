This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Sponsor backend on a VPS

From the project checkout on a VPS with Docker Compose and curl, create a private
`.env` file (mode 600). Set `MONGO_ROOT_PASSWORD` and `SPONSOR_DB_PASSWORD`
to separate values generated with `openssl rand -hex 32`. MongoDB creates its
users on first startup. Changing credentials later also requires updating the
database users. Set these server-side variables for sponsor checkout:

- `DODO_PAYMENTS_ENVIRONMENT=test_mode` for testing, or `live_mode` for production.
- `DODO_PAYMENTS_API_KEY` and `DODO_PAYMENTS_WEBHOOK_KEY` from the matching Dodo environment.
- `DODO_SPONSOR_PRODUCT_ID` for a one-time pay-what-you-want product in the billing currency. The server supplies the checkout amount. The default is USD 31.10 before applicable checkout taxes.
- `DODO_RETURN_URL` defaults in Docker Compose to `https://compose.subham12r.dev/#sponsors`.

If you customized the previous pricing, copy the fee percentage, GST percentage and currency into `SPONSOR_FEE_PERCENT`, `SPONSOR_GST_PERCENT` and `SPONSOR_CURRENCY` respectively. Settle pending Razorpay orders before switching. Existing active sponsor records stay visible.

Run `./scripts/deploy-vps.sh` on the VPS to build the image, start the stack and
check the public sponsor endpoint. Run the same command after updating the
checkout. The default upstream for your HTTPS reverse proxy is
`127.0.0.1:3100`. Set `APP_PORT` to select another port. Configure Dodo to send `payment.succeeded`, `payment.failed`, `payment.cancelled` and `refund.succeeded` to `https://compose.subham12r.dev/api/webhooks/dodo`. If a late payment conflicts with an occupied slot, review the failed delivery in Dodo and reconcile the charge.

MongoDB is accessible inside the Compose network. The database and uploaded
logos use separate named volumes. Back up both and avoid `docker compose down -v`.
For development outside Docker set `MONGODB_URI` to a MongoDB URI with the
database name, e.g. `mongodb://127.0.0.1:27017/compose`.

For an existing JSON or Upstash deployment, stop the old app before cutover.
Export the contents of `data/sponsors.json` or the JSON value of
`composeui:sponsors:v1` into a private file named `sponsors.json`. Start Mongo
with `docker compose up -d --wait mongo`, then import into the new database once:

```sh
jq -ce 'select((.ordersById | type) == "object" and (.processedWebhookEventIds | type) == "array") | {_id:"slots",revision:1,state:.}' sponsors.json > sponsor-import.json &&
docker compose exec -T mongo sh -c 'mongoimport --db compose --collection sponsors --username sponsors --password "$SPONSOR_DB_PASSWORD" --authenticationDatabase compose --stopOnError' < sponsor-import.json
```

For existing local logos, create the web container with `docker compose create web`
and copy the assets with `docker compose cp data/uploads/. web:/app/data/uploads/`
before starting the web service. Keep private exports outside the Docker build
context. Existing external logo URLs continue to work.


### Nginx for compose.subham12r.dev

Point DNS at the VPS and allow inbound HTTP and HTTPS. On Debian or Ubuntu with
host Nginx, Certbot and its Nginx plugin installed, deploy the Compose stack
first. If you use a custom `APP_PORT`, match the port in the Nginx upstream.
Install the site once:

```sh
sudo install -m 644 deploy/nginx/compose.subham12r.dev.conf /etc/nginx/sites-available/compose.subham12r.dev
sudo ln -s /etc/nginx/sites-available/compose.subham12r.dev /etc/nginx/sites-enabled/compose.subham12r.dev
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx --redirect -d compose.subham12r.dev
curl --fail https://compose.subham12r.dev/api/sponsors
```

Certbot adds TLS and the HTTP redirect. Keep its installed configuration on
subsequent deployments. If an existing VPS environment sets `DODO_RETURN_URL`,
update that override to the new URL.
