# FileSure company search

A browser-based directory of 600 fictional companies from the [FileSure project CSV](https://careers.filesure.in/public/data/companies.csv). Search by current name, former name or Corporate Identity Number (CIN). Select a company for its registration details.

## Run locally

Use Node.js 24 and npm. From the directory containing `package.json`, run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Press `/` to focus search.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Rerun tests while editing |
| `npm run build` | Create the production site in `dist/` |
| `npm run preview` | Preview the production build locally |

## How search works

1. Vite bundles `src/data/companies.csv` as text. PapaParse reads it once in `src/data/companies.js` and derives the filter options. The browser can search without a network request.
2. `src/App.jsx` passes the query, filters and sort choice to `src/search/search.js`. State and status restrict which records are scored.
3. The scorer folds case and punctuation and expands *Pvt* and *Ltd*. Exact CIN matches come first. For names, exact matches outrank prefixes, word matches and spelling corrections. A former name can win and gets a visible explanation.
4. `src/components/CompanyList.jsx` displays 20 matches at a time. The CIN identifies each record because even a name and state together can be ambiguous. `Details.jsx` displays the full record.

The initial scorer allows one insertion, deletion, substitution or adjacent swap per word of four or more characters, or in a full CIN. Short terms use exact or prefix matching. Normalized queries longer than 150 characters return no matches.

## Try these cases

| Input | Expected behaviour |
| --- | --- |
| `Manthan Logistics Pvt Ltd` with Telangana and Active | Two distinct CINs with the same registered name |
| `Everline Foods Pvt Ltd` | Quillon Agro India Private Limited, with the former name visible |
| `Chandkia textiles` | Finds Chandika Textiles despite the swapped letters |
| `U63241UP2023PTC100009` | Suggests a similar CIN and asks the user to verify it |
| `zzzzzzzzzz` | Shows recovery suggestions and a reset button |

## Project notes

React and Tailwind handle the interface. The skyline and brand mark are local SVGs, with Lucide icons and self-hosted Inter. For Vercel, import this repository as a Vite project with build command `npm run build` and output directory `dist`. No API keys are needed.

[AI conversation index](ai-chats/README.md)
