# Sketchfab MCP Server

A TypeScript MCP server for searching, inspecting and downloading permitted Sketchfab 3D assets. It supports local **stdio** mode and remote **Streamable HTTP** mode for compatible MCP clients.

## Tools

- `sketchfab-search` — search models and filter results
- `sketchfab-model-details` — inspect model metadata and license
- `sketchfab-download` — download models in formats Sketchfab makes available
- `sketchfab-list-categories` — list categories
- `sketchfab-list-licenses` — list licenses

Downloads are subject to Sketchfab permissions and each creator's license. A model being visible does not mean it is downloadable or that every format is available.

## Local stdio

Requirements: Node.js 18+ and a Sketchfab API token.

```bash
npm install
npm run build
SKETCHFAB_API_KEY="your-token" npm start
```

## Remote Streamable HTTP

Set these environment variables in your hosting provider (do not commit secrets to Git):

- `SKETCHFAB_API_KEY` — your Sketchfab API token
- `MCP_ACCESS_TOKEN` — a private random secret, at least 32 characters
- `MCP_TRANSPORT=http`
- `PORT` — normally supplied automatically by the host

Then deploy the repository with:

```bash
npm install
npm run build
npm start
```

The MCP endpoint is `https://YOUR-HOST/mcp`. The health endpoint is `/health`.

Every MCP request must include:

```http
Authorization: Bearer YOUR_MCP_ACCESS_TOKEN
```

Keep both tokens private. Never paste them into source files, commit them to GitHub, or share them in chat. If a token is exposed, rotate it.

## Railway

The included `railway.json` configures the Node build, `npm start`, and `/health` health check. Add the environment variables in Railway's project Variables page. Use a persistent volume if you later configure server-side download storage; the current download tool uses the host's temporary directory by default.

## Notes

- Remote mode uses Streamable HTTP and requires a compatible MCP client that supports a URL and bearer-token authentication.
- Search, metadata and downloads use the official Sketchfab API.
- Restricted hazardous-asset searches and model downloads are filtered.
- This repository does not bypass creator permissions, download restrictions, or license terms.
