# Political Compass Guide (-1.0 to +1.0)

A how-to for the **NationStates Government Builder & Simulator**.

Almost everything interesting in the extension runs on three numbers: **Econ**, **Civil** and **Auth**. Parties have them, your government has them, bills have them, and even NationStates Issue options get them. This guide explains what the numbers mean, where to type them, and what the extension does with them.

---

## 1. Quick start (2 minutes)

1. Open the extension drawer on any NationStates page and go to the **Gov Style** tab.
2. Pick a template (for example *Parliamentary Democracy*) and click apply. You now have a government compass and a set of parties with sensible numbers.
3. Scroll to **Parties**. Each party has three boxes: **Econ**, **Civil**, **Auth**. Type any value from **-1.0 to +1.0** (steps of 0.1).
4. Go to the **Legislature** tab. Every bill shows which parties vote **AYE** or **NAY**. Change a party's numbers, come back, and the votes change.

That's the whole loop: **set numbers, watch the votes, elections and advice react.**

---

## 2. The three axes

Every axis runs from **-1.0 to +1.0**. `0.0` means centrist or mixed. The numbers do not have to add up to anything; each axis is independent.

| Axis | Field name in the UI | **-1.0** means | **+1.0** means |
|---|---|---|---|
| **Econ** (economy) | `Econ` / `Gov Econ` | State-planned, socialist, heavy redistribution | Free market, fiscal conservatism, deregulation |
| **Civil** (social and civil liberties) | `Civil` / `Gov Civil` | Traditional, restrictive, enforced morality | Individual liberty, permissive, secular reform |
| **Auth** (state authority) | `Auth` / `Gov Auth` | Libertarian, decentralized, minimal state | Authoritarian, centralized state and policing power |

> **Watch the direction of Civil.** Unlike the other two, **+1.0 is the "free" end**. A strict, traditional, law-and-order party has a **negative** Civil and a **positive** Auth.

### How strong is a number?

| Size | Meaning | Example |
|---|---|---|
| `0.0` | No opinion, centrist | A pragmatic technocrat on economics |
| `±0.1` to `±0.3` | Mild lean | Moderate center-left or center-right |
| `±0.4` to `±0.6` | Clear position | A normal mainstream party |
| `±0.7` to `±1.0` | Strong or extreme | Hard-left, hard-right, theocratic, libertarian |

---

## 3. Where to enter the numbers

| Where | What it sets | Tab |
|---|---|---|
| **Gov Econ / Gov Civil / Gov Auth** | The **government's own compass** (the "diamond" on the chart) | **Gov Style** |
| **Econ / Civil / Auth** on each party row | A **party's** position | **Gov Style** → Parties |
| **Upper Econ / Upper Civil / Upper Auth** | The **Upper House's** position (only shown when the Upper House is enabled) | **Gov Style** → Upper House |
| **Economy / Civil / Authority (-1..+1)** | A **bill's** position when you draft your own | **Legislature** → Draft Custom Bill or Decree |

Party rows also have these controls, and they matter alongside the numbers:

- **Seats**: up to 10,000. More seats means more voting weight and a bigger dot on the chart.
- **Ruling**: the party is in the governing coalition (gets a voting bonus, see section 6).
- **Working Together**: a non-ruling party that cooperates with the government.
- **Color**: used on the chart and the seating layouts.

Use the save button at the bottom of **Gov Style** after editing so the changes stick.

---

## 4. Reference points: what do real ideologies look like?

Use these as starting values, then adjust. These are the numbers the built-in default parties use.

| Party type | Econ | Civil | Auth | Example from the defaults |
|---|---:|---:|---:|---|
| Social democrat | -0.5 | 0.6 | -0.3 | Social Democratic Party |
| Liberal / libertarian-leaning | 0.4 to 0.7 | 0.5 to 0.8 | -0.6 | Liberal Reform Bloc, Liberty Independents |
| Social conservative | 0.6 | -0.1 | 0.3 | Conservative Union |
| Green | -0.3 | 0.7 | -0.5 | Green Alliance |
| Orthodox religious | -0.1 | -0.8 | 0.9 | Orthodox Clerics |
| Military / security state | 0.0 | -0.8 to -0.9 | 0.9 | Armed Forces Command |
| Hard-left / industrial syndicalist | -0.8 | 0.0 | 0.4 | Industrial Syndicates |
| Democratic socialist | -0.6 | 0.6 | -0.2 | Democratic Socialists |
| Merchant / business guild | 0.8 | 0.2 | 0.0 | Merchant Guilds |
| Technocrat | -0.1 to 0.5 | 0.2 to 0.3 | 0.2 to 0.5 | Cybernetic Planners, Applied Economists |

### Government templates (default government compass)

Choosing a template on **Gov Style** also sets the government compass, decree mode, passage threshold and term length.

| Template | Econ | Civil | Auth | Decree mode | Passage % | Term (quarters) |
|---|---:|---:|---:|:---:|---:|---:|
| Parliamentary Democracy | 0.1 | 0.6 | -0.4 | no | 50 | 8 |
| Presidential Republic | 0.3 | 0.3 | 0.1 | no | 50 | 8 |
| Constitutional Monarchy | 0.2 | 0.4 | 0.1 | no | 50 | 8 |
| Absolute Monarchy | 0.2 | -0.5 | 0.9 | **yes** | 35 | none |
| Technocratic Directorate | 0.1 | 0.1 | 0.4 | no | 55 | 12 |
| Socialist Workers' Council | -0.8 | 0.1 | 0.3 | no | 50 | 8 |
| Military Junta | 0.1 | -0.7 | 0.9 | **yes** | 40 | none |
| Theocratic Conclave | -0.1 | -0.6 | 0.8 | **yes** | 50 | none |

---

## 5. How the extension measures "agreement"

Everything is built on one calculation, the **alignment score**: how close two compass positions are, as a percentage.

```
distance  = ( |econ1 - econ2| + |civil1 - civil2| + |auth1 - auth2| ) / 6
alignment = round( (1 - distance) * 100 )
```

- `100%` means identical positions.
- `0%` means opposite corners on every axis (the maximum distance is 2 + 2 + 2 = 6).
- All three axes count equally.

**Worked example.** The Social Democratic Party `(-0.5, 0.6, -0.3)` against a corporate tax cut bill `(0.8, 0.2, -0.3)`:

```
|(-0.5) - 0.8| = 1.3     |0.6 - 0.2| = 0.4     |(-0.3) - (-0.3)| = 0
distance  = (1.3 + 0.4 + 0) / 6 = 0.283
alignment = (1 - 0.283) * 100 = 72%
```

---

## 6. What the numbers do, tab by tab

### Legislature: how a party decides to vote

For every bill, each party gets an alignment score with the bill, then a small bonus or penalty depending on whether it is in power:

| Party status | Adjustment | Votes AYE when alignment is at least |
|---|---|---:|
| **Ruling** | +10 | **42%** |
| **Not ruling** (opposition) | -5 | **57%** |

Seats of all AYE parties are added up. The bill passes the lower house if the AYE share is **above** the **Lower House Passage %** (or **at or above** it when **Executive Decree Mode** is on).

In plain terms: **a ruling party tolerates a bill that is up to about 3.5 "distance points" away from it; an opposition party only about 2.6.** Governing parties are forgiving, opposition parties are picky.

Bills that appear in the Legislature come from several places:

| Bill type | Which compass it uses |
|---|---|
| **Standard Constitutional Bills** | A fixed compass built into each bill (healthcare, tax cut, public order and so on) |
| **Party / coalition / pact bills** | The **average** of the sponsoring parties, plus a random wobble of up to ±0.12 per axis |
| **Co-sponsored bills** | Only offered when two parties are at least **70% aligned** with each other |
| **Your Custom Bill** | Exactly what you type into the three boxes |

The bill's compass also sets its side effects. For generated party bills, a more liberty-minded Civil value raises Approval, a more authoritarian Auth value raises Stability, and a higher Econ value raises GDP growth and lowers Approval slightly.

### Upper House

Only used when the Upper House is enabled.

- **Appointed / Peers**: `upper % = 72% x (alignment of the Upper House's own compass with the bill) + 28% x (ruling coalition's seat share)`.
- **Elected Regional Senate**: `upper % = 65% x (lower house AYE %) + 35% x (alignment of the government compass with the bill)`.
- The bill clears the Upper House at **50% or more**. **Advisory Only** chambers always pass but can still be shown as disagreeing.
- **Co-Equal Veto** and **Suspensive Delay** use the override percentages you set.

### Elections and coalitions

- **Seat swing is driven by Approval, not by the compass.** If Approval is above 55, ruling parties gain seats; below 55, they lose them. A little random noise is added.
- **The compass decides who joins the coalition.** After seats are counted, the largest party leads. Other parties join its coalition, largest first, **if their alignment with the leader is at least 45%**, until the coalition holds a majority.
- So: put parties **close together** on the compass and they form coalitions; put them far apart and the leader may be stuck in a minority.
- Confidence Votes are tested by having the parties vote on the **government's own compass**.

### Cabinet: minister loyalty

Each quarter and each time a bill is passed, ministers react if they belong to a party:

| Situation | Loyalty change |
|---|---:|
| Ministry budget below 4.5% | -3 |
| Ministry budget 8% or more | +2 |
| Their party's alignment with the bill is **below 38%** | -3 |
| Their party's alignment with the bill is **65% or higher** | +4 |

Set a minister's **Party** field to the exact name of one of your parties (case does not matter) to link them.

### Issue Advisor and World Assembly recommendations

When you view a NationStates Issue or a WA resolution, the extension reads the option text, finds keywords, and turns them into a compass, which is then scored against your government.

| Keywords in the option | Econ | Civil | Auth | Ministry |
|---|---:|---:|---:|---|
| tax cut, deregulate, privatize, free market, business, corporation, entrepreneur, profit, capitalism | 0.7 | 0.2 | -0.3 | Commerce |
| welfare, subsidy, public, nationalize, union, worker, minimum wage, redistribution, free healthcare, social | -0.7 | 0.2 | 0.1 | Social Equality |
| police, ban, jail, arrest, surveillance, military, army, border, strict, crackdown, censorship, curfew | 0.0 | -0.8 | 0.8 | Defence |
| freedom, rights, legalize, liberty, protest, press, privacy, decriminalize, speech, consent | 0.1 | 0.8 | -0.7 | Law & Order |
| school, university, teacher, science, research, technology, student, education | -0.1 | 0.4 | -0.1 | Education |
| environment, climate, forest, pollution, renewable, solar, wildlife, carbon, green | -0.3 | 0.3 | 0.0 | Environment |
| hospital, doctor, medicine, vaccine, clinic, patient, health | -0.4 | 0.3 | 0.0 | Healthcare |
| church, faith, religion, moral, prayer, clergy, sacred, tradition | 0.0 | -0.5 | 0.6 | Spirituality |
| train, rail, bus, highway, transit, commuter | -0.2 | 0.2 | 0.0 | Public Transport |
| foreign aid, refugee, treaty, united, diplomat, humanitarian | -0.2 | 0.5 | -0.2 | International Aid |

If several rules match, their values are **averaged**. If nothing matches, the option is treated as `(0, 0, 0)`.

The recommendation score is:

```
score = 55% x (government alignment) + 35% x (parliament AYE %) + 25% x (budget % of each matched ministry)
```

clamped to **5 to 99**. The **highest-scoring option** gets the "Cabinet Recommendation". For WA resolutions, a score of **52 or more** means "FOR".

> Keyword matching is simple word-spotting, so it is a hint, not a judgment. Read the option yourself too.

### Custom bills slowly change your government

When one of **your** custom bills passes both houses, the government compass drifts 10% of the way toward the bill:

```
new government value = 90% x old value + 10% x bill value
```

Pass enough bills in one direction and your government visibly moves on the chart. Standard and party-generated bills do **not** move the government compass.

### The Compass chart

On **State & Cabinet** you'll see a four-quadrant chart:

- Horizontal axis: **Econ** (left = -1, right = +1).
- Vertical axis: **Auth** (top = +1, bottom = -1).
- Each party is a dot, sized by seats. The white **diamond** is the government.
- **Civil is not drawn.** The chart is 2-D, but Civil is still used in every calculation above. You'll only see it in the numbers and hover text.

---

## 7. Recipes

### Make a realistic, lively parliament

The default parties are all fairly close together, so almost everything passes. In testing, the default Parliamentary Democracy passed 5 of 6 test bills with 100% AYE. To create genuine conflict:

1. Spread parties apart by **at least 0.8 on one or two axes**.
2. Give the opposition a strong identity (for example `Econ +0.8, Civil -0.8, Auth +0.8`).
3. Keep one **centrist** party (`0, 0.2, 0`) as a kingmaker.

With a polarized chamber like *Workers Front* `(-0.9, 0.3, 0.2)` 40 seats, *National Front* `(0.8, -0.8, 0.8)` 45 seats and *Centrists* `(0, 0.2, 0)` 15 seats, a labor-rights bill `(-0.8, 0.5, -0.1)` passes only **55%** because the National Front votes NAY.

### Create a government that can't pass anything

Make two blocs equal in size and polar opposite on all three axes. Two 50-seat parties at opposite corners `(-1, -1, 1)` and `(1, 1, -1)` produce a deadlock: no bill reaches a majority. Great for drama, useless for governing.

### Model a dictatorship

1. Choose **Military Junta**, **Absolute Monarchy** or **Theocratic Conclave**.
2. Keep **Executive Decree Mode** on and the passage threshold low (35 to 40%).
3. Keep ruling parties near `Civil -0.8, Auth +0.9`.

The ruling parties tolerate almost anything near their position, and the threshold is "at or above", so most bills squeak through. Liberty bills `(0.1, 0.9, -0.8)` still pass narrowly through a civilian faction, while an extreme free-market bill `(1, 0.5, -1)` fails.

### Make a coalition government

1. Tick **Ruling** on two or three parties whose numbers are within about 0.4 of each other on each axis.
2. After the next election, parties more than ~45% apart from the leader will be shut out of the coalition.
3. Tick **Working Together** on a smaller, friendly party to generate **pact bills** with them.

### Roleplay a government drifting toward authoritarianism

1. Keep the government compass moderate (for example `0.1, 0.4, 0.1`).
2. Draft custom bills like `Public Order Emergency Act` with `Econ 0`, `Civil -0.8`, `Auth +0.9`.
3. Each one that passes moves the government compass 10% toward that bill. Watch the diamond slide up the chart.

### Choose a party's numbers quickly

Ask yourself three questions:

1. *Should the state run the economy, or stay out of it?* (Econ -1 ... +1)
2. *Should people be free to live as they like, or should tradition and morality be enforced?* (Civil +1 ... -1)
3. *Should the state be small and decentralized, or strong and centralized?* (Auth -1 ... +1)

---

## 8. What the compass does NOT do

- It does **not** change the real NationStates data. It only drives the extension's simulation.
- Treaty "match %" is a random number plus a same-region bonus, not a compass comparison.
- Standard and party-generated bills do **not** shift the government compass (only your custom bills do).
- Election results are driven by **Approval**, not by compass drift.
- Stay inside -1.0 to +1.0. The government and Upper House fields are clamped when you save, and imported files are range-checked. Keep party values in range yourself.

---

## 9. Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Every bill passes 100% | Parties are too close together | Spread them out (section 7) |
| Every bill fails | Passage % is too high, or the ruling parties hold too few seats | Lower **Lower House Passage %** or add seats to ruling parties |
| A party never votes AYE | It is in opposition (needs 57%+ alignment) | Move it closer to the bill, or tick **Ruling** |
| The chart shows two parties on top of each other | Same Econ and Auth, different Civil | Civil isn't drawn; change Econ or Auth to separate them |
| Minister loyalty keeps falling | Budget under 4.5%, or their party keeps losing on bills | Raise the ministry budget, or use **Back**, **Reassure** or a **Cabinet Retreat** |
| Issue Advisor gives an odd answer | Keyword rules matched the wrong words | Treat it as a suggestion; read the options yourself |
| I typed 1.5 and it changed | Government and Upper House values are clamped to -1.0 to +1.0 | Use a value inside that range |
| Imported nation has odd numbers | Import sanitizer clamped bad values | Re-check the JSON file |

---

## 10. Glossary

- **Alignment**: closeness between two compass positions, 0% to 100%.
- **Compass**: the set of three numbers `(Econ, Civil, Auth)`.
- **Ruling**: a party in the governing coalition.
- **Working Together**: a non-ruling party in a cooperation pact with the government.
- **Decree Mode**: the government rules by order; the passage check becomes "at or above" instead of "above".
- **Passage %**: the share of lower-house seats that must vote AYE.
- **Government compass (diamond)**: the position of the government as a whole.
- **Upper House compass**: the Upper House's own position, used for its vote.
- **Custom bill**: a bill you draft yourself with your own three numbers.
