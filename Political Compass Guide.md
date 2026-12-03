# Political Compass Guide (-1.0 to +1.0)

*A how-to for the NationStates Government Builder & Simulator*

Almost everything political in the extension runs on one idea: **every party, every bill, every government and every Issue option gets three numbers between -1.0 and +1.0.** The extension compares those numbers to decide who votes Aye, who gets angry, who wins elections and which Issue option your Cabinet recommends.

If you only read one section, read **[Quick Start](#quick-start)**. The rest explains what happens behind the curtain so you can set things up on purpose instead of by trial and error.

---

## Contents

1. [Quick Start](#quick-start)
2. [The three axes](#the-three-axes)
3. [Picking numbers: a scale and reference points](#picking-numbers-a-scale-and-reference-points)
4. [Where you enter numbers](#where-you-enter-numbers)
5. [Default values for each government style](#default-values-for-each-government-style)
6. [How the extension uses the numbers](#how-the-extension-uses-the-numbers)
7. [What the compass does *not* do](#what-the-compass-does-not-do)
8. [How-to recipes](#how-to-recipes)
9. [Troubleshooting](#troubleshooting)
10. [Tab-by-tab map](#tab-by-tab-map)
11. [Glossary](#glossary)

---

## Quick Start

1. Open the extension on any `nationstates.net` page and go to the **Gov Style** tab.
2. Pick a constitutional archetype. It fills in a government compass and a starter set of parties.
3. Scroll to **Parties / Factions**. Each party has three boxes: **Econ**, **Civil** and **Auth**. Type a number from `-1` to `1` in each.
4. Tick **Ruling** for the parties in the governing coalition, then press the save button at the bottom of the tab.
5. Open the **State & Cabinet** tab. The compass chart shows each party as a dot (bigger dot = more seats) and your government as a white diamond.
6. Open the **Legislature** tab and look at any bill. The roll call shows each party's **match %** and whether it votes Aye or Nay.

That's the whole loop: **set numbers, then watch how parties react.**

---

## The three axes

| Axis | Box label | **-1.0** means | **+1.0** means |
|---|---|---|---|
| **Economy** | Econ | State-planned, socialist, heavy redistribution | Free market, fiscal conservatism, deregulation |
| **Civil** | Civil | Traditional, restrictive, enforced morality | Individual civil liberties, permissive, secular reform |
| **Authority** | Auth | Libertarian, decentralized, minimal state | Authoritarian, centralized state and policing power |

Things worth knowing:

* **Positive is not "good".** `+1.0` on Auth is not better than `-1.0`. The sign only says which direction the party leans.
* **Axes are independent.** A party can be economically left (`-0.7`), socially traditional (`-0.6`) and authoritarian (`+0.5`) all at once. Nothing forces the three numbers to agree with each other.
* **`0` is neutral**, not "missing". A blank or invalid box counts as `0`.
* **Values are clamped.** Anything above `1` becomes `1` and anything below `-1` becomes `-1`. Imported files get the same treatment.
* **Decimals are fine.** The boxes step by `0.1` (the bill form steps by `0.2`) but you can type `0.35`.

---

## Picking numbers: a scale and reference points

### How strong is the position?

| Size of the number | Reads as |
|---|---|
| `0.0` | Neutral / no strong view |
| `±0.1` to `±0.3` | Mild lean |
| `±0.4` to `±0.6` | Clear, moderate position |
| `±0.7` to `±1.0` | Strong or extreme position |

Reserve `±1.0` for true extremes (a party that would do anything for the cause). If every party is at `±0.9`, they will disagree on everything and little will pass (see [Troubleshooting](#troubleshooting)).

### Reference ideologies

These are starting points, not rules. Use them to sanity-check your own numbers.

| Ideology (roughly) | Econ | Civil | Auth |
|---|---|---|---|
| Social democrats | -0.5 | +0.6 | -0.3 |
| Liberals / classical liberal | +0.4 | +0.8 | -0.6 |
| Conservatives | +0.6 | -0.1 | +0.3 |
| Greens | -0.3 | +0.7 | -0.5 |
| Libertarians | +0.7 | +0.5 | -0.6 |
| Syndicalists / communists | -0.8 | 0.0 | +0.4 |
| Monarchists / court party | +0.2 | -0.6 | +0.9 |
| Military junta | 0.0 | -0.8 | +0.9 |
| Theocratic orthodox | -0.1 | -0.8 | +0.9 |
| Centrist technocrats | +0.1 | +0.1 | +0.4 |

(These are the values used by the built-in default parties, so what you see in the extension matches this table.)

---

## Where you enter numbers

There are **four places** where compass numbers are typed in. Everything else is calculated.

| # | Where | Fields | What it represents |
|---|---|---|---|
| 1 | **Gov Style** → constitutional card | **Gov Econ / Gov Civil / Gov Auth** | The overall stance of *your government* (the white diamond). |
| 2 | **Gov Style** → **Parties / Factions** (one row per party, **+ Add Party** to add more) | **Econ / Civil / Auth** | Where each *party* sits. |
| 3 | **Gov Style** → **Upper House Customization** | Upper-house **Econ / Civil / Auth** | The ideology of the *upper chamber* (only used if the upper house is enabled). |
| 4 | **Legislature** → **Draft Custom Bill or Decree** | **Economy / Civil / Authority** | Where *your bill* sits. |

Remember to **save** after editing on the Gov Style tab, otherwise the numbers are not stored.

You can also share all of this: **Export JSON** on the Gov Style tab saves your parties and compass values, and **Import JSON** loads someone else's. Imports are range-checked, so out-of-range numbers are clamped to `-1..+1`.

---

## Default values for each government style

Picking an archetype fills in the government compass and three or four starter parties. You can change anything afterwards.

| Archetype | Gov compass (Econ, Civil, Auth) | Starter parties (Econ, Civil, Auth) · seats · ruling? |
|---|---|---|
| **Parliamentary Democracy** | +0.1, +0.6, -0.4 | Social Democratic Party (-0.5, 0.6, -0.3) · 38 · ruling<br>Liberal Reform Bloc (0.4, 0.8, -0.6) · 18 · ruling<br>Conservative Union (0.6, -0.1, 0.3) · 30<br>Green Alliance (-0.3, 0.7, -0.5) · 14 |
| **Presidential Republic** | +0.3, +0.3, +0.1 | National Civic Party (0.4, 0.2, 0.2) · 46 · ruling<br>Progressive Coalition (-0.4, 0.6, -0.2) · 42<br>Liberty Independents (0.7, 0.5, -0.6) · 12 · ruling |
| **Constitutional Monarchy** | +0.2, +0.4, +0.1 | Crown Loyalists (0.3, 0.1, 0.3) · 34 · ruling<br>Commonwealth Labour (-0.4, 0.5, -0.2) · 36<br>Civic Liberals (0.4, 0.7, -0.4) · 30 · ruling |
| **Absolute Monarchy** | +0.2, -0.5, +0.9 | Imperial Court (0.2, -0.6, 0.9) · 55 · ruling<br>Noble Houses (0.6, -0.3, 0.6) · 30 · ruling<br>Merchant Guilds (0.8, 0.2, 0.0) · 15 |
| **Technocratic Directorate** | +0.1, +0.1, +0.4 | Cybernetic Planners (-0.1, 0.2, 0.5) · 44 · ruling<br>Applied Economists (0.5, 0.3, 0.2) · 32 · ruling<br>Bio-Environmentalists (-0.3, 0.4, 0.1) · 24 |
| **Socialist Workers' Council** | -0.8, +0.1, +0.3 | Industrial Syndicates (-0.8, 0.0, 0.4) · 45 · ruling<br>Democratic Socialists (-0.6, 0.6, -0.2) · 35 · ruling<br>Agrarian Communes (-0.7, 0.2, 0.1) · 20 |
| **Military Junta** | +0.1, -0.7, +0.9 | Armed Forces Command (0.0, -0.8, 0.9) · 60 · ruling<br>Internal Security Directorate (-0.2, -0.9, 0.9) · 25 · ruling<br>Civilian Technocrats (0.5, -0.1, 0.3) · 15 |
| **Theocratic Conclave** | -0.1, -0.6, +0.8 | Orthodox Clerics (-0.1, -0.8, 0.9) · 52 · ruling<br>Reformist Orders (-0.2, 0.1, 0.2) · 28 · ruling<br>Lay Guilds (0.4, 0.0, 0.3) · 20 |

---

## How the extension uses the numbers

### 1. The match score (the core formula)

Every comparison in the extension uses the same formula. It measures how far apart two points are, as the sum of the differences on each axis, and turns it into a percentage:

```
distance = ( |Econ₁ − Econ₂| + |Civil₁ − Civil₂| + |Auth₁ − Auth₂| ) ÷ 6
match %  = round( (1 − distance) × 100 )
```

* **100%** = identical positions.
* **0%** = opposite corners of the compass (`-1,-1,-1` vs `+1,+1,+1`).
* The `6` is the largest possible total gap (`2 + 2 + 2`).
* All three axes count equally.

**Worked example.** The Social Democratic Party `(-0.5, 0.6, -0.3)` meets the *Enterprise & Tax Modernization Act* `(0.8, 0.2, -0.3)`:

```
|-0.5 − 0.8| = 1.3
|0.6 − 0.2|  = 0.4
|-0.3 − -0.3| = 0.0
distance = (1.3 + 0.4 + 0.0) ÷ 6 = 0.283
match    = round((1 − 0.283) × 100) = 72%
```

### 2. Party votes in the Legislature

Each party votes on its own, then the seats are counted.

```
Aye if:  match % + 10 (ruling party)   ≥ 52
         match % − 5  (opposition)     ≥ 52
```

In plain words:

* A **ruling** party votes Aye if it matches the bill **42% or better**. (Ruling parties give the government the benefit of the doubt.)
* An **opposition** party needs a **57% or better** match.
* In total-gap terms: an opposition party says Nay once the bill is more than about **2.6** apart from it (summed across the three axes); a ruling party says Nay beyond about **3.5**.

Then:

```
Aye % = Aye seats ÷ total seats × 100
```

The bill passes the lower house if **Aye % is above the Lower House Passage %** you set in Gov Style. Under **Executive Decree Mode** the test is **at or above** the threshold instead.

The party-by-party result, with each party's match %, is shown in the Legislature tab's roll call.

**Worked example (default Parliamentary Democracy, 50% threshold)**

| Bill (Econ, Civil, Auth) | Social | Liberal | Conserv. | Green | Aye % | Result |
|---|---|---|---|---|---|---|
| Corporate tax cut (0.8, 0.2, -0.3) | 72 Y | 78 Y | 82 Y | 70 Y | 100% | Pass |
| Labor rights (-0.8, 0.5, -0.1) | 90 Y | 67 Y | 60 Y | 82 Y | 100% | Pass |
| Public order (0, -0.8, 0.9) | 48 Y | 42 Y | 68 Y | 47 **N** | 86% | Pass |
| Civil liberties (0.1, 0.9, -0.8) | 77 Y | 90 Y | 57 Y | 85 Y | 100% | Pass |
| Total state control (-1, -1, 1) | 43 Y | 20 **N** | 47 **N** | 35 **N** | 38% | **Fail** |

Notice that even a hard-right "Public order" bill passes: the ruling parties are generous (only 42% needed) and the Conservatives like it. **A parliament whose parties sit close together passes almost everything.** See the recipes below for how to create real conflict.

### 3. The Upper House

Only used when **Enable Bicameral Upper House** is ticked. It depends on the **Selection Mode**:

| Mode | Upper house Aye % |
|---|---|
| **Appointed / Peers** | `(match between the upper-house compass and the bill) × 0.72 + (ruling coalition's share of lower-house seats) × 0.28` |
| **Elected Senate** | `(lower-house Aye %) × 0.65 + (match between your *government* compass and the bill) × 0.35` |

* The upper house passes a bill at **50% or more**.
* **Chamber Power** then decides what a "no" means: *Co-Equal Veto* blocks the bill unless overridden, *Suspensive Delay* delays it with a re-vote, and *Advisory Only* **always passes** regardless of the number.
* So the upper-house **Econ / Civil / Auth** boxes only matter for **Appointed / Peers**. In Elected Senate mode your party numbers and government compass drive the result.

### 4. Procedural bills (the bills the parties write themselves)

The Legislature tab generates bills from your parties:

* **Ruling Coalition** joint bills and **Working Together** pact bills (average of the parties involved).
* **Close-ideology co-sponsors:** any two parties with a **match of 70% or more** can co-sponsor.
* **Individual party** proposals.

A generated bill's compass is the **average of its sponsors, plus a small random wobble (±0.12)** on each axis. The wobble means the same party can write a slightly different bill each session.

The bill's *type* comes from where it lands:

| Condition on the bill's compass | Kind of bill |
|---|---|
| Civil below -0.45 **and** Auth above 0.45 | Heritage / public-order statute |
| Econ above 0.35 **and** Auth below -0.2 | Enterprise / free-market deregulation |
| Econ below -0.35 **and** Civil above 0.35 | Social equity / welfare |
| Econ below -0.35 **and** Auth at least 0.2 | State industry / redistribution |
| Civil above 0.4 **and** Auth below -0.2 | Civil liberties / democratic reform |
| Econ above 0.25 **and** Auth at least 0.2 | Strategic defense & industry |
| anything else | Pragmatic governance / budget bill |

The first row that matches is used. The bill's effects follow the same numbers:

```
Approval  change ≈ Civil × 2.5 − Econ × 1.5 + 1.0
Stability change ≈ Auth  × 2.5 + 0.5
GDP growth change ≈ Econ × 0.45 − (positive Auth × 0.1) + 0.1
```

In plain words: liberal-leaning bills raise **Approval**, leftward bills raise it more, authoritarian bills raise **Stability**, and pro-market bills raise **GDP growth**.

### 5. Your own custom bills

On **Legislature → Draft Custom Bill or Decree**, give the bill a title and three numbers, then press **Submit Custom Legislation**. It is voted on exactly like any other bill.

If it passes **both** houses:

* Approval goes up by 1.5.
* **Your government compass drifts toward the bill:** `new = old × 0.9 + bill × 0.1`. One law moves you 10% of the way; a string of similar laws will gradually shift the diamond.

If it fails, nothing changes and the Gazette records it.

### 6. Judicial review

If **Judicial Review** is *Active Strike-Down* and the *Constitutional Civil Liberties Charter* has been enacted, the court **strikes down any bill with Civil below -0.5**. This is the one place a single threshold on one axis matters.

### 7. Elections and coalitions

When an election runs (on schedule, or as a Snap Election):

1. **Seats shift** based on **Approval**: ruling parties gain seats when Approval is above 55 and lose them below 55, opposition does the reverse, plus a small random swing.
2. The biggest party becomes the leader.
3. **Coalition building:** if the leader has no majority, parties join the coalition **in seat order, as long as their match with the leader is 45% or higher**, until a majority is reached.
4. Stability goes up if the new coalition has a majority and down if not, and every minister's loyalty rises by 8.

So **parties whose compass numbers are near the leader's are the ones who join the government.** Parties very far from the leader stay in opposition even if the leader needs their seats.

### 8. Confidence votes

A **Confidence Vote** is simply a vote on your *own government compass* as if it were a bill. Parties that match your government well vote Aye. Keep ruling parties close to your government numbers and the vote is safe.

### 9. Minister loyalty

Each minister has a party. When a bill is enacted, the minister's loyalty changes according to how their party's compass matched the bill:

* Match **below 38%** → loyalty **-3**
* Match **65% or above** → loyalty **+4**
* In between → no change

(Loyalty also moves with budget share: below 4.5% costs 3 per quarter, 8% or more gives 2. Ministers threaten to resign below 35%.) Giving a minister the *right party* matters: a minister from a party that hates your laws will drift unhappy.

### 10. Issue Advisor and World Assembly recommendations

When you open a NationStates Issue (or a WA resolution), the extension reads the text of each option and looks for keywords. Each keyword group adds a compass tilt, and the matches are **averaged** into one "option compass":

| Keywords (examples) | Econ | Civil | Auth | Ministry |
|---|---|---|---|---|
| tax cut, deregulate, privatize, free market, business, profit | +0.7 | +0.2 | -0.3 | Commerce |
| welfare, subsidy, nationalize, union, minimum wage, redistribution | -0.7 | +0.2 | +0.1 | Social Equality |
| police, ban, jail, surveillance, military, border, crackdown, curfew | 0.0 | -0.8 | +0.8 | Defence |
| freedom, rights, legalize, liberty, protest, press, privacy | +0.1 | +0.8 | -0.7 | Law & Order |
| school, university, teacher, science, research, student | -0.1 | +0.4 | -0.1 | Education |
| environment, climate, forest, pollution, renewable, carbon | -0.3 | +0.3 | 0.0 | Environment |
| hospital, doctor, medicine, vaccine, clinic, health | -0.4 | +0.3 | 0.0 | Healthcare |
| church, faith, religion, moral, prayer, clergy, tradition | 0.0 | -0.5 | +0.6 | Spirituality |
| train, rail, bus, highway, transit | -0.2 | +0.2 | 0.0 | Public Transport |
| foreign aid, refugee, treaty, diplomat, humanitarian | -0.2 | +0.5 | -0.2 | International Aid |

That option compass is scored as follows:

```
Match score = (government match % × 0.55)
            + (legislature Aye % × 0.35)
            + (budget bonus: 0.25 × each matching ministry's budget share)
            clamped between 5% and 99%
```

The option with the highest score is shown as the **Cabinet Recommendation**, and the **Vote with Cabinet Recommendation** button picks it. For WA resolutions, a score of **52% or higher** is **FOR**, below that is **AGAINST**.

Practical notes:

* If an option matches **no keywords**, it is treated as neutral `(0, 0, 0)`.
* The advisor reads **text**, so it can misjudge sarcasm or odd phrasing. Treat it as advice, not an order.
* Putting more budget into a ministry (Fiscal Sim) makes options related to it score higher.

---

## What the compass does *not* do

Knowing the limits stops you hunting for effects that aren't there.

* **Standard (built-in) laws don't move your government compass.** Only *custom bills you draft and pass* nudge it. You can still hand-edit the Gov Econ / Civil / Auth boxes at any time.
* **Foreign Policy Doctrines** have their own compass values internally, but they are not used in votes. The doctrine's effect is a **trade-growth bonus** only.
* **Treaty compatibility** is not calculated from the compass.
* **Election swing comes from Approval**, not from ideology. The compass only decides *who joins the coalition* afterward.
* **The compass chart only draws Econ (left-right) and Auth (up-down).** The Civil axis still counts in every calculation, it just isn't visible on the chart. Hover a dot to see its numbers.
* **Seat counts do not change a party's compass.** Seats decide how loud a party is in votes, not where it stands.

---

## How-to recipes

### Make a realistic multi-party parliament

1. In **Gov Style**, choose *Parliamentary Democracy*.
2. Keep each party at a **distinct** spot: aim for at least ~0.5 difference on one or two axes between neighbours.
3. Tick **Ruling** for the parties you want in coalition (they should have a combined majority of seats).
4. Save, then check **Legislature**: bills from one end should get at least one Nay from the far side.

### Create a real opposition (so votes can fail)

The default parliament is friendly. To get drama, pull the sides apart. **Example (Polarized parliament, 50% threshold):**

| Party | Seats | Econ | Civil | Auth | Ruling |
|---|---|---|---|---|---|
| Workers Front | 40 | -0.9 | 0.3 | 0.2 | Yes |
| National Front | 45 | 0.8 | -0.8 | 0.8 | No |
| Centrists | 15 | 0.0 | 0.2 | 0.0 | No |

| Bill | Workers | National | Centrists | Aye % |
|---|---|---|---|---|
| Labor rights (-0.8, 0.5, -0.1) | 90 Y | 37 **N** | 80 Y | 55% |
| Civil liberties (0.1, 0.9, -0.8) | 57 Y | 33 **N** | 73 Y | 55% |
| Public order (0, -0.8, 0.9) | 55 Y | 85 Y | 68 Y | 100% |

Now the Centrists are the kingmakers: a bill passes or fails by whether it keeps them on board.

### Make the extremes actually fail

Two parties at opposite corners (`-1,-1,1` vs `+1,+1,-1`) with 50 seats each will tie at 50% on almost every bill. A tie is **not** a pass (the test is *above* 50%, unless Decree Mode), so **nothing** passes. To fix it, add a third swing party or lower the **Lower House Passage %** only if you want a government that can't be blocked.

### Model a dictatorship or junta

* Pick *Military Junta* or *Absolute Monarchy*.
* Tick **Executive Decree Mode** (passage is "at or above" the threshold, and the default junta threshold is 40%).
* Keep ruling parties near `Auth +0.9` and `Civil -0.8`. Liberal bills such as *Civil Liberties Charter* `(0.1, 0.9, -0.8)` become hard to pass, and *Radical free market* `(1, 0.5, -1)` fails outright (15% Aye).

### Shift your government's stance over time

1. Open **Legislature → Draft Custom Bill or Decree**.
2. Enter the direction you want to move, e.g. `Economy -0.6, Civil 0.4, Authority 0.0`.
3. Submit it. If it passes both houses, your compass moves 10% toward those numbers.
4. Repeat. After several laws the white diamond on the chart will have clearly moved.

### Keep a minister happy

Put a minister in a party whose numbers are close to the laws you plan to pass (match 65%+ gives loyalty each time a law is enacted). Then use **Back**, **+2% Budget**, **Cabinet Retreat** or **National Address** as needed (each has a cooldown).

### Use the compass to choose a good Issue answer

1. Set your government and party numbers first (the advisor uses them).
2. Open any NationStates Issue. Each option shows a **Match** badge and the best option appears in the banner.
3. For an option you disagree with, check which ministry it targets: raising that ministry's budget in **Fiscal Sim** raises its score.

### Share your setup

**Gov Style → Export JSON**, send the file, and your friend uses **Import JSON**. All three compass values for the government, upper house and every party travel with it.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Every bill passes 100% | Your parties are all close together, and ruling parties only need a 42% match | Spread the parties out; make opposition parties more extreme |
| Every bill fails | Two equal blocs tie at 50%, or the threshold is too high | Add a swing party, or lower **Lower House Passage %** |
| Upper house never blocks anything | Chamber Power is *Advisory Only*, or the upper house is *Elected Senate* and follows the lower house | Switch to *Appointed / Peers* with a distinct compass, or *Co-Equal Veto* |
| Upper house compass seems ignored | The numbers only matter in *Appointed / Peers* mode | Change Selection Mode |
| I typed `1.5` but it shows `1` | Values are clamped to the range | Use numbers from -1 to 1 |
| My numbers disappeared | The Gov Style tab wasn't saved | Press the save button before changing tabs |
| Diamond doesn't move after laws | Only *custom* bills that pass **both** houses move the compass | Draft a custom bill, or edit the Gov boxes by hand |
| The Issue advisor picked a strange option | It reads keywords in the text and may misjudge tone | Treat it as a suggestion |
| A party I expected is not in the coalition | Coalition partners need a 45%+ match with the leader | Move the party's numbers nearer the leader, or tick **Ruling** manually |
| A bill I expected to pass was "struck down" | Judicial Review is active, the Civil Liberties Charter is law, and the bill has Civil below -0.5 | Set Judicial Review to *Disabled*, or raise the bill's Civil number |

---

## Tab-by-tab map

| Tab / page | What the compass does there |
|---|---|
| **State & Cabinet** | Shows the compass chart (parties + government diamond) and the chamber layout. |
| **Legislature** | Party and upper-house votes, procedural bills, custom bills, confidence votes, judicial review. |
| **Fiscal Sim** | Budget shares feed the Issue-advisor bonus; Approval (not the compass) drives election swing. |
| **Diplomacy & WA** | WA FOR/AGAINST recommendations use the keyword table and your government compass. |
| **Gov Style** | Where you set the government, party and upper-house numbers. |
| **Gazette** | Records the outcomes (laws passed, struck down, elections, confidence votes). |
| **NationStates Issue pages** | **Match** badges and the **Cabinet Recommendation** bar. |
| **NationStates WA pages** | Inline FOR/AGAINST banner. |

---

## Glossary

* **Axis** — one of the three scales: Econ, Civil, Auth.
* **Compass** — a set of three numbers `(Econ, Civil, Auth)`.
* **Match %** — how similar two compasses are (100% = identical).
* **Ruling / Opposition** — whether a party is in the governing coalition. Ruling parties get a +10 bonus in votes, opposition gets -5.
* **Working Together** — an alliance flag that lets two parties sponsor joint bills.
* **Government compass (diamond)** — your government's own position, used for confidence votes, the Elected Senate and Issue scoring.
* **Option compass** — the compass the extension derives from an Issue option's text.
* **Passage %** — the share of Aye seats a bill needs in the lower house.
* **Decree Mode** — the passage test becomes "at or above" the threshold.
* **Clamp** — forcing a number into the `-1..+1` range.
