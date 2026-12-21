---
"@aliou/pi-synthetic": minor
---

Harmonize URL configuration:

- Rename the `proxyUrl` config to `baseUrl`, migrating existing values
- Use `baseUrl` for chat, tool, and utility API endpoints
- Optionally route model-catalog refresh through `baseUrl` with the new `proxyModelCatalog` setting
