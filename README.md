# javieralav.es

Personal site of Javier Alaves. The home page is a workbench: a cutting mat with the things I make lying on it, each drawn by hand in SVG. Turn the lights off and the background becomes the live night sky over Madrid.

## Run it

```bash
npm install
npm run dev
```

Needs Node 22.

## Where things live

- `content/writing/*.md`: essays. Front matter takes `title`, `date`, `summary` and `draft: true` (drafts only show in development).
- `lib/site.ts`: name, links and the work timeline.
- `components/Bench.tsx`: what lies on the workbench and what each object says when picked up.
- `components/objects.tsx`: the SVG drawings.
- `components/Sky.tsx`: the night sky. Star data in `lib/sky-data.json` comes from [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn (BSD-3-Clause), derived from the Hipparcos catalogue.
- `public/2021/`: the previous version of the site, kept as it was. Old `/posts/*` URLs redirect to `/writing/*`.
