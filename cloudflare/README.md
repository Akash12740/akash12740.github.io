# Public career feed Worker
This is a public job-feed component, not a private multi-user backend. It does not access Gmail, submit applications, or store user data.

## Deployment
1. In Cloudflare, open your D1 database and copy its database ID (not an API token).
2. In a local copy of this repository, replace the placeholder in cloudflare/wrangler.toml with that ID.
3. Install Node.js and use the Cloudflare Wrangler CLI from the cloudflare directory: `npx wrangler login`.
4. Run `npx wrangler d1 execute akash-career-db --remote --file=schema.sql` then `npx wrangler deploy`.
5. The scheduled trigger refreshes the public Remote OK feed every six hours. Check the Worker scheduled events and D1 logs for errors. A new deployment does not immediately populate the feed; wait for the first scheduled run.
6. Open the Worker URL plus /health and /feed. A 503 from /feed means no snapshot has been stored yet.
7. The current dashboard still reads the GitHub Pages snapshot; connecting it to this Worker requires the deployed public URL and a frontend update.

Do not put credentials, OAuth tokens, private resumes or personal records in this public repository or feed. Gmail authorization and private team access require a separate authenticated backend and user consent. This component does not implement those features.
