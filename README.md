# javieralav.es

Personal site of Javier Alaves. The home page is everything I've contributed to, as stacks of paper. Each sheet is one piece of evidence, and the same sheets can be stacked by project, theme or type.

## Run it

```bash
npm install
npm run dev
```

Needs Node 22.

## Where things live

- `content/writing/*.md`: essays. Front matter takes `title`, `date`, `summary` and `draft: true` (drafts only show in development).
- `lib/site.ts`: name, links and the work timeline.
- `content/stacks/*.md`: one file per stack. Front matter says what it was part of, when and which theme; each `##` heading is a sheet. The same file is served as text at `/stacks/<name>.md`, and `/llms.txt` lists them all.
- `lib/stacks.ts` reads the files, `lib/views.ts` decides how the sheets are stacked.
- `components/stacks/`: the canvas, the glass control and the open stack.
- `components/stacks/scenes/`: the small working thing on each card, looked up by stack and sheet in `index.tsx`. A new sheet works without one.
- `components/stacks/icons.tsx`: the [Hugeicons](https://hugeicons.com) used for each stack and type.
- `public/2021/`: the previous version of the site, kept as it was. Old `/posts/*` URLs redirect to `/writing/*`.
