---
"@aliou/pi-synthetic": patch
---

Sync models for offline use (when not using `PI_OFFLINE=1`, models are synced live from the provider endpoint):

- Added `hf:Amazon-FMR/Ergo` (Amazon-FMR/Ergo) with a binary thinking level map (the model card specifies fixed reasoning effort; runtime checks confirm `none` still reasons), text-only input, and Synthetic API pricing ($1/M input, $3/M output, $0.03/M cache reads).
