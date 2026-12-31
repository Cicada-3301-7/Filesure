# AI conversation history

The conversations are listed in reading order. The first three cover planning and review. The fourth follows the implementation across the project.

| No. | Platform | Markdown file | Topics | Public share link |
| --- | --- | --- | --- | --- |
| 01 | ChatGPT | [Feasibility discussion](01-chatgpt-feasibility.md) | Breaking down the brief, deciding whether browser search was practical and planning tests for similar names. |https://chatgpt.com/share/6b365fa0-c770-83e8-a7ef-33d2aa288400|
| 02 | Claude | [JavaScript stack and CSV analysis](02-claude-javascript-stack.md) | Examining duplicate names, comparing Fuse.js with a custom scorer and drafting ranking rules and test cases. |https://claude.ai/share/365306f2-22b1-4113-a7a1-59351ce99901|
| 03 | Claude | [Company search page review](03-claude-company-search-page-review.md) | Reviewing CIN fragments and exploring how to match parts of a word, including the misspelled fragment `enline`. |https://claude.ai/share/63434f2a-ebad-4cc5-80be-d78b74a060d3|
| 04 | Codex desktop | [Implementation and testing](04-codex-implementation.md) | Building the app, comparing scoring rules against the CSV, refining the interface and testing search edge cases. | Local session |

## Decisions to look for

- **Legal endings.** Conversation 02 proposed dropping terms such as *Private* and *Limited*. The comparison in conversation 04 showed why they matter when a former name and a current name differ only by their legal ending.
- **Partial names.** Conversation 03 explored how `erline` and `enline` could find *Everline*. Conversation 04 extended the search to letters in order, so `ltfd` also finds *Lotusfield*.

The source URLs inside the exports may require account access. The Markdown files can be read directly in this repository.
