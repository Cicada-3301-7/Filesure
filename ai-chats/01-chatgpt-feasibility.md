# feasability discussion

Source: https://chatgpt.com/c/6b327e9e-5540-83ec-8590-051f692af047  
Exported: 2026-12-31 13:42 UTC

## You

got this just now, how to proceed

---

## ChatGPT

Kashif, this is a **very favourable assignment for your skill set.** Your experience with React, TypeScript, testing, CI/CD and AI agents is directly relevant here.

You have until **31 December 2026, 11:59 PM IST**.

The biggest takeaway is that **how you build the project matters more than the functionality alone.**

They will read your entire AI conversation history.

A professional, production-quality company search interface.

With only 600 companies, I'd keep everything client-side. You can justify this architectural decision during the interview.

Typo-tolerant company search

Search by previous company name

Company identification number search

Intelligent relevance ranking

State and status filters

Highlighted matching text

Explanation of why a result matched

Responsive mobile and desktop layouts

Helpful empty and no-result states

Keyboard navigation

The feature I'd particularly focus on is **search relevance**.

For example, assuming these fictional companies exist:

This is where you can differentiate yourself.

**Don't immediately ask Codex to build the entire application.**

Work in stages, exercising your own engineering judgement throughout.

[Download the CSV](https://careers.filesure.in/public/data/companies.csv).

I couldn't inspect the CSV directly yet. Once you have it, your first prompt could be:

Analyse this dataset before writing any implementation code. Identify its schema, missing values, naming inconsistencies, similar company names and edge cases that could affect search accuracy. Give me concrete examples from the dataset and suggest possible search strategies with their trade-offs. Do not implement anything yet.

Evaluate the suggested approaches. Question unnecessary dependencies, understand the complexity and decide how ranking should work.

Build and test the search logic independently of the UI.

Create test cases yourself using actual company names from the dataset. Check where the AI-generated solution fails and refine it.

Aim for a clean, professional financial research platform. Use restrained colours, excellent typography and clear information hierarchy.

Test similar company names.

Test spelling mistakes.

Test conflicting filters.

Test extremely long inputs.

Test mobile responsiveness.

Verify the deployed application in incognito mode.

Document genuine AI mistakes and how you identified and corrected them. Don't manufacture mistakes for the assessment.

They estimate three hours. I'd budget around 5–7 focused hours, including presentation and verification.

Publicly accessible deployed website

Public GitHub repository

Complete, unedited AI chat share links

All AI conversations exported as Markdown inside ai-chats/

Approximately five-minute video with camera and screen sharing

Explanation of a genuine AI mistake and your correction

Submit through [FileSure's submission portal](https://careers.filesure.in/project/send)

**Important:** This conversation is also part of your AI interaction for the assignment. Preserve it. Check that your chat export method works before starting development. Keep credentials and unrelated personal information out of project conversations.

The assignment is technically manageable for you. The real challenge is producing something polished, demonstrating independent judgement and understanding every major decision.

The next round involves **modifying your own application live during a 30-minute interview using AI**. Keep the architecture simple enough that you can confidently navigate it.

**My recommendation for now is to download the CSV and upload it here.** Let's understand the actual dataset and identify the tricky search cases before deciding on the final implementation.
