# NationStates Government Builder & Simulator

A browser extension (Manifest V3) for **NationStates** (`https://www.nationstates.net/*`) that adds a persistent, interactive government system on top of your nation—complete with custom government styles, named Cabinet Ministers, a procedural Legislature, a Fiscal Simulator, a Factbook/Dispatch Summarizer, World Assembly & Regional Diplomacy tools, and Issue-linked National Events.

---

## Features

### 1. Multi-Nation Support & Live API Sync
* **Automatic Nation Detection:** Detects the nation you are currently logged into on `nationstates.net` and loads its saved government automatically.
* **Saved Nations Switcher:** Switch between all of your saved nations in one click from the header dropdown. Every nation keeps its own independent constitution, ministers, political parties, enacted laws, summarized factbooks, treaties, and gazette.
* **Live NationStates API v13 Telemetry:** Fetches population, GDP, tax rate, public sector share, economic sectors, freedoms, active policies, recent legislation, leading mortality causes, and World Assembly status/votes (`<UNSTATUS>`).

### 2. Custom Government Builder & Persistent Ministers (`Gov Style`)
* **8 Constitutional Archetypes:** Parliamentary Democracy, Presidential Republic, Constitutional Monarchy, Absolute Monarchy, Technocratic Directorate, Socialist Workers' Council, Military Junta, and Theocratic Conclave.
* **Custom Institutions:** Rename your Head of State, Head of Government, Legislature, and Judiciary, and configure veto / decree rules.
* **Cabinet Ministers Editor:** Add, edit, or remove custom Ministers/Deacons, assign each to a NationStates ministry budget category, and link them to a party. Ministers are saved independently per nation.
* **Parties, Factions & Alliances:** Add or customize any number of political parties with custom colors, seat counts (up to `10,000`), `(Econ, Civil, Auth)` compass coordinates, **`Ruling`** coalition status, and **`Working Together`** pact toggles.
* **Export / Import JSON:** Back up or share full nation constitutions (including ministers and parties) as JSON.

### 3. Ideology-Driven Legislature (`Legislature`)
* **Procedural Party & Coalition Bills:** Automatically generates legislation tailored to your parties' ideologies, including:
  * **Ruling Coalition** joint proposals
  * **Working Together** pact bills (from parties checked in `Gov Style`)
  * **Ideologically Close Co-Sponsors** (automatically pairs parties with `>= 70%` compass alignment)
  * Individual party proposals and custom user-drafted bills
* **Full Legislative Lifecycle:** Party-by-party roll-call breakdowns (`AYE` / `NAY`), Presidential/Royal Assent & Veto (`67%` supermajority override), Judicial Constitutionality checks, Executive Orders (`-5%` Stability), and Law Repeals.

### 4. Issue Advisor & Issue-Linked National Events
* **Inline Issue Scoring:** On NationStates Dilemma/Issue pages, every option is scored against your government's ideological compass, party votes, and ministry priorities, displaying which parties support each choice plus a 1-click **Vote with Cabinet Recommendation** button.
* **Issue-Linked Random Events:** Answering any NationStates Issue (via the recommendation button or any native option button) automatically generates a follow-up **National Event** related to the issue you answered and displays a pop-up notification toast with 3 policy responses affecting Approval, Stability, GDP Growth, and Debt.

### 5. Factbook & Dispatch Reader / Summarizer (`State & Cabinet`)
* Paste any NationStates Dispatch or Factbook URL/ID—or click **Summarize & Save to Government** directly on an open Dispatch/Factbook page—to strip BBCode, detect key topics, count words, and browse paginated summaries inside your cabinet dashboard.

### 6. Fiscal Simulator (`Fiscal Sim`) & Diplomacy (`Diplomacy & WA`)
* **Fiscal Controls:** Seeded from your nation's live GDP, tax rate, and `<GOVT>` ministry allocations. Adjust tax rates, reallocate ministry sliders, pick a fiscal stance (*Austerity*, *Balanced*, *Stimulus*), and advance fiscal quarters.
* **World Assembly & Region Desk:** Set a Foreign Policy Doctrine, inspect live General Assembly (`wa=3`) and Security Council (`wa=2`) resolutions with cabinet vote recommendations, inspect your Region's Delegate, Governor, Officers (`X/W/S/A/B/C/E/P`), Polls, and Embassies, and sign bilateral treaties with any NationStates nation.

### Install via Tampermonkey / Violentmonkey (1-Click)
1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Click **[Install NationStates Government Builder (.user.js)](https://github.com/YOUR_USERNAME/YOUR_REPO/raw/main/ns-gov-builder.user.js)**.
3. Tampermonkey will automatically open an **Install** prompt—click **Install** and visit NationStates!
---

## File Structure

```text
ns-government-extension/
├── manifest.json   # Manifest V3 extension configuration
├── styles.css      # UI styles for drawer, cards, summaries, and event toast
├── content.js      # NationStates API client, simulation engine, and UI
└── README.md       # Documentation
