> **Independent Nimi adaptation** of [endless-sky/endless-sky](https://github.com/endless-sky/endless-sky)
>
> Nimi maintains this unofficial fork. No upstream endorsement is implied. [Report issues with this version to Nimi](https://github.com/nimiplatform/nimi/issues).
>
> Upstream maintainers are welcome to take over the integration. We honor requests to remove it even when the license allows continued use. [Adaptation policy](https://github.com/nimiplatform/nimi/blob/main/OPEN_SOURCE_ADAPTATIONS.md) · [ecosystem@nimi.ai](mailto:ecosystem@nimi.ai)

# Endless Sky (Nimi Adaptation)

Local-first 2D space exploration, hyperspace navigation, dynamic commodity trading, starship outfitting, and spaceport contract sandbox adapted for Nimi (`managed-web` and `web` carriers).

## Upstream Provenance & License

- **Upstream repository:** https://github.com/endless-sky/endless-sky
- **Baseline upstream commit:** `5ce50d2` (`feat(content): Make the old pirate-only ships cheaper to rewire (#12965)`)
- **License:** GNU General Public License v3.0 (`license.txt` and `copyright` preserved at repository root)

## Local Development

```bash
pnpm install
pnpm run dev:web        # http://127.0.0.1:4518
pnpm exec tsc --noEmit
pnpm test
pnpm run build          # managed-web -> dist/renderer
pnpm run build:web      # web -> dist-web
pnpm exec nimi-app sync
pnpm exec nimi-app check --json
pnpm exec nimi-app pack --target desktop-universal --json
```

## Nimi Integration Surface

- **App ID:** `io.github.nimiplatform.endless-sky` (`public_slug: endless-sky`, `access_mode: guest-preview`, `surface_tone: auto`)
- **AI Slot:** `ship_navigator` (`text.generate`, `required: true`) — mounted strictly inside the on-demand **AI Astrogator & Spaceport Bar** drawer (`<nimi-model-pill slot-id="ship_navigator">`) and gated via `requireNimiRuntime({ feature: 'AI Astrogator', slotId: 'ship_navigator' })`.
- **Integration Provider:** `io.github.nimiplatform.endless_sky.pilot.v1` exposing `pilot.get_status` and `pilot.list_missions`.
- **Shell Mount:** `<nimi-shell app-id="io.github.nimiplatform.endless-sky"></nimi-shell>` mounted as an empty sibling of `#root` in `index.html`.
