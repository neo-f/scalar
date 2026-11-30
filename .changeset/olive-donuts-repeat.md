---
'@scalar/blocks': patch
---

Render `contentSchema` payloads in the schema tree. OpenAPI 3.2 uses `contentMediaType` plus `contentSchema` to describe serialized payloads carried inside a string — the `data` field of a server-sent event (`text/event-stream` `itemSchema`) is the canonical case. Such schemas rendered as an empty row; the payload schema is now substituted for display, with `$ref` metadata preserved so model chips and expansion behave like any object property.
