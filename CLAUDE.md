# CLAUDE.md

Institutional website for **Igreja do Nazareno Rosolém (INR)**, a Church of the Nazarene congregation in Hortolândia/SP, Brazil. Static site on GitHub Pages: https://igreja-nazareno-rosolem.github.io/site-inr/

Most visitors arrive from WhatsApp or Instagram on a phone, so design mobile-first and check that nothing overflows horizontally at 360–768px.

## Language

Everything is in Brazilian Portuguese, because the audience and the whole team are Brazilian: UI copy, file names, variables, props and comments (`cabecalho.tsx`, `variante`, `sobretitulo`). Established loanwords stay in English (`hover`, `asChild`, `Link`, `URL`, `props`, `Chip`, `Layout`), and vendored code keeps its original names.

## Content

`src/lib/dados-igreja.ts` is the single source for approved content: address, schedule, contacts, PIX, pastors, team, ministries and institutional texts. Pages only render it. Don't copy those facts into docs, because the copies go out of date.

Don't invent names, e-mails, photos or institutional text, since the site speaks for the church. Mark anything the team still has to confirm with `{/* TODO: confirmar com a equipe */}`, and use `FotoPlaceholder` for photos without image-use authorization. There is no official e-mail yet, so the site shows none.

## Commands

```bash
bash scripts/checar.sh   # type-check + build; has to pass before a PR
npm run dev              # http://localhost:5173/site-inr/
```

`npm run build` alone doesn't type-check, because Vite skips `tsc`. There is no lint, format or test setup yet.

## Decisions the code doesn't explain

- **Stay on Vite, don't rewrite in Next.js.** The site is almost entirely static and hosting has to stay free. Next.js was considered for SEO and rejected as a rewrite for little gain; meta tags, Open Graph and a sitemap cover it.
- **No shadcn kit.** The INR design system covers the UI. The tokens in `src/index.css` are shadcn-compatible, so `npx shadcn@latest add <component>` works if a ready Radix component is ever needed.
- **TanStack Query is wired in `App.tsx` but unused**, kept for Phase 2 data. Otherwise keep dependencies few and add one only when a phase needs it.
- **New pages go in `ROTAS`** (`src/lib/rotas.ts`) and in `PAGINAS` (`src/App.tsx`). The build writes one HTML file per route plus `404.html` and `sitemap.xml` (`vite/paginas-estaticas.ts`), because GitHub Pages returns 404 for a path without a file and WhatsApp reads the preview without running JavaScript.
- **The base path `/site-inr/`** is set in `vite.config.ts` (`BASE`) and the domain in `src/lib/rotas.ts` (`DOMINIO`); the router, `index.html` and the generated pages derive from them. Use `urlPublica()` for `public/` assets, because a hardcoded path breaks if the domain changes.
- **Every push to `main` goes live** through `.github/workflows/deploy.yml`.

## Design

`DESIGN_SYSTEM.md` documents the approved tokens, `inr-*` classes and React primitives. The approved reference is the "INR Institucional" project on claude.ai/design (id `8a453cf3-bb2d-4f6e-8d99-aa864f67e910`, main file `INR Site.html`), readable with the DesignSync tool after `/design-login`. The same prototype is attached to the design card on Trello as `INR Site (offline).html`, and a gitignored local mirror may exist in `design-handoff/`. Its notices, special events, room names and financial percentages are examples, not real data.

## Scope

- **Phase 1:** the pages are live. Remaining: LGPD privacy policy, real photos once authorized.
- **Phase 2 (in progress):** dynamic agenda with filters, boletim/avisos, online services, per-ministry pages, "Novo aqui?", secretaria services. `// TODO Fase 2` marks the spots; remove each marker when its page is built. Issues labelled `aprovar antes do merge` need the church to approve the text first.
- **Phases 3–4 (don't build):** leader area and login, space reservations, event registration, financial transparency (waits for real numbers from the junta).

The ordered task list is the pinned "Roteiro" issue on GitHub.

## Process

- Feature branch + PR, never a direct commit to `main`, reviewed by at least one of Erick, Gabriel or Eliseu.
- Small conventional commits with pt-BR messages (`feat: adiciona página de liderança`).
- After finishing a page, report what is done and what still depends on content from the team.
