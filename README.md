# FileSure company search

[Open the live demo](https://filesure-kashif.vercel.app/) · [View the sample CSV](src/data/companies.csv) · [AI conversation index](ai-chats/README.md)

Search 600 fictional Indian companies by registered name, former name or Corporate Identity Number (CIN). The directory uses the [FileSure take-home dataset](https://careers.filesure.in/public/data/companies.csv).

## Try it

Press `/` to focus the search box. An empty search shows the directory alphabetically. Type to rank results by relevance, filter by state and status, or sort by name or newest incorporation date. Select a row to see the full company record, including paid-up capital in rupees.

| Search | What to look for |
| --- | --- |
| `Everline` | 27 matches. Use **See 4 former name matches** to jump to **Did you mean?** below the results. |
| `Everline Foods Pvt Ltd` | The former name points to **Quillon Agro India Private Limited**. |
| `Manthan Logistics Pvt Ltd` | Select **Telangana** and **Active**. Two companies share this name and state. Compare their CINs and incorporation dates. |
| `Chandkia textiles` | Finds Chandika Textiles despite the swapped letters. |
| `ltfd` | Finds Lotusfield because the letters appear in order within one word. |
| `U63241UP2023PTC100009` | Shows a **Similar CIN** warning. The registered number ends in `100000`. |
| `as/$%@un` | Returns no results and asks you to remove symbols. |

## How search works

Vite bundles the CSV as text. The [data loader](src/data/companies.js) parses it once with PapaParse. With 600 records, the browser can filter and score every row on each keystroke. Searches require no backend, API key or network request after the page loads.

The [search function](src/search/search.js) applies state and status filters before scoring. It keeps each CIN separate because the dataset has only 424 distinct registered names and 28 name-and-state combinations shared by multiple companies.

### Company names

- Search ignores case and extra spaces. It expands `pv` and `pvt` to Private and `lt` and `ltd` to Limited. Joined names such as `ManthanLogisticsPvtLtd` also work.
- Exact names rank highest, followed by prefixes and phrases. For reordered queries, each term must match a different word. The weakest match limits the score. Covering all the distinguishing words earns a small bonus.
- Terms of at least three characters can match a whole word with one insertion, deletion, substitution or adjacent swap. Terms of at least five can also match part of a word with one such edit. These typo checks skip Private and Limited.
- Exact fragments such as `erline` rank above misspelled fragments such as `enline`. The final fallback allows skipped letters in order. This can produce broad results. For example, `ld` matches all 600 companies through Limited, with Lotusfield ranked first.
- Current and former names are scored separately. The current name wins a tie. When a former name scores higher, the [results list](src/components/CompanyList.jsx) shows both names. **Did you mean?** includes every former-name match that passes the filters, even beyond the first 20 rows.

### Company numbers

A digit routes the query to CIN search. Full numbers rank above prefixes, fragments starting with a digit, and one-edit matches. Spaces are allowed. Typing `U` alone also matches CINs beginning with U. Verify any result marked **Similar CIN** before relying on the match.

### Input and empty results

Use letters and spaces for names. Search rejects punctuation and symbols before matching, so enter `Pvt Ltd` without periods and `India` without parentheses. Normalized queries longer than 150 characters return no results.

When nothing matches, the [page](src/App.jsx) compares the query length with the shortest and longest registered names in the CSV. The current range is 20–45 characters. Shorter queries prompt **Try more words**, longer ones prompt **Try fewer words**, and queries within the range prompt a spelling check. **Reset search** clears the query, filters and sort selection.

## Run locally

Use Node.js 24 and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Rerun tests while editing |
| `npm run build` | Build the static site in `dist/` |
| `npm run preview` | Preview the production build locally |

[Search tests](tests/search.test.js) cover ranking, misspellings, former names, filters and invalid input. [Directory tests](tests/directory.test.js) check every abbreviated current and former name as it is typed, plus exact and altered CINs across all 600 records.

The interface uses React, JavaScript, Tailwind CSS, Lucide icons and self-hosted Inter. To deploy on Vercel, use the Vite preset, build command `npm run build` and output directory `dist`.

## AI conversations

The [conversation index](ai-chats/README.md) covers feasibility, JavaScript stack selection, search review and implementation. One decision to follow across the chats is how to handle legal endings. Keeping *Private* and *Limited* helps distinguish a former name such as *Harbourly Trading Pvt Ltd* from the current name *Harbourly Trading Limited*.
