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
3. The scorer expands *Pv* and *Pvt* to *Private*, and *Lt* and *Ltd* to *Limited*. Missing spaces are handled too. Exact names rank ahead of prefixes, phrases, reordered words and spelling corrections. A current name wins a tie with a former name. A match on a former name displays that name below the CIN.
4. `src/components/CompanyList.jsx` displays 20 matches at a time. The CIN identifies each record because even a name and state together can be ambiguous. `Details.jsx` displays the full record.

The scorer prefers names whose distinguishing words are all present. For example, searching *Manthan Logistics* puts the six companies named *Manthan Logistics Limited* or *Manthan Logistics Private Limited* ahead of *Manthan Logistics India Private Limited*. Each query word must match a different name word.

The scorer allows one insertion, deletion, substitution or adjacent swap per query word of three or more characters. Shorter terms use prefixes and the abbreviations above. Normalized queries longer than 150 characters return no matches.

Enter names with letters and spaces. Symbols and punctuation are rejected before matching, including periods in abbreviations and parentheses around India. Digits route the query to CIN search. Enter a CIN with or without spaces, or a numeric fragment. Full numbers rank above partial and one-edit matches. A similar number carries a warning to verify it.

When a search returns nothing, the interface compares the query length with the shortest and longest registered names in the CSV. Short queries get a suggestion to add words, long ones to remove words, and queries in between to check spelling.

## Directory checks

The 600 companies have 424 distinct registered names. In 28 cases, a name and state combination belongs to multiple companies. Of 90 former names, 53 also match a current name after expanding abbreviations. Results keep each CIN separate.

`tests/directory.test.js` checks every prefix of the abbreviated current and former names against its own record. It also checks CIN ranking across the full directory. `tests/search.test.js` covers individual ranking decisions, filtering and invalid inputs.

## Try these cases

| Input | Expected behaviour |
| --- | --- |
| `lt` or `ltd` | All 600 companies, since every name ends in Limited |
| `pv`, `pvt` or `pvt lt` | All 506 private companies |
| `Manthan Logistics Pvt Ltd` with Telangana and Active | Two distinct CINs with the same registered name |
| `Everline Foods Pvt Ltd` | Quillon Agro India Private Limited, with the former name visible |
| `Chandkia textiles` | Finds Chandika Textiles despite the swapped letters |
| `U63241UP2023PTC100009` | Suggests a similar CIN and asks the user to verify it |
| `zzzzzzzzzz` | Shows recovery suggestions and a reset button |

## Project notes

React and Tailwind handle the interface. The skyline and brand mark are local SVGs, with Lucide icons and self-hosted Inter. For Vercel, import this repository as a Vite project with build command `npm run build` and output directory `dist`. No API keys are needed.

[AI conversation index](ai-chats/README.md)
