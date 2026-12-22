# JING HISTORY

*An unfinished human.*

[Enter JING HISTORY ↗](https://carzyjane.github.io/jing-history/)

Technology is my medium. Imagination is my identity.

Curiosity. Imagination. Ambition.

A living, interactive history of the things I have made, the things that have shaped me, and the things that do not exist yet. Wander through a field of breathing lights. Bring two ideas together and see what they become.

## Explore

On your first visit, Ditan appears as a small glowing cat and offers a skippable, bilingual dialogue. Select `ditan` in the header to replay it.

- Drag to wander; scroll or pinch to approach.
- Hover over a light to reveal its name. Select it to discover its story.
- Bring lights together to uncover a real creation or name a new possibility.
- Open the index for direct links to independent works and professional projects.

## Run locally

No JavaScript dependencies or package installation are required. Use Python 3.10+ and a modern browser.

```sh
python3 build.py
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080/.

The application uses Canvas 2D, cached light textures, native pointer events and browser storage. Fonts are loaded from Google Fonts with local fallbacks. Professional projects are collaborations, not claims of sole authorship.

## Keep growing

The canonical catalog lives in `history.js`. Add a node, an optional relation and a real URL; the canvas and works index update automatically. Works without employment metadata are credited as independently developed. To retain an unavailable work in the index without an active link, set `availability: "under-review"`; remove that flag and add a valid URL when it returns. See [maintenance](docs/MAINTENANCE.md) for examples and deployment instructions.

```sh
node tests/catalog.cjs
node tests/fusion.cjs
python3 build.py
```

GitHub Actions validates and builds the site on every push to `main`, then publishes `dist/` to GitHub Pages once Pages is enabled. See [deployment](docs/DEPLOY.md).

Visitor fragments and fusions are local to the browser on the static site. Cross-visitor sharing is not enabled. The optional Python service is a development-only starting point, not part of the Pages deployment.

## Contact

Jing Luo — Senior Frontend Engineer (block editors, Canvas and collaborative tools, AI design products). Based in Asia, open to remote roles.

- [yijingluoxuan@gmail.com](mailto:yijingluoxuan@gmail.com)
- [GitHub](https://github.com/carzyJane)

## Language

The complete website follows the browser’s preferred supported language (English or Simplified Chinese), with English as fallback. Select EN, 中文 or Auto in the header; this also controls Ditan. New nodes can include `i18n.zh.title` and `i18n.zh.text` in `history.js`. Missing translations fall back to the canonical content. Visitor-authored text, product names and URLs are preserved.
