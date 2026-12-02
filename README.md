# JING HISTORY

*An unfinished human.*

[Enter JING HISTORY ↗](https://carzyjane.github.io/jing-history/)

Technology is my medium. Imagination is my identity.

Curiosity. Imagination. Ambition.

A living, interactive history of the things I have made, the things that have shaped me, and the things that do not exist yet. Wander through a field of breathing lights. Bring two ideas together and see what they become.

## Explore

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

The canonical catalog lives in `history.js`. Add a node, an optional relation and a real URL; the canvas and works index update automatically. See [maintenance](docs/MAINTENANCE.md) for examples and deployment instructions.

```sh
node tests/catalog.cjs
node tests/fusion.cjs
python3 build.py
```

GitHub Actions validates and builds the site on every push to `main`, then publishes `dist/` to GitHub Pages once Pages is enabled. See [deployment](docs/DEPLOY.md).

Visitor fragments and fusions are local to the browser on the static site. Cross-visitor sharing is not enabled. The optional Python service is a development-only starting point, not part of the Pages deployment.

## Contact

[yijingluoxuan@gmail.com](mailto:yijingluoxuan@gmail.com)
