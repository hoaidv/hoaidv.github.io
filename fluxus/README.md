# fluxus site

Served at https://hoaidv.github.io/fluxus/. Plain HTML, no build step. `.nojekyll` at the root keeps GitHub Pages from running Jekyll.

| Path | What |
|---|---|
| `index.html` | The landing page |
| `privacy.html` | What fluxus sends, and to whom |
| `play/` | The playground: a copy of `dist-playground` from the fluxus repo |
| `img/`, `fonts/` | Logo, screenshots, IBM Plex (SIL Open Font License, `fonts/OFL.txt`) |

## Update the playground

In the fluxus repo:

```bash
npm run test:playground
```

That builds `dist-playground` and checks it. Then:

```bash
rm -rf ../hoaidv.github.io/fluxus/play && cp -R dist-playground ../hoaidv.github.io/fluxus/play
```

## Publish a new version of the app

Build and sign it in the fluxus repo (`npm run desktop:signed`), then:

```bash
gh release create fluxus-v0.3.0 dist-app/fluxus-0.3.0-arm64.dmg -R hoaidv/hoaidv.github.io --title "fluxus 0.3.0" --notes "…"
```

Change the version, size and link in `index.html`.

## Downloads so far

```bash
gh api repos/hoaidv/hoaidv.github.io/releases --jq '.[] | .tag_name + "  " + ([.assets[].download_count] | add | tostring)'
```

Nothing here may hold a secret: this repository is public.
