# Tenplant

Tenplant portfolio site and blog site.

## Cloudflare Workers deployment

The site is built as static files and served using Workers Static Assets.
Build with `pnpm install --frozen-lockfile` and `pnpm build`, then deploy
with `pnpm dlx wrangler deploy`. For a Git-connected Worker, use the same
build commands and `pnpm dlx wrangler deploy` as the deploy command.

The Astro `site` setting still points to the existing Pages URL. Before
switching production traffic, configure the desired Worker domain and update
that setting to the canonical URL, then verify the home page, blog routes,
assets, and the custom 404 response on the Worker. Move any custom domain in
Cloudflare only after verifying the new deployment.
