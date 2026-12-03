# NationStates Government Builder & Simulator

A Chrome / Edge / Firefox browser extension (Manifest V3) for **NationStates** (`https://www.nationstates.net/*`) that adds a persistent, interactive government system directly onto your nation—featuring custom government styles, bicameral legislatures, named Cabinet Ministers with loyalty mechanics, multi-quarter megaprojects, an auto-advancing fiscal simulator with de-exaggerated real-world scaling, live NationStates nation-tab widgets, and issue-linked national events.

---

## Disclaimer

This browser extension was created with the assistance of AI. While all features, NationStates API integrations, and simulation mechanics have been structured to follow NationStates API guidelines and run safely in your browser, please report any bugs or unexpected behavior if you encounter them. This is an unofficial fan-made tool and is not affiliated with or endorsed by NationStates.

---

## Features

### 1. Multi-Nation Support & Live API v13 Sync
* **Automatic Nation Detection & Switcher:** Automatically detects the nation you are logged into on `nationstates.net` and loads its saved government. Use the header **Saved Nations** dropdown to switch between multiple nations in one click—each nation keeps its own independent constitution, ministers, parties, laws, megaprojects, treaties, and gazette.
* **Live NationStates API Telemetry:** Pulls public NationStates API v13 shards (`population`, `gdp`, `income`, `poorest`, `richest`, `tax`, `publicsector`, `sectors`, `govt`, `freedom`, `policies`, `legislation`, `deaths`, `wa` / `<UNSTATUS>`, `gavote`, `scvote`).
* **Real-World Scale (De-Exaggeration Toggle):** Smoothly normalizes NationStates' exaggerated populations, per-capita incomes, wealth gaps, and GDPs into realistic real-world figures (`$T` / `$B` / `$M`), with a 1-click toggle in **Fiscal Sim** and the NationStates **Economy** tab to compare against raw NationStates numbers.

### 2. Visual Legislature Layouts & Political Compass (`State & Cabinet`)
* **4 Chamber Seating Layouts (Pure SVG):** Switch live in **State & Cabinet** or **Gov Style** between:
  * **Semicircle** *(US Congress / European Hemicycle)*
  * **Westminster** *(Opposing Government vs. Opposition Benches & Speaker's Chair)*
  * **Horseshoe** *(U-Shaped Chamber)*
  * **Assembly Hall** *(Rectangular Block Grid)*
* **4-Quadrant Political Compass (Pure SVG):** Plots every political party scaled by seat count alongside your overall Government Compass diamond.

### 3. Custom Government Styles, Bicameralism & Persistent Ministers (`Gov Style`)
* **8 Constitutional Archetypes:** Parliamentary Democracy, Presidential Republic, Constitutional Monarchy, Absolute Monarchy, Technocratic Directorate, Socialist Workers' Council, Military Junta, and Theocratic Conclave.
* **Whole-Government Constitutional Rules:** Customize Official Name, National Motto, State Pillar / Creed, Head of State, Head of Government, Lower House, Judiciary, Executive Decree Mode, Lower House Passage `%`, Head of State Veto & Override `%`, and Judicial Review (*Active Strike-Down* vs. *Disabled*).
* **Upper House Customization (Bicameralism):** Enable or disable an Upper House, customize its Name and Seat Count (`1–5,000`), choose Selection Mode (*Appointed / Peers* vs. *Elected Regional Senate*), set Chamber Power (*Co-Equal Veto*, *Suspensive Delay*, or *Advisory Only*), set Override `%`, and tune its `(Econ, Civil, Auth)` compass.
* **Cabinet Ministers & Loyalty System:** Add, edit, or remove custom Ministers/Deacons linked to NationStates ministry portfolios and parties (saved per nation). Ministers track **Loyalty (`0–100%`)** with gradual decay if their budget drops below `4.5%` or hostile laws pass, resignation warnings below `35%`, and multiple ways to keep them loyal:
  * **Back (+12%)** button per Minister
  * **+2% Budget** reassurance button
  * **Cabinet Retreat (+6% Loyalty to all)**
  * **National Address (+3% Loyalty to all)**
  * **Commissioning a National Megaproject (+15% Loyalty to that ministry's Minister)**
  * **Winning a Confidence Vote (+10%)** or **Stability-positive Event responses (+3%)**
* **Parties, Factions & Alliances:** Add, remove, recolor, and edit any number of parties with seat counts up to `10,000`, `(Econ, Civil, Auth)` compass sliders, **`Ruling`** coalition status, and **`Working Together`** pact toggles.
* **Backup & Sharing:** Export or import complete nation constitutions (including ministers and parties) as JSON.

### 4. Ideology-Driven Procedural Legislature (`Legislature`)
* **Dynamic Party & Coalition Bills:** Generates legislation from your parties' ideologies, including **Ruling Coalition** joint bills, **Working Together** pact bills, **Ideologically Close Co-Sponsors (`>= 70%`)**, individual party proposals, standard constitutional bills, and custom bills.
* **Full Bicameral & Executive Process:** Displays party-by-party roll-call votes (`AYE` / `NAY`), Upper House votes and overrides (`67%` co-equal or `50%` suspensive re-vote), Executive Assent / Veto overrides, Judicial Review checks, Executive Orders (`-5%` Stability), and Law Repeals.

### 5. Scheduled Elections & No-Confidence Motions
* **Scheduled Election Cycles:** Configure terms (`4`, `8`, or `16` quarters, or Manual Only) with a live `Next Election: Q#` countdown. Elections run automatically when the term expires, shifting party seats based on Approval and Stability.
* **No-Confidence Motions:** Triggered automatically if Approval or Stability drops below `32%` (or if a minority coalition loses a floor vote in non-decree regimes), letting you hold a **Confidence Vote** or call a **Snap Election**.

### 6. Auto-Advancing Fiscal Simulator & National Megaprojects (`Fiscal Sim`)
* **Automatic & Manual Quarters:** Automatically advance fiscal quarters on a selectable timer (`Every 2 min`, `Every 5 min`, `Every 15 min`, or `Manual Only`), or advance manually anytime. Adjust Effective Tax Rate, Fiscal Stance (*Austerity*, *Balanced*, *Stimulus*), and `<GOVT>` ministry allocation sliders.
* **Multi-Quarter National Megaprojects:** Commission up to 2 simultaneous Ministry Megaprojects (*High-Speed National Rail Grid*, *National University & STEM Network*, *Sovereign Defense & Cyber Shield*, *Universal Regional Hospital System*, *Clean Energy & Fusion Grid*, *Grand Civic & Heritage Complex*) for permanent GDP Growth, Approval, and Stability rewards.

### 7. NationStates Page Integrations (`People`, `Government`, `Economy`, Issues & WA)
* **Interactive Nation Tabs:**
  * **People (`detail=people`):** Displays scaled Population, Wealth Gap, Social Ministers & Loyalty, and quick **Deliver National Address**, **Boost Healthcare (+2%)**, and **Boost Education (+2%)** buttons.
  * **Government (`detail=government`):** Embeds your live **Chamber SVG** (matching your chosen seating layout), Leaders, Ruling Coalition, Enacted Laws, Next Election countdown, and quick **Legislature / Gov Style / Snap Election** buttons.
  * **Economy (`detail=economy`):** Displays Simulated GDP, Debt, Per-Capita Income, Active Megaprojects, inline **Tax % / Stance / Advance 1 Quarter** controls, and **Real-World vs. Raw NS Scale** toggle.
  * **Foreign Nations:** Visiting another nation's tab shows a **Foreign Ministry Dossier** with live stats and 1-click **Sign Trade Pact / Mutual Defense / Non-Aggression** treaty buttons.
* **Issue Advisor (`#1, #2, #3`) & Issue-Linked Events:** Scores every NationStates Dilemma option (`Option #1`, `#2`, `#3`) against your government compass, parties, and ministries, provides a 1-click **Vote with Cabinet Recommendation** button, and triggers a tailored follow-up **National Event** toast whenever you answer any Issue.
* **Diplomacy & World Assembly (`Diplomacy & WA`):** Foreign Policy Doctrines, live General Assembly (`wa=3`) & Security Council (`wa=2`) recommendations (plus inline banners on WA voting pages), live Regional Government & Officers (`X/W/S/A/B/C/E/P`) inspection, and Bilateral Treaties.

### 8. Safety, Cooldowns & API Etiquette
* **Shared API Rate Limiter:** Every NationStates API request goes through one limiter that is shared by all open tabs and survives page reloads. Calls are spaced at least one second apart, the `RateLimit-Remaining` / `RateLimit-Reset` headers are honored, and an HTTP `429` pauses the extension for the `Retry-After` time (30 seconds if none is given).
* **Action Cooldowns:** Repeatable boosts (National Address, Cabinet Retreat, backing / reassuring / replacing a minister, Healthcare and Education boosts, manual events, snap elections) have per-nation cooldowns, shown as a message with the time remaining. The durations are listed in `ACTION_COOLDOWNS_MS` at the top of the limiter section of `content.js`.
* **Safe Imports:** `Import JSON` validates everything you paste. Numbers are range-checked, text has `<`, `>` and `"` removed, unknown or dangerous keys are dropped, and temporary state (pending bills, active events) is never imported. If saved data is ever damaged, the panel offers a **Reset this nation's government** button instead of failing to load.
* **Multi-Tab Safe:** Open tabs stay in sync with each other, and only one tab advances the quarter at a time. The Gazette keeps the most recent 200 entries.

---

## File Structure

```text
ns-government-extension/
├── icons/
│   ├── small.png
│   ├── medium.png
│   └── large.png
├── Disclaimer
├── LICENSE
├── manifest.json # Manifest V3 extension configuration
├── Political Compass Guide (-1.0 to +1.0)
├── styles.css # UI styles for drawer, SVG cards, nation tab panels & toast
├── content.js # NationStates API v13 client, simulation engine, and UI
└── README.md # Documentation
