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

## Deploy to the VPS

Push to `main` to build and publish the production image to GHCR. GitHub Actions
deploys the commit-tagged image and MongoDB under `/opt/apps/composeui`. See
the [production deployment guide](deploy/README.md) for setup, Dodo checkout,
Nginx, backups and rollback. The root Compose file and build script are for local use.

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
