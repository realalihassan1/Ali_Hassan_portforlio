# Ali Hassan: portfolio

Personal portfolio built with Next.js, TypeScript and Tailwind CSS.

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # lint and type-check
npm run build
```

## Editing content

| What | File |
|---|---|
| Name, links, navigation | `src/data/profile.ts` |
| Projects | `src/data/projects.ts` |
| Project recordings | `public/clips/` |
| How Insight works | `src/data/insight.ts` |
| Experience, skills, education | `src/data/background.ts` |
| Colours and type sizes | `src/app/globals.css` |

Leave a field out rather than guess. The interface hides whatever is missing.

## Publishing

On Vercel the public address is detected automatically. For another host or domain, set `SITE_URL`, for example `https://example.com`, so link previews and the site map use it.
