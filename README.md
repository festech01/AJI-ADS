# AJI

An advertising design workspace for African businesses.

## Run the preview

Open `index.html` in a modern browser, or serve the repository with a static HTTP server (for example, `python -m http.server 8000` and visit http://localhost:8000). No dependencies, API keys, or paid services are required for this preview.

For Vercel, import this repository, choose the Other framework preset, leave the build command unset, and serve the repository root. No deployment has been performed by this commit.

## Working local features

- Responsive workspace, design discovery, nine original illustrative sample layouts and category filters.
- Keyword-based design recommendations, not live AI.
- Product, reference and optional logo uploads; reference link entry.
- Editable headline, product price, contact details, colours and call to action.
- Local project, product and brand-kit storage, and PNG export.
- Limited simulated natural-language colour/price correction and demo credit top-ups.
- Separate read-only `admin-preview.html` illustrating local activity and planned management controls.

All images and data stay in the browser in this version. Local browser data is not a secure database and can be edited or cleared by its user. The admin preview is public and contains no production administrative functions.

## Before a commercial launch

1. Add authentication and server-side storage with per-user access controls.
2. Connect OpenAI through server-only routes. Keep `OPENAI_API_KEY` outside source code and client bundles; add usage limits and request validation.
3. Implement structured AI design planning, real reference analysis, optional image generation and measured generation quality checks.
4. Expand the sample library to 200+ original or appropriately licensed layouts. Enable external inspiration discovery only where API access and usage rights permit it.
5. Integrate verified Paystack payments and an atomic credit ledger; implement failed-job credit restoration and spend limits.
6. Replace the admin preview with a role-protected dashboard and actual financial reporting. Test security, mobile performance, accessibility, and browser compatibility.

No live AI generation, Pinterest API, real payments, secure accounts or production admin functionality is enabled yet. Do not collect payments through this prototype. No personal or founder information is included.
