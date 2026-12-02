# Maintaining JING HISTORY

## Add a creation

Edit `history.js`. Add a unique node to `nodes` (example only):

```json
{
  "id": "new-work",
  "kind": "artifact",
  "title": "my new experiment",
  "x": 1200,
  "y": 500,
  "text": "A thought, made tangible.",
  "links": [{"label": "Visit work", "url": "https://example.com"}]
}
```

Add a relation in `edges` using existing node IDs:

```json
{"from":"imagination","to":"new-work","kind":"associated"}
```

For professional projects, add optional `employment: {"role":"Frontend Engineer","period":"May 2021 – Apr 2022"}`. The index lists canonical nodes with valid external links, plus unavailable works explicitly marked `availability: "under-review"`. These entries have no active links; remove the flag when restoring a work. Entries without employment metadata receive an independent-development subtitle. Images can use relative `assets/` paths. For a real creation unlocked by fusion, add a recipe with `ingredients` (existing IDs) and `result` (the creation's existing ID). Do not invent a causal relationship or public URL.

Index-only groups are declared in `indexGroups`. Use `members` for named links, optional `parent` for a professional group whose employment metadata comes from that node. This does not change the canvas.

Before publishing, review nodes marked `draft: true`, validate public links and ensure no private or confidential materials are committed. Changes to browser-local fusions do not alter the catalog. The 3.4 release candidate preserves the owner's latest preview data, including draft-marked entries.

Run the tests and build, then commit and push to `main`. The Pages workflow handles the next deployment.

## Optional development API

The separate `server.py` implements basic moderated fragment sharing using SQLite. To run locally, use `python3 server.py serve --port 8080`; use a private database path and a secret rate-limit salt for any nonlocal environment. The static build deliberately disables the API probe. GitHub Pages cannot run this server. Public sharing requires independent hosting, security hardening, moderation, reporting, and deletion procedures; public fusion synchronization is not implemented.
