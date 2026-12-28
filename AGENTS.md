<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Dark mode follows `prefers-color-scheme` only (tokens in a media query in `src/styles.css`, `dark:` variant mapped to it); there is no `.dark` class or theme toggle. Why: the owner asked for automatic light/dark.
- Installability is manifest-only (`public/manifest.webmanifest` + icons); no service worker or `vite-plugin-pwa`. Why: offline was not requested and service workers break previews.
- Sea, wind and tide data are fetched from Open-Meteo in `src/lib/conditions.ts` through one shared query; surf rules are pure functions in `src/lib/surf.ts`, tested in `src/test/surf.test.ts`. Why: one source for every tab and testable rules.
- The beach map is plain Leaflet with OpenStreetMap raster tiles in `src/components/BeachMap.tsx`, loaded with `React.lazy` behind `<ClientOnly>`; nothing else imports Leaflet. Why: Leaflet touches `window` at import and the owner asked for a keyless map.
- The selected beach, forecast slot and list view on `/` live in URL search params (`praia`, `hora`, `vista`). Why: shareable state and the old `/praias/$id` links redirect into it.
- Beaches and partners keep code defaults in `src/lib/beaches.ts` and `src/lib/partners.ts`; the private `/admin` area can override beach content and prepare partners in Supabase, with safe fallback to those defaults when the DB is empty or unavailable. Why: the owner must edit without a deploy, but the public app must never break or invent safety data.
- The "Anuncia aqui" form writes to `partner_inquiries` from a server function with the admin client and then calls `notifyOwner`; the table has no browser access. Why: visitors must never read submissions.
