# JavaScript tech stack for CSV

Source: https://claude.ai/chat/b03021b5-c9aa-3a52-b1e5-ca072435c620  
Exported: 2026-12-31 13:44 UTC

## You

this is the csv, gpt suggests the following tech stack
| Component | Technology |
|---|---|
| Frontend | React + TypeScript + Vite |
| Styling | Tailwind CSS |
| Search | Fuse.js + custom ranking |
| CSV parsing | PapaParse |
| Testing | Vitest |
| Deployment | Vercel |
| CI | GitHub Actions |

i want to go for javascript instead of typescript, how about using the filesure front end style itself, looks good for the theme of the project,

---

## Claude

I'll check the real FileSure site and your CSV first, so the stack and style advice rests on what's actually there.

*Used tool: WebFetch (https://filesure.in)*

*Used tool: Projects*

*Used tool: WebSearch (FileSure filesure.in company search)*

*Used tool: Bash*

*Used tool: WebSearch (filesure company master data directors)*

*Used tool: Bash*

*Used tool: mcp\_\_memory\_\_memory\_write*

JavaScript is a sensible choice, and following FileSure's style works too. I'd change one thing in GPT's stack: **drop Fuse.js and write the search ourselves.**

**What's in your CSV**

- **Names repeat a lot:** 132 names are shared by more than one company, covering 308 of the 600 rows. One name appears up to 5 times.
- **State doesn't settle it:** 28 name and state combinations are still shared.
- **Old names collide:** 29 old names are also some company's current name.

So the hard part is ranking and telling twins apart more than fuzzy matching. Each result should show the company number, state, status, incorporation date, capital and old name. A match on an old name should say so, and rank below the same match on a current name.

**Stack**

| Part | Choice | Why |
|---|---|---|
| App | React + JavaScript + Vite | TypeScript isn't required by the brief |
| Styling | Tailwind | Quick to make responsive |
| Search | Own scorer: clean up text, match word by word, allow small typos | 600 rows is tiny, and you can explain every ranking decision in the interview |
| CSV | PapaParse | Safer than splitting on commas |
| Tests | Vitest | Misspellings, old names and twins as test cases |
| Hosting | Vercel | No backend needed |
| CI | GitHub Actions, only to run tests | Optional, so do it last |

Fuse.js would be faster to set up, but its scores are harder to explain and you'd still need custom ranking on top.

**Style**

I can find FileSure's page text through search, but that doesn't show me colours, fonts or layout. Send screenshots of their home page, search suggestions and a company page, ideally on both laptop and phone.

I'd borrow the look but not the logo, and add a footer saying it's a take-home demo with made-up data. A public page shouldn't pass as the real FileSure.

**For your submission:** this chat and the GPT one both need to go into `ai-chats/` as Markdown.

If you're fine with writing our own search, say so and send the screenshots. I'll start with the search logic and its tests, which don't depend on the styling.

---

## You

what do you suggest for own search scorer , suggest with examples , give downsides of fuse.js for this project

---

## Claude

I'll test both on your CSV, so the examples are real output and not guesses.

*Used tool: Bash*

---

## You

what do you suggest for own search scorer , suggest with examples , give downsides of fuse.js for this project

---

## Claude

*Used tool: Projects*

*Used tool: Bash*

*Used tool: Bash*

I'd still write our own, though Fuse.js does better than I implied once token search is on.

## The scorer

1. **Clean both sides:** lowercase, strip punctuation, and ignore "Private", "Pvt", "Limited", "Ltd" and "LLP".
2. **Company number first:** if the query matches a number, it goes straight to the top.
3. **Score word by word:** exact = 100, prefix = 80, one typo = 60, two typos = 50. Short words get less typo allowance.
4. **Require every word to match**, in any order.
5. **Score old names separately**, 5 points lower, and label them.

I ran a rough prototype on your CSV:

| You type | What happens |
|---|---|
| `mantan logistcs` | 7 Manthan Logistics companies, 60 each |
| `logistics manthan` | Same 7, 100 each |
| `Manthan Logistics Pvt. Ltd.` | Same 7, suffix ignored |
| `harbourly trading` | Harbourly Trading Limited (100), then Manthan Logistics by old name (95) |
| `U16488TG1997PTC100685` | Exactly 1 result |

## Fuse.js 7.5.0 on the same data

I used a 0.4 threshold, with no text cleanup or custom ranking.

| Problem | Result | Fixable? |
|---|---|---|
| Word order | `logistics manthan` put Tarangini Logistics first | Yes, token search fixed it |
| Suffixes | `Manthan Logistics Pvt. Ltd.` returned 532 hits with token search, an unrelated company first | Yes, by cleaning text first |
| Generic words | `private limited` matched all 600 | Yes, same cleanup |
| Company number | An exact number returned 8 companies, 7 of them unrelated | Yes, with a separate exact check |
| Explaining rank | Scores like 0.316 or 0.691 don't say why a result matched | Harder |

So Fuse can be made to work. But you'd add cleanup, number matching and old-name ranking around it, and still have the least control over the part you'll be questioned on.

## Where my prototype fails

- **`blue peak` finds nothing**, while Fuse finds Bluepeak. Fix: also compare with the spaces removed.
- **A mistyped number finds nothing.** Fix: suggest numbers that are one or two characters off.
- **Ties are common:** `bluepeek` gives 25 results, many with equal scores. Fix: break ties predictably (active first, then name), and rely on filters and card details.
- **It's our code**, so typo handling is only as good as our tests.

The first two make good test cases before any UI work. If you agree, I'll build the scorer that way.

---

## You

prompt the scorer for codex, relevant, concise and should be thorough

---

## Claude

````text
Build the search logic for a company search page. Logic and tests only, no UI.

CONTEXT
- public/companies.csv has 600 made-up Indian companies. Columns: company_number, name, old_name, state, incorporated, status, paid_up_capital_inr.
- Users (CAs, lawyers, business owners) misspell names, reorder words, use old names or paste company numbers.
- 132 names are shared by 2+ companies, and 29 old names are also another company's current name.

STACK
JavaScript (no TypeScript), Vite, Vitest, PapaParse. No search or fuzzy-matching libraries. Pure functions in src/search/.

API
search(companies, query, { state, status }) returns:
{ results: [{ company, score, matchedOn: 'number'|'name'|'old_name' }],
  suggestions: [company],
  hiddenByFilters: number }

RULES
1. Normalise query and names: lowercase, "&" = "and", strip punctuation, collapse spaces, drop private/pvt/limited/ltd/llp.
2. Company number: ignore case and spaces. An exact or partial match (6+ chars) ranks above all name matches. If a 21-char number matches nothing, put numbers within 2 edits in suggestions, not results.
3. Word scores: exact 100, prefix 80, 1 typo 60, 2 typos 50. Typos allowed: none under 4 chars, 1 for 4-7, 2 for 8+. A swap of adjacent letters counts as 1 typo.
4. Every query word must match some word in the name, in any order. Average the word scores and subtract 1 per extra word in the name.
5. Also match with all spaces removed, so "blue peak" finds "Bluepeak".
6. Score old_name separately with a 5-point penalty. Keep the better of name and old_name.
7. Ties: first, a full-name match including the legal suffix the user typed; then Active before other statuses; then name, then company_number.
8. An empty, punctuation-only or suffix-only query returns no results. Very long input (500+ chars) must not freeze or crash.
9. hiddenByFilters = matches removed by the state/status filters.

TESTS (run against the real CSV)
- "manthan logistics", "mantan logistcs", "logistics manthan", "Manthan Logistics Pvt. Ltd." return the same set of companies.
- "Manthan Logistics Limited" ranks the company with exactly that name first.
- "harbourly trading": Harbourly Trading Limited first, then Manthan Logistics matched on old_name.
- "blue peak" and "bluepeek" find the Bluepeak companies.
- U16488TG1997PTC100685 returns exactly that company.
- U16488TG1997PTC100658 returns no results and suggests ...100685.
- "private limited", "", "!!!" and "xyz traders" return no results.
- A filter that removes every match gives hiddenByFilters > 0.

HOW TO WORK
- Before coding, list any rule that is ambiguous or conflicts with another or with the data.
- Keep the code small and readable. I have to explain it and change it live.
- Run the tests and show me the output. If one fails, do not weaken or special-case it. Tell me why it fails.
````

Read its list of ambiguities before letting it code, and decide those yourself. That's also useful material for the video. Export the Codex session into `ai-chats/` too.

Once it's done, paste the code and test output here and I'll review it.
