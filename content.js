(() => {
  "use strict";

  const API_URL = "https://www.nationstates.net/cgi-bin/api.cgi";
  const API_VERSION = "13";
  const SCRIPT_ID = "NS_Gov_Builder_Extension_v3";
  const CACHE_TTL_MS = 5 * 60 * 1000;
  const STORAGE_KEY = "ns_gov_sim_state_v1";
  const PENDING_ISSUE_KEY = "nsgov_pending_issue_v2";

  const AUTHORITY_CODES = {
    X: "Executive", W: "World Assembly", S: "Succession", A: "Appearance",
    B: "Border Control", C: "Communications", E: "Embassies", P: "Polls"
  };

  const MINISTRIES = [
    "ADMINISTRATION", "COMMERCE", "DEFENCE", "EDUCATION", "ENVIRONMENT",
    "HEALTHCARE", "INTERNATIONALAID", "LAWANDORDER", "PUBLICTRANSPORT",
    "SOCIALEQUALITY", "SPIRITUALITY"
  ];

  const MEGAPROJECTS = [
    { id: "mega_rail", title: "High-Speed National Rail Grid", ministry: "PUBLICTRANSPORT", quarters: 3, costPct: 0.008, reward: { growth: +0.6, approval: +4.0, stability: +2.0 }, desc: "Connects major cities with electrified freight and passenger rail." },
    { id: "mega_stem", title: "National University & STEM Network", ministry: "EDUCATION", quarters: 4, costPct: 0.007, reward: { growth: +0.8, approval: +3.0, stability: +2.5 }, desc: "Builds research campuses, technical institutes, and innovation labs." },
    { id: "mega_shield", title: "Sovereign Defense & Cyber Shield", ministry: "DEFENCE", quarters: 3, costPct: 0.009, reward: { growth: +0.1, approval: +2.0, stability: +7.0 }, desc: "Modernizes air/border defense and national infrastructure security." },
    { id: "mega_hospitals", title: "Universal Regional Hospital System", ministry: "HEALTHCARE", quarters: 4, costPct: 0.008, reward: { growth: +0.2, approval: +6.0, stability: +3.5 }, desc: "Constructs modern public hospitals and rural clinics nationwide." },
    { id: "mega_energy", title: "Clean Energy & Fusion Grid", ministry: "ENVIRONMENT", quarters: 4, costPct: 0.009, reward: { growth: +0.7, approval: +3.5, stability: +2.0 }, desc: "Eliminates energy bottlenecks with next-generation clean power." },
    { id: "mega_monument", title: "Grand Civic & Heritage Complex", ministry: "SPIRITUALITY", quarters: 2, costPct: 0.005, reward: { growth: +0.1, approval: +3.0, stability: +5.0 }, desc: "Unites national heritage institutions and ceremonial landmarks." }
  ];

  const DOCTRINES = {
    internationalist: { label: "Free-Trade Internationalist", econ: 0.4, civil: 0.5, authority: -0.2, tradeBonus: 0.35 },
    humanitarian: { label: "Humanitarian Multilateralist", econ: -0.2, civil: 0.7, authority: -0.3, tradeBonus: 0.15 },
    neutrality: { label: "Armed Neutrality", econ: 0.1, civil: 0.2, authority: 0.2, tradeBonus: 0.05 },
    hegemon: { label: "Regional Hegemon", econ: 0.2, civil: -0.3, authority: 0.7, tradeBonus: 0.10 },
    isolationist: { label: "Autarkic Isolationist", econ: -0.1, civil: -0.4, authority: 0.6, tradeBonus: -0.15 }
  };

  const GOV_ARCHETYPES = {
    parliamentary_democracy: {
      label: "Parliamentary Democracy",
      headOfStateTitle: "President", headOfGovTitle: "Prime Minister",
      legislatureTitle: "National Parliament", upperHouseTitle: "Senate", judiciaryTitle: "Constitutional Court",
      decreeMode: false, vetoEnabled: false, bicameralEnabled: false, thresholdPct: 50, termLength: 8,
      compass: { econ: 0.1, civil: 0.6, authority: -0.4 },
      defaultFactions: [
        { name: "Social Democratic Party", seats: 38, color: "#e04f5f", econ: -0.5, civil: 0.6, authority: -0.3, inGov: true, allied: false },
        { name: "Liberal Reform Bloc", seats: 18, color: "#f0b429", econ: 0.4, civil: 0.8, authority: -0.6, inGov: true, allied: false },
        { name: "Conservative Union", seats: 30, color: "#3b82f6", econ: 0.6, civil: -0.1, authority: 0.3, inGov: false, allied: false },
        { name: "Green Alliance", seats: 14, color: "#22c55e", econ: -0.3, civil: 0.7, authority: -0.5, inGov: false, allied: false }
      ]
    },
    presidential_republic: {
      label: "Presidential Republic",
      headOfStateTitle: "President", headOfGovTitle: "President",
      legislatureTitle: "House of Representatives", upperHouseTitle: "Federal Senate", judiciaryTitle: "Supreme Court",
      decreeMode: false, vetoEnabled: true, bicameralEnabled: true, thresholdPct: 50, termLength: 8,
      compass: { econ: 0.3, civil: 0.3, authority: 0.1 },
      defaultFactions: [
        { name: "National Civic Party", seats: 46, color: "#3b82f6", econ: 0.4, civil: 0.2, authority: 0.2, inGov: true, allied: false },
        { name: "Progressive Coalition", seats: 42, color: "#e04f5f", econ: -0.4, civil: 0.6, authority: -0.2, inGov: false, allied: false },
        { name: "Liberty Independents", seats: 12, color: "#f59e0b", econ: 0.7, civil: 0.5, authority: -0.6, inGov: true, allied: false }
      ]
    },
    constitutional_monarchy: {
      label: "Constitutional Monarchy",
      headOfStateTitle: "Monarch", headOfGovTitle: "Prime Minister",
      legislatureTitle: "House of Commons", upperHouseTitle: "House of Lords", judiciaryTitle: "High Court of Justice",
      decreeMode: false, vetoEnabled: true, bicameralEnabled: true, thresholdPct: 50, termLength: 8,
      compass: { econ: 0.2, civil: 0.4, authority: 0.1 },
      defaultFactions: [
        { name: "Crown Loyalists", seats: 34, color: "#8b5cf6", econ: 0.3, civil: 0.1, authority: 0.3, inGov: true, allied: false },
        { name: "Commonwealth Labour", seats: 36, color: "#e04f5f", econ: -0.4, civil: 0.5, authority: -0.2, inGov: false, allied: false },
        { name: "Civic Liberals", seats: 30, color: "#f0b429", econ: 0.4, civil: 0.7, authority: -0.4, inGov: true, allied: false }
      ]
    },
    absolute_monarchy: {
      label: "Absolute Monarchy",
      headOfStateTitle: "Sovereign", headOfGovTitle: "Grand Chancellor",
      legislatureTitle: "Royal Privy Council", upperHouseTitle: "Council of Peers", judiciaryTitle: "Crown Magistracy",
      decreeMode: true, vetoEnabled: true, bicameralEnabled: false, thresholdPct: 35, termLength: 0,
      compass: { econ: 0.2, civil: -0.5, authority: 0.9 },
      defaultFactions: [
        { name: "Imperial Court", seats: 55, color: "#a855f7", econ: 0.2, civil: -0.6, authority: 0.9, inGov: true, allied: false },
        { name: "Noble Houses", seats: 30, color: "#d97706", econ: 0.6, civil: -0.3, authority: 0.6, inGov: true, allied: false },
        { name: "Merchant Guilds", seats: 15, color: "#10b981", econ: 0.8, civil: 0.2, authority: 0.0, inGov: false, allied: false }
      ]
    },
    technocratic_directorate: {
      label: "Technocratic Directorate",
      headOfStateTitle: "Chief Director", headOfGovTitle: "Executive Minister",
      legislatureTitle: "Science & Policy Synod", upperHouseTitle: "Oversight Board", judiciaryTitle: "Arbitration Tribunal",
      decreeMode: false, vetoEnabled: false, bicameralEnabled: false, thresholdPct: 55, termLength: 12,
      compass: { econ: 0.1, civil: 0.1, authority: 0.4 },
      defaultFactions: [
        { name: "Cybernetic Planners", seats: 44, color: "#06b6d4", econ: -0.1, civil: 0.2, authority: 0.5, inGov: true, allied: false },
        { name: "Applied Economists", seats: 32, color: "#3b82f6", econ: 0.5, civil: 0.3, authority: 0.2, inGov: true, allied: false },
        { name: "Bio-Environmentalists", seats: 24, color: "#22c55e", econ: -0.3, civil: 0.4, authority: 0.1, inGov: false, allied: false }
      ]
    },
    socialist_council: {
      label: "Socialist Workers' Council",
      headOfStateTitle: "Council Chair", headOfGovTitle: "People's Premier",
      legislatureTitle: "Supreme Workers' Congress", upperHouseTitle: "Council of Syndicates", judiciaryTitle: "People's Tribunal",
      decreeMode: false, vetoEnabled: false, bicameralEnabled: false, thresholdPct: 50, termLength: 8,
      compass: { econ: -0.8, civil: 0.1, authority: 0.3 },
      defaultFactions: [
        { name: "Industrial Syndicates", seats: 45, color: "#ef4444", econ: -0.8, civil: 0.0, authority: 0.4, inGov: true, allied: false },
        { name: "Democratic Socialists", seats: 35, color: "#f97316", econ: -0.6, civil: 0.6, authority: -0.2, inGov: true, allied: false },
        { name: "Agrarian Communes", seats: 20, color: "#22c55e", econ: -0.7, civil: 0.2, authority: 0.1, inGov: false, allied: false }
      ]
    },
    military_junta: {
      label: "Military Junta",
      headOfStateTitle: "Supreme Commander", headOfGovTitle: "Chief of Staff",
      legislatureTitle: "Defense Command Council", upperHouseTitle: "Joint Chiefs", judiciaryTitle: "Martial Court",
      decreeMode: true, vetoEnabled: true, bicameralEnabled: false, thresholdPct: 40, termLength: 0,
      compass: { econ: 0.1, civil: -0.7, authority: 0.9 },
      defaultFactions: [
        { name: "Armed Forces Command", seats: 60, color: "#475569", econ: 0.0, civil: -0.8, authority: 0.9, inGov: true, allied: false },
        { name: "Internal Security Directorate", seats: 25, color: "#dc2626", econ: -0.2, civil: -0.9, authority: 0.9, inGov: true, allied: false },
        { name: "Civilian Technocrats", seats: 15, color: "#0ea5e9", econ: 0.5, civil: -0.1, authority: 0.3, inGov: false, allied: false }
      ]
    },
    theocratic_conclave: {
      label: "Theocratic Conclave",
      headOfStateTitle: "High Prelate", headOfGovTitle: "Grand Steward",
      legislatureTitle: "Sacred Assembly", upperHouseTitle: "Council of Elders", judiciaryTitle: "Ecclesiastical Court",
      decreeMode: true, vetoEnabled: true, bicameralEnabled: false, thresholdPct: 50, termLength: 0,
      compass: { econ: -0.1, civil: -0.6, authority: 0.8 },
      defaultFactions: [
        { name: "Orthodox Clerics", seats: 52, color: "#eab308", econ: -0.1, civil: -0.8, authority: 0.9, inGov: true, allied: false },
        { name: "Reformist Orders", seats: 28, color: "#14b8a6", econ: -0.2, civil: 0.1, authority: 0.2, inGov: true, allied: false },
        { name: "Lay Guilds", seats: 20, color: "#64748b", econ: 0.4, civil: 0.0, authority: 0.3, inGov: false, allied: false }
      ]
    }
  };

  const LEGISLATIVE_BILLS = [
    { id: "universal_healthcare", title: "Universal Healthcare Expansion Act", ministry: "HEALTHCARE", summary: "Expands public clinics, mental health funding, and caps prescription costs.", effects: { approval: +4.5, stability: +2.0, gdpGrowthDelta: -0.15, budgetShift: { HEALTHCARE: +3, COMMERCE: -1 } }, compass: { econ: -0.7, civil: 0.4, authority: 0.1 } },
    { id: "corporate_tax_cut", title: "Enterprise & Tax Modernization Act", ministry: "COMMERCE", summary: "Lowers corporate rates and streamlines industrial investment permits.", effects: { approval: -1.5, stability: -0.5, gdpGrowthDelta: +0.65, budgetShift: { COMMERCE: +3, SOCIALEQUALITY: -2 } }, compass: { econ: 0.8, civil: 0.2, authority: -0.3 } },
    { id: "green_transition", title: "Clean Grid & High-Speed Rail Act", ministry: "ENVIRONMENT", summary: "Funds renewables, electrified rail corridors, and emissions standards.", effects: { approval: +2.0, stability: +1.0, gdpGrowthDelta: +0.20, budgetShift: { ENVIRONMENT: +3, PUBLICTRANSPORT: +2 } }, compass: { econ: -0.3, civil: 0.4, authority: 0.1 } },
    { id: "education_stem", title: "National University & STEM Endowment", ministry: "EDUCATION", summary: "Invests in technical universities, scholarships, and R&D grants.", effects: { approval: +3.0, stability: +1.5, gdpGrowthDelta: +0.45, budgetShift: { EDUCATION: +4 } }, compass: { econ: -0.2, civil: 0.5, authority: -0.1 } },
    { id: "defense_modernization", title: "Strategic Defense Modernization Bill", ministry: "DEFENCE", summary: "Upgrades armed forces readiness, cyber-defense, and border deterrence.", effects: { approval: +1.0, stability: +3.0, gdpGrowthDelta: +0.10, budgetShift: { DEFENCE: +4, INTERNATIONALAID: -1 } }, compass: { econ: 0.1, civil: -0.3, authority: 0.7 } },
    { id: "civil_liberties_charter", title: "Constitutional Civil Liberties Charter", ministry: "LAWANDORDER", summary: "Protects free speech, press independence, privacy, and due process.", effects: { approval: +4.0, stability: +1.5, gdpGrowthDelta: +0.10, budgetShift: { ADMINISTRATION: -1 } }, compass: { econ: 0.1, civil: 0.9, authority: -0.8 } },
    { id: "public_order_act", title: "Internal Security & Public Order Act", ministry: "LAWANDORDER", summary: "Expands policing powers, intelligence monitoring, and emergency curfews.", effects: { approval: -2.5, stability: +4.0, gdpGrowthDelta: -0.05, budgetShift: { LAWANDORDER: +4 } }, compass: { econ: 0.0, civil: -0.8, authority: 0.9 } },
    { id: "labor_rights_act", title: "Collective Bargaining & Wage Floor Act", ministry: "SOCIALEQUALITY", summary: "Strengthens union representation, workplace safety, and minimum wages.", effects: { approval: +3.5, stability: +1.0, gdpGrowthDelta: -0.10, budgetShift: { SOCIALEQUALITY: +3 } }, compass: { econ: -0.8, civil: 0.5, authority: -0.1 } },
    { id: "austerity_balance", title: "Fiscal Balance & Debt Reduction Act", ministry: "ADMINISTRATION", summary: "Cuts discretionary ministry overhead to restore budget surplus.", effects: { approval: -3.5, stability: -1.5, gdpGrowthDelta: -0.20, budgetShift: { ADMINISTRATION: -2, SOCIALEQUALITY: -1 } }, compass: { econ: 0.7, civil: 0.0, authority: 0.1 } }
  ];

  const CRISIS_POOL = [
    { id: "energy_shock", title: "Global Energy Price Spike", desc: "Fuel and electricity costs jumped 28% this quarter, straining households and factories.", options: [
      { label: "Subsidize Energy Bills (High Deficit, +Approval)", approval: +4, stability: +2, growth: -0.2, debtDelta: 0.015 },
      { label: "Fast-Track Domestic Grid & Drilling (+Growth, -Green)", approval: -1, stability: +1, growth: +0.6, debtDelta: 0.004 },
      { label: "Let Market Prices Adjust (+Fiscal Balance, -Approval)", approval: -5, stability: -3, growth: +0.1, debtDelta: -0.005 }
    ] },
    { id: "labor_strike", title: "National Transit & Logistics Strike", desc: "Transport unions have halted major freight corridors demanding wage indexation.", options: [
      { label: "Negotiate Wage Deal (+Approval, +Spending)", approval: +3, stability: +4, growth: -0.2, debtDelta: 0.010 },
      { label: "Enforce Back-to-Work Order (+Stability, -Approval)", approval: -4, stability: +2, growth: +0.3, debtDelta: 0.0 },
      { label: "Appoint Independent Arbitrator (Balanced)", approval: +1, stability: +2, growth: 0.0, debtDelta: 0.003 }
    ] },
    { id: "tech_boom", title: "Sovereign Tech & AI Investment Wave", desc: "Venture capital and foreign labs want regulatory clarity to build major campuses.", options: [
      { label: "Offer R&D Tax Credits (+Growth, +Commerce)", approval: +1, stability: +1, growth: +0.8, debtDelta: 0.006 },
      { label: "Enact Strict Data & Labor Guardrails (+Approval, +Civil)", approval: +3, stability: +2, growth: +0.2, debtDelta: 0.0 },
      { label: "Launch Sovereign Public Tech Fund (+Debt, +Education)", approval: +2, stability: +1, growth: +0.5, debtDelta: 0.012 }
    ] }
  ];

  const OPTION_KEYWORDS = [
    { words: ["tax cut", "deregulate", "privatize", "free market", "business", "corporation", "entrepreneur", "profit", "capitalism"], econ: 0.7, civil: 0.2, authority: -0.3, ministry: "COMMERCE" },
    { words: ["welfare", "subsidy", "public", "nationalize", "union", "worker", "minimum wage", "redistribution", "free healthcare", "social"], econ: -0.7, civil: 0.2, authority: 0.1, ministry: "SOCIALEQUALITY" },
    { words: ["police", "ban", "jail", "arrest", "surveillance", "military", "army", "border", "strict", "crackdown", "censorship", "curfew"], econ: 0.0, civil: -0.8, authority: 0.8, ministry: "DEFENCE" },
    { words: ["freedom", "rights", "legalize", "liberty", "protest", "press", "privacy", "decriminalize", "speech", "consent"], econ: 0.1, civil: 0.8, authority: -0.7, ministry: "LAWANDORDER" },
    { words: ["school", "university", "teacher", "science", "research", "technology", "student", "education"], econ: -0.1, civil: 0.4, authority: -0.1, ministry: "EDUCATION" },
    { words: ["environment", "climate", "forest", "pollution", "renewable", "solar", "wildlife", "carbon", "green"], econ: -0.3, civil: 0.3, authority: 0.0, ministry: "ENVIRONMENT" },
    { words: ["hospital", "doctor", "medicine", "vaccine", "clinic", "patient", "health"], econ: -0.4, civil: 0.3, authority: 0.0, ministry: "HEALTHCARE" },
    { words: ["church", "faith", "religion", "moral", "prayer", "clergy", "sacred", "tradition"], econ: 0.0, civil: -0.5, authority: 0.6, ministry: "SPIRITUALITY" },
    { words: ["train", "rail", "bus", "highway", "transit", "commuter"], econ: -0.2, civil: 0.2, authority: 0.0, ministry: "PUBLICTRANSPORT" },
    { words: ["foreign aid", "refugee", "treaty", "united", "diplomat", "humanitarian"], econ: -0.2, civil: 0.5, authority: -0.2, ministry: "INTERNATIONALAID" }
  ];

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function normalizeNationId(name) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, "_");
  }

  function formatMoney(val, currency = "") {
    const n = Number(val) || 0, abs = Math.abs(n), sign = n < 0 ? "-" : "", cur = currency ? ` ${currency}` : "";
    if (abs >= 1e12) return `${sign}${(abs / 1e12).toFixed(2)}T${cur}`;
    if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B${cur}`;
    if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(1)}M${cur}`;
    return `${sign}${Math.round(abs).toLocaleString()}${cur}`;
  }

  function getEffectiveStats(api, gov) {
    if (!api) return null;
    const rawPop = Number(api.population) || 5, rawIncome = Number(api.income) || 30000;
    const rawPoorest = Number(api.poorest) || 5000, rawRichest = Number(api.richest) || 50000;
    const rawRatio = rawPoorest > 0 ? rawRichest / rawPoorest : 10;
    if (gov && gov.deexaggerate === false) {
      return { popM: rawPop, income: rawIncome, gdp: Number(api.gdp) || rawPop * rawIncome, poorest: rawPoorest, richest: rawRichest, gapRatio: rawRatio, scaled: false };
    }
    const popM = rawPop <= 20 ? Math.max(1, rawPop) : Math.round((20 + Math.pow(rawPop - 20, 0.42) * 3.8) * 10) / 10;
    const income = rawIncome <= 65000 ? Math.max(1200, rawIncome) : Math.round(65000 + Math.pow(rawIncome - 65000, 0.65) * 18);
    const gdp = popM * 1000000 * income;
    const gapRatio = Math.round(Math.min(28, Math.max(3, Math.pow(Math.max(1, rawRatio), 0.62))) * 10) / 10;
    const poorest = Math.round(income / (1 + gapRatio * 0.25)), richest = Math.round(poorest * gapRatio);
    return { popM, income, gdp, poorest, richest, gapRatio, scaled: true };
  }

  function storageGet() {
    return new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        chrome.storage.local.get([STORAGE_KEY], (res) => resolve(res[STORAGE_KEY] || { activeNation: "", nations: {}, diplomacyCache: {} }));
      } else {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          resolve(raw ? JSON.parse(raw) : { activeNation: "", nations: {}, diplomacyCache: {} });
        } catch { resolve({ activeNation: "", nations: {}, diplomacyCache: {} }); }
      }
    });
  }

  function storageSet(data) {
    return new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        chrome.storage.local.set({ [STORAGE_KEY]: data }, () => resolve());
      } else {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
        resolve();
      }
    });
  }

  function detectNationFromDOM() {
    if (document.body?.dataset?.nname) return document.body.dataset.nname;
    const loggedEl = document.querySelector("#loggedin");
    if (loggedEl) {
      if (loggedEl.dataset?.nname) return loggedEl.dataset.nname;
      const m = loggedEl.querySelector('a[href*="nation="]')?.getAttribute("href")?.match(/nation=([a-zA-Z0-9_-]+)/i);
      if (m) return m[1];
    }
    const links = document.querySelectorAll('#panel a[href*="nation="], #banner a[href*="nation="], #sidebar a[href*="nation="], a.nation[href*="nation="]');
    for (const a of links) {
      const m = a.getAttribute("href").match(/nation=([a-zA-Z0-9_-]+)/i);
      if (m) return m[1];
    }
    const urlMatch = window.location.href.match(/nation=([a-zA-Z0-9_-]+)/i);
    return urlMatch ? urlMatch[1] : "";
  }

  // === RATE LIMITER & ACTION COOLDOWNS START ===
  // Shared across every page load and every open NationStates tab: the state
  // lives in extension storage (under its own keys, never inside appState, so
  // saving the game cannot overwrite it) and every read-modify-write runs
  // inside a Web Lock so two tabs cannot both claim the same slot.
  const RATE_KEY = "ns_gov_sim_ratelimit_v1";
  const COOLDOWN_KEY = "ns_gov_sim_cooldowns_v1";
  const API_MIN_GAP_MS = 1000;          // <= 30 calls per 30s, well under the API's 50
  const DEFAULT_RETRY_AFTER_S = 30;     // used when a 429 arrives without Retry-After

  // How long each repeatable in-game action stays locked after use (per nation).
  // Tune freely; set a value to 0 to disable that cooldown.
  const ACTION_COOLDOWNS_MS = {
    address: 5 * 60 * 1000,        // National Address
    retreat: 10 * 60 * 1000,       // Cabinet Retreat
    back: 3 * 60 * 1000,           // Publicly back a minister (per minister)
    reassure: 5 * 60 * 1000,       // +2% budget reassurance (per minister)
    replace: 5 * 60 * 1000,        // Replace a minister (per minister)
    boostHealth: 3 * 60 * 1000,    // Boost Healthcare (+2%)
    boostEdu: 3 * 60 * 1000,       // Boost Education (+2%)
    triggerEvent: 2 * 60 * 1000,   // Manually trigger a national event
    snapElection: 10 * 60 * 1000   // Snap election / council reshuffle
  };

  class RateLimitError extends Error {
    constructor(message, retryAfterMs) {
      super(message);
      this.name = "RateLimitError";
      this.retryAfterMs = retryAfterMs;
    }
  }

  function kvGet(key, fallback) {
    return new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        chrome.storage.local.get([key], (res) => resolve(res && res[key] !== undefined ? res[key] : fallback));
      } else {
        try {
          const raw = localStorage.getItem(key);
          resolve(raw ? JSON.parse(raw) : fallback);
        } catch { resolve(fallback); }
      }
    });
  }

  function kvSet(key, value) {
    return new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        chrome.storage.local.set({ [key]: value }, () => resolve());
      } else {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
        resolve();
      }
    });
  }

  let localLockChain = Promise.resolve();
  function withLock(name, fn) {
    if (typeof navigator !== "undefined" && navigator.locks && navigator.locks.request) {
      return navigator.locks.request(name, fn);   // shared by all tabs of this origin
    }
    const run = localLockChain.then(() => fn());  // fallback: serialises within this tab only
    localLockChain = run.catch(() => {});
    return run;
  }

  function sleepMs(ms) { return new Promise((r) => setTimeout(r, ms)); }

  function formatWait(ms) {
    const s = Math.max(1, Math.ceil(ms / 1000));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60), r = s % 60;
    return r ? `${m}m ${r}s` : `${m}m`;
  }

  function freshRateState(saved) {
    return Object.assign({ blockedUntil: 0, remaining: null, resetAt: 0, lastCallAt: 0 }, saved || {});
  }

  // Called before every API request. Waits for a free slot, or throws
  // RateLimitError if NationStates told us to back off.
  function reserveApiSlot() {
    return withLock("nsgov-api-slot", async () => {
      const st = freshRateState(await kvGet(RATE_KEY, {}));
      let now = Date.now();
      if (st.blockedUntil > now) {
        const ms = st.blockedUntil - now;
        throw new RateLimitError(`NationStates asked for a pause. Try again in ${formatWait(ms)}.`, ms);
      }
      if (st.remaining !== null && st.remaining <= 1 && now < st.resetAt) {
        const ms = st.resetAt - now;
        throw new RateLimitError(`API rate limit cooling down. Try again in ${formatWait(ms)}.`, ms);
      }
      const wait = st.lastCallAt + API_MIN_GAP_MS - now;
      if (wait > 0) { await sleepMs(wait); now = Date.now(); }
      st.lastCallAt = now;
      await kvSet(RATE_KEY, st);
    });
  }

  // Called after every API response. Returns how long we must stay quiet (ms) if
  // the server answered 429, otherwise 0.
  function recordApiResponse(resp) {
    return withLock("nsgov-api-slot", async () => {
      const st = freshRateState(await kvGet(RATE_KEY, {}));
      const now = Date.now();
      const rem = resp.headers.get("RateLimit-Remaining");
      const rst = resp.headers.get("RateLimit-Reset");
      if (rem !== null && !Number.isNaN(parseInt(rem, 10))) st.remaining = parseInt(rem, 10);
      if (rst !== null && !Number.isNaN(parseFloat(rst))) st.resetAt = now + parseFloat(rst) * 1000;
      let pauseMs = 0;
      if (resp.status === 429) {
        const ra = parseFloat(resp.headers.get("Retry-After"));
        pauseMs = (Number.isFinite(ra) && ra > 0 ? ra : DEFAULT_RETRY_AFTER_S) * 1000;
        st.blockedUntil = Math.max(st.blockedUntil || 0, now + pauseMs);
      }
      await kvSet(RATE_KEY, st);
      return pauseMs;
    });
  }

  // Tries to start a cooldown-limited action. Resolves { ok: true } and starts
  // the cooldown, or { ok: false, waitMs } if it is still locked.
  // scope lets one action have separate cooldowns (e.g. per minister).
  function claimAction(nationId, actionKey, scope = "") {
    const ms = ACTION_COOLDOWNS_MS[actionKey] || 0;
    if (!ms) return Promise.resolve({ ok: true, waitMs: 0 });
    const slot = `${normalizeNationId(nationId)}|${actionKey}${scope ? "|" + scope : ""}`;
    return withLock("nsgov-cooldowns", async () => {
      const all = await kvGet(COOLDOWN_KEY, {});
      const now = Date.now();
      for (const k of Object.keys(all)) if (all[k] <= now) delete all[k];   // prune expired
      if (all[slot] > now) return { ok: false, waitMs: all[slot] - now };
      all[slot] = now + ms;
      await kvSet(COOLDOWN_KEY, all);
      return { ok: true, waitMs: 0 };
    });
  }
  // === RATE LIMITER & ACTION COOLDOWNS END ===

  // UI wrapper: resolves true if the action may proceed; otherwise shows the
  // remaining wait (status banner, or a toast on NationStates page widgets).
  async function guardAction(nationId, actionKey, label, scope = "", asToast = false) {
    const res = await claimAction(nationId, actionKey, scope);
    if (res.ok) return true;
    const msg = `${label} is on cooldown (${formatWait(res.waitMs)} left).`;
    if (asToast) showEventPopupToast({ title: "On cooldown", desc: msg });
    else { statusBanner = msg; renderPanel(); }
    return false;
  }

  async function apiFetchXml(paramsObj, rawQ = null) {
    await reserveApiSlot();
    const params = new URLSearchParams({ ...paramsObj, v: API_VERSION, script: SCRIPT_ID });
    let url = `${API_URL}?${params.toString()}`;
    if (rawQ) url += `&q=${rawQ}`;

    const resp = await fetch(url, { credentials: "omit" });
    const pauseMs = await recordApiResponse(resp);
    if (resp.status === 429) {
      throw new RateLimitError(`NationStates is rate limiting this browser. Pausing for ${formatWait(pauseMs)}.`, pauseMs);
    }
    if (!resp.ok) throw new Error(`NationStates API returned HTTP ${resp.status}.`);

    const doc = new DOMParser().parseFromString(await resp.text(), "application/xml");
    if (doc.querySelector("parsererror")) throw new Error("Could not parse NationStates XML response.");
    return doc;
  }

  async function fetchNationFromAPI(nationName, force = false, cache = null) {
    const id = normalizeNationId(nationName);
    if (!id) throw new Error("Enter a nation name first.");
    if (!force && cache && cache.schemaVer === 2 && cache.fetchedAt && Date.now() - cache.fetchedAt < CACHE_TTL_MS && cache.sectors) {
      return cache;
    }

    const shards = [
      "name", "fullname", "category", "region", "population", "gdp", "income",
      "poorest", "richest", "tax", "publicsector", "sectors", "govt", "govtdesc",
      "govtpriority", "freedom", "policies", "legislation", "deaths", "wa",
      "gavote", "scvote", "currency", "leader", "capital", "demonym"
    ].join(" ");

    const doc = await apiFetchXml({ nation: id, q: shards });
    const txt = (sel) => (doc.querySelector(sel)?.textContent || "").trim();
    const num = (sel) => parseFloat(txt(sel)) || 0;

    const govtBudget = {};
    doc.querySelector("GOVT")?.childNodes.forEach((ch) => {
      if (ch.nodeType === 1) govtBudget[ch.tagName] = parseFloat(ch.textContent) || 0;
    });
    const sectors = {};
    doc.querySelector("SECTORS")?.childNodes.forEach((ch) => {
      if (ch.nodeType === 1) sectors[ch.tagName] = parseFloat(ch.textContent) || 0;
    });

    const policies = Array.from(doc.querySelectorAll("POLICIES > POLICY")).map((pol) => ({
      name: (pol.querySelector("NAME")?.textContent || "").trim(),
      cat: (pol.querySelector("CAT")?.textContent || "").trim()
    }));
    const legislation = Array.from(doc.querySelectorAll("LEGISLATION > LAW")).map((l) => l.textContent.trim()).filter(Boolean);
    const deaths = Array.from(doc.querySelectorAll("DEATHS > CAUSE")).map((c) => ({
      type: c.getAttribute("type") || "Unknown",
      pct: parseFloat(c.textContent) || 0
    }));

    return {
      schemaVer: 2, fetchedAt: Date.now(), id,
      name: txt("NAME") || nationName, fullname: txt("FULLNAME") || nationName,
      category: txt("CATEGORY"), region: txt("REGION"), population: Math.round(num("POPULATION")),
      gdp: num("GDP"), income: num("INCOME"), poorest: num("POOREST"), richest: num("RICHEST"),
      tax: num("TAX"), publicsector: num("PUBLICSECTOR"), govtPriority: txt("GOVTPRIORITY"),
      govtDesc: txt("GOVTDESC"), currency: txt("CURRENCY") || "Credits",
      leader: txt("LEADER"), capital: txt("CAPITAL"), demonym: txt("DEMONYM"),
      wa: txt("UNSTATUS") || txt("WA") || "Non-member",
      gaVote: txt("GAVOTE"), scVote: txt("SCVOTE"),
      freedoms: { civil: txt("FREEDOM > CIVILRIGHTS"), economy: txt("FREEDOM > ECONOMY"), political: txt("FREEDOM > POLITICALFREEDOM") },
      govtBudget, sectors, policies, legislation, deaths
    };
  }
  // === END OF PART 1 ===
  function buildEventFromAnsweredIssue(issueTitle, optionText, gov, api) {
    const analysis = analyzeIssueOptionText(optionText, gov);
    const lower = `${issueTitle} ${optionText}`.toLowerCase();
    const leadParty = gov.factions.filter((f) => f.inGov).map((f) => f.name)[0] || "the Ruling Coalition";
    const oppParty = gov.factions.filter((f) => !f.inGov).map((f) => f.name)[0] || "the Opposition";
    const chamber = gov.legislatureTitle || "Legislature";
    const primaryMinistry = analysis.matchedMinistries[0] || "ADMINISTRATION";
    const cleanIssue = (issueTitle || "Recent Legislation").replace(/^Issue\s*#?\d*:?\s*/i, "").trim();
    const shortChoice = optionText.replace(/\s+/g, " ").trim().slice(0, 150);

    let theme = "general";
    if (/(tax|budget|bank|business|trade|wage|economy|market|tariff|subsid)/.test(lower)) theme = "economy";
    else if (/(army|military|police|border|war|security|surveillance|crime|jail|terror)/.test(lower)) theme = "security";
    else if (/(hospital|doctor|health|vaccine|school|university|science|environment|climate|rail)/.test(lower)) theme = "public";
    else if (/(rights|freedom|religion|church|press|speech|election|vote|court|protest)/.test(lower)) theme = "rights";

    const byTheme = {
      economy: {
        title: `Economic Fallout: ${cleanIssue}`,
        desc: `After enacting "${shortChoice}...", markets and ${primaryMinistry} officials report immediate fiscal reactions across ${api?.fullname || gov.customName}.`,
        options: [
          { label: `Stabilize Markets via ${primaryMinistry} (+0.5% Growth, -1% Approval)`, approval: -1.0, stability: +1.0, growth: +0.5, debtDelta: 0.004 },
          { label: `Protect Citizen Purchasing Power (+3.5% Approval, +Spending)`, approval: +3.5, stability: +2.0, growth: -0.2, debtDelta: 0.009 },
          { label: `Hold Fiscal Course in ${chamber} (+1.5% Stability, Low Debt)`, approval: +0.5, stability: +1.5, growth: +0.2, debtDelta: -0.003 }
        ]
      },
      security: {
        title: `Security Aftermath: ${cleanIssue}`,
        desc: `Following your ruling on "${cleanIssue}", ${leadParty} and ${oppParty} are clashing over enforcement by ${primaryMinistry}.`,
        options: [
          { label: "Expand Security Readiness (+3.5% Stability, -2% Approval)", approval: -2.0, stability: +3.5, growth: -0.1, debtDelta: 0.007 },
          { label: `Convene ${chamber} Oversight Review (+3% Approval, +1% Stability)`, approval: +3.0, stability: +1.0, growth: 0.0, debtDelta: 0.002 },
          { label: "De-escalate & Issue Cabinet Directive (+1.5% Approval)", approval: +1.5, stability: +1.0, growth: +0.1, debtDelta: 0.0 }
        ]
      },
      public: {
        title: `Ministry Implementation: ${cleanIssue}`,
        desc: `Your decision ("${shortChoice}...") created new operational demands for ${primaryMinistry} and regional administrators.`,
        options: [
          { label: `Boost ${primaryMinistry} Funding (+3% Approval, +0.3% Growth)`, approval: +3.0, stability: +1.5, growth: +0.3, debtDelta: 0.008 },
          { label: "Streamline With Private Contractors (+0.5% Growth, Low Debt)", approval: 0.0, stability: +0.5, growth: +0.5, debtDelta: 0.001 },
          { label: "Phase Rollout Over Two Quarters (+1.5% Stability)", approval: +1.0, stability: +1.5, growth: +0.1, debtDelta: -0.002 }
        ]
      },
      rights: {
        title: `Civic Response: ${cleanIssue}`,
        desc: `Demonstrations and petitions erupted after your decision on "${cleanIssue}". ${oppParty} demands a formal response in ${chamber}.`,
        options: [
          { label: "Adopt Compromise Safeguards (+3.5% Approval, +2% Stability)", approval: +3.5, stability: +2.0, growth: 0.0, debtDelta: 0.001 },
          { label: `Back ${gov.headOfStateTitle} Authority (+2.5% Stability, -2.5% Approval)`, approval: -2.5, stability: +2.5, growth: 0.0, debtDelta: 0.0 },
          { label: "Let Courts & Regional Councils Interpret (+1% Approval)", approval: +1.0, stability: +1.0, growth: +0.1, debtDelta: 0.0 }
        ]
      },
      general: {
        title: `Aftermath of Issue: ${cleanIssue}`,
        desc: `Your ruling ("${shortChoice}...") received ${analysis.compositeScore}% alignment with ${gov.customName}. ${leadParty} and ${oppParty} await your follow-up.`,
        options: [
          { label: `${gov.headOfGovTitle} Backs Full Enforcement (+2% Approval, +2% Stability)`, approval: +2.0, stability: +2.0, growth: +0.1, debtDelta: 0.002 },
          { label: `Negotiate Amendments in ${chamber} (+3% Approval)`, approval: +3.0, stability: +0.5, growth: 0.0, debtDelta: 0.001 },
          { label: "Pair With Economic Deregulation (+0.4% Growth)", approval: 0.0, stability: 0.0, growth: +0.4, debtDelta: -0.002 }
        ]
      }
    };

    const chosen = byTheme[theme] || byTheme.general;
    return {
      id: `evt_iss_${Date.now()}`,
      title: chosen.title, desc: chosen.desc,
      sourceTitle: `Issue: ${cleanIssue}`, options: chosen.options
    };
  }

  async function fetchDiplomacySnapshot(regionName, force = false) {
    appState.diplomacyCache = appState.diplomacyCache || {};
    const existing = appState.diplomacyCache;
    if (!force && existing.fetchedAt && Date.now() - existing.fetchedAt < CACHE_TTL_MS && existing.regionName === regionName) {
      return existing;
    }

    const regDoc = regionName
      ? await apiFetchXml({ region: regionName, q: "name delegate governor governortitle numnations power officers poll embassies" })
      : null;
    const gaDoc = await apiFetchXml({ wa: "3", q: "resolution numnations numdelegates" });
    const scDoc = await apiFetchXml({ wa: "2", q: "resolution numnations numdelegates" });

    const parseWA = (doc) => {
      const res = doc?.querySelector("RESOLUTION");
      if (!res || !res.querySelector("NAME")) return { active: false };
      return {
        active: true,
        name: (res.querySelector("NAME")?.textContent || "").trim(),
        category: (res.querySelector("CATEGORY")?.textContent || "").trim(),
        proposedBy: (res.querySelector("PROPOSED_BY")?.textContent || "").trim(),
        votesFor: parseInt(res.querySelector("TOTAL_VOTES_FOR")?.textContent || "0", 10),
        votesAgainst: parseInt(res.querySelector("TOTAL_VOTES_AGAINST")?.textContent || "0", 10),
        desc: (res.querySelector("DESC")?.textContent || "").trim()
      };
    };

    let regionData = null;
    if (regDoc) {
      const officers = Array.from(regDoc.querySelectorAll("OFFICERS > OFFICER")).map((off) => ({
        nation: (off.querySelector("NATION")?.textContent || "").trim(),
        office: (off.querySelector("OFFICE")?.textContent || "Officer").trim(),
        authorities: (off.querySelector("AUTHORITY")?.textContent || "").trim().split("").map((c) => AUTHORITY_CODES[c] || c)
      }));
      regionData = {
        name: (regDoc.querySelector("NAME")?.textContent || regionName).trim(),
        delegate: (regDoc.querySelector("DELEGATE")?.textContent || "None").trim(),
        governor: (regDoc.querySelector("GOVERNOR")?.textContent || "None").trim(),
        governorTitle: (regDoc.querySelector("GOVERNORTITLE")?.textContent || "Governor").trim(),
        numNations: (regDoc.querySelector("NUMNATIONS")?.textContent || "?").trim(),
        power: (regDoc.querySelector("POWER")?.textContent || "?").trim(),
        pollTitle: (regDoc.querySelector("POLL > TITLE")?.textContent || "").trim(),
        officers,
        embassiesCount: regDoc.querySelectorAll("EMBASSIES > EMBASSY").length
      };
    }

    const snap = { fetchedAt: Date.now(), regionName, region: regionData, ga: parseWA(gaDoc), sc: parseWA(scDoc) };
    appState.diplomacyCache = snap;
    await storageSet(appState);
    return snap;
  }

  function createDefaultMinisters(factions) {
    const ruling = factions.filter((f) => f.inGov);
    const pick = (i) => (ruling[i % ruling.length]?.name || factions[0]?.name || "Independent");
    return [
      { role: "Minister of Finance", ministry: "COMMERCE", holder: "Finance Minister", faction: pick(0), loyalty: 82 },
      { role: "Minister of Defense", ministry: "DEFENCE", holder: "Defense Minister", faction: pick(1), loyalty: 82 },
      { role: "Minister of Health", ministry: "HEALTHCARE", holder: "Health Minister", faction: pick(0), loyalty: 82 },
      { role: "Minister of Education", ministry: "EDUCATION", holder: "Education Minister", faction: pick(1), loyalty: 82 },
      { role: "Minister of Foreign Affairs", ministry: "INTERNATIONALAID", holder: "Foreign Minister", faction: pick(0), loyalty: 82 },
      { role: "Minister of Justice", ministry: "LAWANDORDER", holder: "Justice Minister", faction: pick(1), loyalty: 82 }
    ];
  }

  function createDefaultGovConfig(nationId, archetypeKey = "parliamentary_democracy", apiData = null) {
    const arch = GOV_ARCHETYPES[archetypeKey] || GOV_ARCHETYPES.parliamentary_democracy;
    const budget = apiData && Object.keys(apiData.govtBudget || {}).length
      ? { ...apiData.govtBudget }
      : { ADMINISTRATION: 14, DEFENCE: 12, EDUCATION: 20, ENVIRONMENT: 10, HEALTHCARE: 20, COMMERCE: 10, LAWANDORDER: 8, SOCIALEQUALITY: 6 };
    const factions = arch.defaultFactions.map((f) => ({ ...f }));
    return {
      nationId, archetypeKey, customName: arch.label,
      headOfStateTitle: arch.headOfStateTitle, headOfStateName: apiData?.leader || "Head of State",
      headOfGovTitle: arch.headOfGovTitle, headOfGovName: apiData?.leader || "Head of Government",
      legislatureTitle: arch.legislatureTitle, hemicycleStyle: "semicircle",
      motto: "", stateCreed: "",
      upperHouseTitle: arch.upperHouseTitle || "Senate", upperHouseSeats: 100,
      bicameralEnabled: Boolean(arch.bicameralEnabled),
      upperHouseMode: "appointed", upperHousePower: "coequal", upperHouseOverridePct: 67,
      upperHouseCompass: { econ: 0.2, civil: -0.2, authority: 0.3 },
      judiciaryTitle: arch.judiciaryTitle, judicialReview: "active",
      decreeMode: arch.decreeMode, vetoEnabled: arch.vetoEnabled, vetoOverridePct: 67, thresholdPct: arch.thresholdPct,
      termLength: arch.termLength ?? 8, nextElectionQuarter: arch.termLength ? 1 + arch.termLength : 0,
      noConfidencePending: false, deexaggerate: true, autoQuarterSec: 300, lastAutoQuarterAt: Date.now(),
      doctrine: "internationalist", compass: { ...arch.compass }, factions,
      ministers: createDefaultMinisters(factions),
      sim: {
        quarter: 1, approval: 60.0, stability: 74.0, stance: 1.0,
        taxRate: apiData ? apiData.tax : 25.0, gdp: apiData ? apiData.gdp : 1000000,
        growthPct: 1.4, debt: 0, lastBalance: 0, budget
      },
      activeProjects: [], completedProjects: [],
      pendingUpperOverride: null, pendingAssent: null, activeCrisis: null, lastVoteReport: null,
      generatedBills: [], enactedCustomBills: [], enactedLaws: [], treaties: [], gazette: []
    };
  }

  function ensureGovDefaults(gov) {
    if (!gov) return null;
    const arch = GOV_ARCHETYPES[gov.archetypeKey] || GOV_ARCHETYPES.parliamentary_democracy;
    if (gov.vetoEnabled === undefined) gov.vetoEnabled = arch.vetoEnabled;
    if (!gov.vetoOverridePct) gov.vetoOverridePct = 67;
    if (!gov.judicialReview) gov.judicialReview = "active";
    if (!gov.hemicycleStyle) gov.hemicycleStyle = "semicircle";
    if (gov.motto === undefined) gov.motto = "";
    if (gov.stateCreed === undefined) gov.stateCreed = "";
    if (gov.bicameralEnabled === undefined) gov.bicameralEnabled = Boolean(arch.bicameralEnabled);
    if (!gov.upperHouseTitle) gov.upperHouseTitle = arch.upperHouseTitle || "Senate";
    if (!gov.upperHouseSeats) gov.upperHouseSeats = 100;
    if (!gov.upperHouseMode) gov.upperHouseMode = "appointed";
    if (!gov.upperHousePower) gov.upperHousePower = "coequal";
    if (!gov.upperHouseOverridePct) gov.upperHouseOverridePct = 67;
    if (!gov.upperHouseCompass) gov.upperHouseCompass = { econ: 0.2, civil: -0.2, authority: 0.3 };
    if (gov.termLength === undefined) gov.termLength = arch.termLength ?? 8;
    if (gov.nextElectionQuarter === undefined) gov.nextElectionQuarter = gov.termLength ? (gov.sim?.quarter || 1) + gov.termLength : 0;
    if (gov.noConfidencePending === undefined) gov.noConfidencePending = false;
    if (gov.deexaggerate === undefined) gov.deexaggerate = true;
    if (gov.autoQuarterSec === undefined) gov.autoQuarterSec = 300;
    if (gov.lastAutoQuarterAt === undefined) gov.lastAutoQuarterAt = Date.now();
    if (!gov.doctrine) gov.doctrine = "internationalist";
    if (!Array.isArray(gov.ministers)) gov.ministers = createDefaultMinisters(gov.factions || []);
    gov.ministers.forEach((m) => { if (m.loyalty === undefined) m.loyalty = 82; });
    if (!Array.isArray(gov.activeProjects)) gov.activeProjects = [];
    if (!Array.isArray(gov.completedProjects)) gov.completedProjects = [];
    if (!Array.isArray(gov.generatedBills)) gov.generatedBills = [];
    if (!Array.isArray(gov.enactedCustomBills)) gov.enactedCustomBills = [];
    if (!Array.isArray(gov.treaties)) gov.treaties = [];
    if (!Array.isArray(gov.enactedLaws)) gov.enactedLaws = [];
    if (!Array.isArray(gov.gazette)) gov.gazette = [];
    if (!gov.sim) {
      gov.sim = {
        quarter: 1, approval: 60.0, stability: 74.0, stance: 1.0, taxRate: 25.0, gdp: 1000000, growthPct: 1.4, debt: 0, lastBalance: 0,
        budget: { ADMINISTRATION: 15, DEFENCE: 15, EDUCATION: 20, ENVIRONMENT: 10, HEALTHCARE: 20, COMMERCE: 10, LAWANDORDER: 10 }
      };
    }
    if (gov.sim.stance === undefined) gov.sim.stance = 1.0;
    if (gov.sim.stability === undefined) gov.sim.stability = 74.0;
    if (gov.sim.debt === undefined) gov.sim.debt = 0;
    if (gov.sim.lastBalance === undefined) gov.sim.lastBalance = 0;
    return gov;
  }

  function scoreCompassAlignment(govCompass, targetCompass) {
    const dist = (Math.abs((govCompass.econ || 0) - (targetCompass.econ || 0)) +
      Math.abs((govCompass.civil || 0) - (targetCompass.civil || 0)) +
      Math.abs((govCompass.authority || 0) - (targetCompass.authority || 0))) / 6;
    return Math.round((1 - dist) * 100);
  }

  function simulateVoteOnTarget(gov, targetCompass, overrideThreshold = null) {
    let yesSeats = 0, noSeats = 0;
    const breakdown = [];
    const totalSeats = gov.factions.reduce((acc, f) => acc + (Number(f.seats) || 0), 0) || 100;
    for (const f of gov.factions) {
      const align = scoreCompassAlignment(f, targetCompass);
      const supports = (align + (f.inGov ? 10 : -5)) >= 52;
      if (supports) yesSeats += Number(f.seats) || 0;
      else noSeats += Number(f.seats) || 0;
      breakdown.push({ name: f.name, seats: f.seats, color: f.color, supports, align });
    }
    const yesPct = Math.round((yesSeats / totalSeats) * 100);
    const threshold = overrideThreshold !== null ? overrideThreshold : gov.thresholdPct;
    return { yesSeats, noSeats, totalSeats, yesPct, passed: gov.decreeMode ? yesPct >= threshold : yesPct > threshold, breakdown };
  }

  function simulateUpperHouseVote(gov, targetCompass, lowerYesPct) {
    if (!gov.bicameralEnabled) return { enabled: false, passed: true, yesPct: lowerYesPct };
    const coalSeats = gov.factions.filter((f) => f.inGov).reduce((s, f) => s + Number(f.seats || 0), 0);
    const totalSeats = gov.factions.reduce((s, f) => s + Number(f.seats || 0), 0) || 100;
    const coalPct = Math.round((coalSeats / totalSeats) * 100);
    const upperSeats = Number(gov.upperHouseSeats) || 100;

    let upperPct;
    if (gov.upperHouseMode === "regional_senate") {
      const govAlign = scoreCompassAlignment(gov.compass, targetCompass);
      upperPct = Math.round(lowerYesPct * 0.65 + govAlign * 0.35);
    } else {
      const upperAlign = scoreCompassAlignment(gov.upperHouseCompass || { econ: 0.2, civil: -0.2, authority: 0.3 }, targetCompass);
      upperPct = Math.round(upperAlign * 0.72 + coalPct * 0.28);
    }
    const power = gov.upperHousePower || "coequal";
    return { enabled: true, power, upperSeats, yesSeats: Math.round((upperPct / 100) * upperSeats), yesPct: upperPct, passed: power === "advisory" ? true : upperPct >= 50 };
  }

  function evaluateWAResolution(res, gov) {
    if (!res || !res.active) return { stance: "NONE", score: 50 };
    const analysis = analyzeIssueOptionText(`${res.category} ${res.name} ${res.desc}`.toLowerCase(), gov);
    return { stance: analysis.compositeScore >= 52 ? "FOR" : "AGAINST", score: analysis.compositeScore, vote: analysis.vote };
  }

  function analyzeIssueOptionText(text, gov) {
    const lower = text.toLowerCase();
    let econ = 0, civil = 0, authority = 0, hits = 0;
    const matchedMinistries = [];
    for (const rule of OPTION_KEYWORDS) {
      if (rule.words.some((w) => lower.includes(w))) {
        econ += rule.econ; civil += rule.civil; authority += rule.authority; hits += 1;
        if (!matchedMinistries.includes(rule.ministry)) matchedMinistries.push(rule.ministry);
      }
    }
    const optCompass = hits > 0 ? { econ: econ / hits, civil: civil / hits, authority: authority / hits } : { econ: 0, civil: 0, authority: 0 };
    const vote = simulateVoteOnTarget(gov, optCompass);
    const govAlign = scoreCompassAlignment(gov.compass, optCompass);
    const ministryBonus = matchedMinistries.reduce((sum, m) => sum + ((gov.sim.budget[m] || 0) * 0.25), 0);
    return { compositeScore: Math.min(99, Math.max(5, Math.round(govAlign * 0.55 + vote.yesPct * 0.35 + ministryBonus))), govAlign, vote, matchedMinistries };
  }

  function buildHemicycleSVG(gov) {
    const ordered = [
      ...gov.factions.filter((f) => f.inGov),
      ...gov.factions.filter((f) => !f.inGov && f.allied),
      ...gov.factions.filter((f) => !f.inGov && !f.allied)
    ];
    const totalSeats = ordered.reduce((s, f) => s + Math.max(0, Number(f.seats) || 0), 0) || 1;
    const coalSeats = gov.factions.filter((f) => f.inGov).reduce((s, f) => s + (Number(f.seats) || 0), 0);
    const coalPct = Math.round((coalSeats / totalSeats) * 100);
    const style = gov.hemicycleStyle || "semicircle";
    const visualDots = 72;

    const makeDots = (list, count) => {
      const t = list.reduce((s, f) => s + Math.max(0, Number(f.seats) || 0), 0) || 1;
      const out = [];
      let assigned = 0;
      list.forEach((f, idx) => {
        const cnt = idx === list.length - 1 ? Math.max(0, count - assigned) : Math.round(((Number(f.seats) || 0) / t) * count);
        assigned += cnt;
        for (let i = 0; i < cnt; i++) out.push({ color: f.color || "#3b82f6", name: f.name });
      });
      return out.slice(0, count);
    };

    const colors = makeDots(ordered, visualDots);
    let inner = "";

    if (style === "westminster") {
      const govFactions = gov.factions.filter((f) => f.inGov);
      const oppFactions = gov.factions.filter((f) => !f.inGov);
      const govCount = Math.max(0, Math.min(visualDots, Math.round((coalSeats / totalSeats) * visualDots)));
      const oppCount = visualDots - govCount;
      const gDots = govCount ? makeDots(govFactions.length ? govFactions : ordered, govCount) : [];
      const oDots = oppCount ? makeDots(oppFactions.length ? oppFactions : ordered, oppCount) : [];

      inner += `<rect x="10" y="47" width="12" height="22" rx="3" fill="#475569" stroke="#94a3b8" stroke-width="1"><title>Speaker's Chair</title></rect>`;
      inner += `<rect x="34" y="54" width="176" height="8" rx="2" fill="#334155"><title>Central Aisle</title></rect>`;
      inner += `<text x="122" y="60.5" text-anchor="middle" fill="#cbd5e1" font-size="6.5" font-weight="700">GOV vs OPP (${totalSeats} seats • ${coalPct}%)</text>`;

      const plotBench = (arr, startY, dir) => {
        const cols = Math.max(12, Math.ceil(arr.length / 3));
        const stepX = Math.min(13, 186 / cols);
        arr.forEach((d, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const x = (36 + col * stepX).toFixed(1);
          const y = (startY + dir * row * 11).toFixed(1);
          inner += `<circle cx="${x}" cy="${y}" r="3.8" fill="${escapeHtml(d.color)}"><title>${escapeHtml(d.name)}</title></circle>`;
        });
      };
      plotBench(gDots, 40, -1);
      plotBench(oDots, 76, 1);
    } else if (style === "horseshoe") {
      const pts = [];
      for (let r = 0; r < 9; r++) for (let c = 0; c < 2; c++) pts.push([26 + c * 11, 12 + r * 8]);
      for (let i = 0; i < 20; i++) { const a = Math.PI - (i / 19) * Math.PI; pts.push([120 + 88 * Math.cos(a), 80 + 30 * Math.sin(a)]); }
      for (let i = 0; i < 16; i++) { const a = Math.PI - (i / 15) * Math.PI; pts.push([120 + 70 * Math.cos(a), 76 + 20 * Math.sin(a)]); }
      for (let r = 8; r >= 0; r--) for (let c = 0; c < 2; c++) pts.push([203 + c * 11, 12 + r * 8]);

      pts.forEach(([x, y], i) => {
        const d = colors[i] || colors[colors.length - 1];
        if (d) inner += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${escapeHtml(d.color)}"><title>${escapeHtml(d.name)}</title></circle>`;
      });
      inner += `<text x="120" y="54" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">${totalSeats}</text>`;
      inner += `<text x="120" y="68" text-anchor="middle" fill="#94a3b8" font-size="9">Coalition: ${coalPct}%</text>`;
    } else if (style === "grid") {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 12; c++) {
          const d = colors[r * 12 + c];
          if (d) inner += `<rect x="${30 + c * 15}" y="${10 + r * 14}" width="11" height="10" rx="2" fill="${escapeHtml(d.color)}"><title>${escapeHtml(d.name)}</title></rect>`;
        }
      }
      inner += `<text x="120" y="112" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-weight="700">${totalSeats} Seats &bull; Coalition: ${coalPct}%</text>`;
    } else {
      const rows = [[18, 48], [24, 68], [30, 88]];
      const cx = 120, cy = 104;
      let idx = 0;
      for (const [count, radius] of rows) {
        for (let i = 0; i < count && idx < colors.length; i++) {
          const angle = Math.PI - (i / Math.max(1, count - 1)) * Math.PI;
          const x = (cx + radius * Math.cos(angle)).toFixed(1);
          const y = (cy - radius * Math.sin(angle)).toFixed(1);
          inner += `<circle cx="${x}" cy="${y}" r="4.2" fill="${escapeHtml(colors[idx].color)}"><title>${escapeHtml(colors[idx].name)}</title></circle>`;
          idx++;
        }
      }
      inner += `<text x="${cx}" y="${cy - 10}" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">${totalSeats}</text>`;
      inner += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#94a3b8" font-size="9">Coalition: ${coalPct}%</text>`;
    }

    return `<svg viewBox="0 0 240 120" width="100%" style="max-width:255px;display:block;margin:0 auto;">${inner}</svg>`;
  }

  function buildCompassSVG(gov) {
    const totalSeats = gov.factions.reduce((s, f) => s + (Number(f.seats) || 0), 0) || 100;
    const dots = gov.factions.map((f) => {
      const x = (110 + (Number(f.econ) || 0) * 84).toFixed(1);
      const y = (110 - (Number(f.authority) || 0) * 84).toFixed(1);
      const r = Math.max(4.5, Math.min(9.5, 4 + ((Number(f.seats) || 0) / totalSeats) * 10)).toFixed(1);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${escapeHtml(f.color || "#38bdf8")}" stroke="#0f172a" stroke-width="1.2"><title>${escapeHtml(f.name)} (Econ ${f.econ}, Auth ${f.authority})</title></circle>`;
    }).join("");
    const gx = 110 + (Number(gov.compass?.econ) || 0) * 84;
    const gy = 110 - (Number(gov.compass?.authority) || 0) * 84;
    const diamond = `<polygon points="${gx},${gy - 6} ${gx + 6},${gy} ${gx},${gy + 6} ${gx - 6},${gy}" fill="#f8fafc" stroke="#f59e0b" stroke-width="1.5"><title>Government Compass</title></polygon>`;

    return `
      <svg viewBox="0 0 220 220" width="100%" style="max-width:205px;display:block;margin:0 auto;">
        <rect x="20" y="20" width="90" height="90" fill="rgba(239,68,68,0.14)" />
        <rect x="110" y="20" width="90" height="90" fill="rgba(59,130,246,0.14)" />
        <rect x="20" y="110" width="90" height="90" fill="rgba(34,197,94,0.14)" />
        <rect x="110" y="110" width="90" height="90" fill="rgba(245,158,11,0.14)" />
        <line x1="110" y1="20" x2="110" y2="200" stroke="#475569" stroke-width="1" />
        <line x1="20" y1="110" x2="200" y2="110" stroke="#475569" stroke-width="1" />
        <text x="110" y="13" text-anchor="middle" fill="#94a3b8" font-size="9">AUTH (+1)</text>
        <text x="110" y="214" text-anchor="middle" fill="#94a3b8" font-size="9">LIB (-1)</text>
        <text x="12" y="113" text-anchor="middle" fill="#94a3b8" font-size="8" transform="rotate(-90 12 113)">LEFT</text>
        <text x="211" y="113" text-anchor="middle" fill="#94a3b8" font-size="8" transform="rotate(90 211 113)">RIGHT</text>
        ${dots}${diamond}
      </svg>`;
  }

  function checkNoConfidenceTrigger(gov) {
    if (!gov.decreeMode && (gov.sim.approval < 32 || gov.sim.stability < 32)) {
      gov.noConfidencePending = true;
    }
  }

  function boostAllMinistersLoyalty(gov, delta) {
    if (!Array.isArray(gov.ministers)) return;
    for (const m of gov.ministers) {
      m.loyalty = Math.max(5, Math.min(100, Math.round((m.loyalty ?? 82) + delta)));
    }
  }

  function updateMinisterLoyalty(gov, bill = null) {
    if (!Array.isArray(gov.ministers)) return;
    for (const m of gov.ministers) {
      if (m.loyalty === undefined) m.loyalty = 82;
      const share = gov.sim.budget[m.ministry] ?? 10;
      if (share < 4.5) m.loyalty -= 3;
      else if (share >= 8) m.loyalty += 2;

      if (bill) {
        const party = (gov.factions || []).find((f) => f.name.toLowerCase() === (m.faction || "").toLowerCase());
        if (party) {
          const al = scoreCompassAlignment(party, bill.compass);
          if (al < 38) m.loyalty -= 3;
          else if (al >= 65) m.loyalty += 4;
        }
      }
      m.loyalty = Math.max(5, Math.min(100, Math.round(m.loyalty)));
    }
  }

  function runElection(gov, reasonLabel = "Election Held") {
    const chamberSize = gov.factions.reduce((s, f) => s + Number(f.seats || 0), 0) || 100;
    const swingFactor = (gov.sim.approval - 55) * 0.12;
    let total = 0;
    for (const f of gov.factions) {
      const noise = Math.floor(Math.random() * 9) - 4;
      const deltaPct = f.inGov ? (swingFactor + noise) : (-swingFactor + noise);
      f.seats = Math.max(1, f.seats + Math.round((deltaPct / 100) * chamberSize));
      total += f.seats;
    }
    let allocated = 0;
    gov.factions.forEach((f, idx) => {
      if (idx === gov.factions.length - 1) f.seats = Math.max(1, chamberSize - allocated);
      else { f.seats = Math.max(1, Math.round((f.seats / total) * chamberSize)); allocated += f.seats; }
    });
    const sorted = gov.factions.slice().sort((a, b) => b.seats - a.seats);
    const leader = sorted[0];
    gov.factions.forEach((f) => { f.inGov = (f === leader); });
    let coal = leader.seats;
    for (const f of sorted.slice(1)) {
      if (coal > chamberSize / 2) break;
      if (scoreCompassAlignment(leader, f) >= 45) { f.inGov = true; coal += f.seats; }
    }
    const coalPct = Math.round((coal / chamberSize) * 100);
    gov.sim.stability = Math.min(95, Math.max(35, gov.sim.stability + (coalPct > 50 ? 6 : -3)));
    gov.noConfidencePending = false;
    if (gov.termLength > 0) gov.nextElectionQuarter = gov.sim.quarter + gov.termLength;
    boostAllMinistersLoyalty(gov, 8);
    refreshSessionBills(gov);
    gov.gazette.unshift({
      time: new Date().toLocaleTimeString(),
      type: reasonLabel.toUpperCase(),
      text: `${leader.name} leads new coalition (${coal}/${chamberSize} seats, ${coalPct}% in ${gov.legislatureTitle}).`
    });
    return { leader: leader.name, coal, chamberSize, coalPct };
  }
  // === END OF PART 2 ===
  function buildMinisterialBriefings(api, gov) {
    const notes = [];
    const disgruntled = (gov.ministers || []).filter((m) => (m.loyalty ?? 82) < 35);
    if (disgruntled.length) {
      notes.push({ level: "warn", text: `Cabinet Crisis: ${disgruntled.map((m) => m.holder).join(", ")} threatening resignation due to low loyalty!` });
    }
    if (!api) {
      notes.push({ level: "info", text: "Sync with the NationStates API to receive live ministerial intelligence briefings." });
      return notes;
    }
    if (gov.sim.taxRate > 45) notes.push({ level: "warn", text: `Finance: Effective tax rate (${gov.sim.taxRate.toFixed(1)}%) risks capital flight.` });
    else if (gov.sim.taxRate < 15) notes.push({ level: "warn", text: `Finance: Low tax rate (${gov.sim.taxRate.toFixed(1)}%) restricts ministry budgets.` });
    const effStats = getEffectiveStats(api, gov);
    if (effStats && effStats.gapRatio > 15) notes.push({ level: "warn", text: `Welfare: Wealth gap is ${effStats.gapRatio.toFixed(1)}x between top and bottom earners.` });
    if (api.sectors?.BLACKMARKET > 10) notes.push({ level: "warn", text: `Interior: Black market accounts for ${api.sectors.BLACKMARKET.toFixed(1)}% of economic activity.` });
    if (api.deaths?.length) {
      const top = api.deaths.slice().sort((a, b) => b.pct - a.pct)[0];
      notes.push({ level: "info", text: `Health Ministry: Leading mortality cause is "${top.type}" (${top.pct.toFixed(1)}%).` });
    }
    if (gov.sim.stability < 45) notes.push({ level: "warn", text: `Security: National stability is fragile (${gov.sim.stability.toFixed(1)}%).` });
    return notes.length ? notes : [{ level: "info", text: "All Ministries report stable indicators across fiscal and social sectors." }];
  }

  let appState = { activeNation: "", nations: {}, diplomacyCache: {} };
  let currentTab = "overview";
  let statusBanner = "";

  function getActiveBundle() {
    const id = normalizeNationId(appState.activeNation);
    if (!id) return null;
    if (!appState.nations[id]) appState.nations[id] = { api: null, gov: createDefaultGovConfig(id) };
    appState.nations[id].gov = ensureGovDefaults(appState.nations[id].gov);
    return appState.nations[id];
  }

  async function syncActiveNation(force = false) {
    const id = normalizeNationId(appState.activeNation);
    if (!id) return;
    statusBanner = "Syncing with NationStates API...";
    renderPanel();
    try {
      const bundle = getActiveBundle();
      const apiData = await fetchNationFromAPI(id, force, bundle.api);
      bundle.api = apiData;
      if (!bundle.gov) {
        bundle.gov = createDefaultGovConfig(id, "parliamentary_democracy", apiData);
        bundle.gov.sim.gdp = getEffectiveStats(apiData, bundle.gov).gdp;
      } else if (force) {
        bundle.gov.sim.taxRate = apiData.tax;
        bundle.gov.sim.gdp = getEffectiveStats(apiData, bundle.gov).gdp;
        if (Object.keys(apiData.govtBudget).length) bundle.gov.sim.budget = { ...apiData.govtBudget };
      }
      statusBanner = `Synced ${apiData.fullname} (API v${API_VERSION})`;
      await storageSet(appState);
    } catch (err) { statusBanner = `Sync note: ${err.message}`; }
    renderPanel();
    injectPageAdvisors();
  }

  function ensureShellDOM() {
    if (document.getElementById("nsgov-root")) return;
    const root = document.createElement("div");
    root.id = "nsgov-root";
    root.innerHTML = `
      <button id="nsgov-launcher" type="button" title="Open NationStates Government Simulator">
        <span class="nsgov-icon">&#127963;</span><span id="nsgov-launcher-label">Government</span>
      </button>
      <div id="nsgov-drawer" class="nsgov-hidden" role="dialog" aria-label="NationStates Government System">
        <div class="nsgov-header">
          <div class="nsgov-title-wrap"><strong>&#127963; National Government System</strong><span id="nsgov-subtitle" class="nsgov-sub"></span></div>
          <div class="nsgov-header-actions">
            <select id="nsgov-saved-nations" title="Switch between your saved nations"></select>
            <input id="nsgov-nation-input" type="text" placeholder="Nation name..." />
            <button id="nsgov-link-btn" type="button">Link</button>
            <button id="nsgov-sync-btn" type="button" title="Refresh from NationStates API">&#8635;</button>
            <button id="nsgov-close-btn" type="button" title="Close">&times;</button>
          </div>
        </div>
        <div id="nsgov-status" class="nsgov-status"></div>
        <div class="nsgov-tabs">
          <button type="button" data-tab="overview" class="active">State &amp; Cabinet</button>
          <button type="button" data-tab="legislature">Legislature</button>
          <button type="button" data-tab="budget">Fiscal Sim</button>
          <button type="button" data-tab="diplomacy">Diplomacy &amp; WA</button>
          <button type="button" data-tab="builder">Gov Style</button>
          <button type="button" data-tab="gazette">Gazette</button>
        </div>
        <div id="nsgov-body" class="nsgov-body"></div>
      </div>`;
    document.body.appendChild(root);

    document.getElementById("nsgov-launcher").addEventListener("click", () => document.getElementById("nsgov-drawer").classList.toggle("nsgov-hidden"));
    document.getElementById("nsgov-close-btn").addEventListener("click", () => document.getElementById("nsgov-drawer").classList.add("nsgov-hidden"));
    document.getElementById("nsgov-saved-nations").addEventListener("change", async (e) => {
      if (!e.target.value) return;
      appState.activeNation = e.target.value;
      await storageSet(appState);
      await syncActiveNation(false);
    });
    document.getElementById("nsgov-link-btn").addEventListener("click", async () => {
      const val = document.getElementById("nsgov-nation-input").value.trim();
      if (!val) return;
      appState.activeNation = normalizeNationId(val);
      await storageSet(appState);
      await syncActiveNation(true);
    });
    document.getElementById("nsgov-sync-btn").addEventListener("click", () => syncActiveNation(true));
    document.querySelectorAll(".nsgov-tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentTab = btn.dataset.tab;
        document.querySelectorAll(".nsgov-tabs button").forEach((b) => b.classList.toggle("active", b === btn));
        renderPanel();
      });
    });
  }

  function renderPanel() {
    const body = document.getElementById("nsgov-body"), sub = document.getElementById("nsgov-subtitle");
    const statusEl = document.getElementById("nsgov-status"), nationInput = document.getElementById("nsgov-nation-input");
    const savedSelect = document.getElementById("nsgov-saved-nations");
    const launcherLabel = document.getElementById("nsgov-launcher-label");
    if (!body) return;
    statusEl.textContent = statusBanner || "Ready";
    nationInput.value = appState.activeNation || "";

    const savedIds = Object.keys(appState.nations || {});
    savedSelect.innerHTML = savedIds.length
      ? savedIds.map((id) => {
          const label = appState.nations[id]?.api?.name || appState.nations[id]?.gov?.customName || id;
          return `<option value="${escapeHtml(id)}" ${id === normalizeNationId(appState.activeNation) ? "selected" : ""}>${escapeHtml(label)}</option>`;
        }).join("")
      : `<option value="">No saved nations</option>`;

    const bundle = getActiveBundle();
    if (!bundle) {
      sub.textContent = "No nation linked";
      launcherLabel.textContent = "Government";
      body.innerHTML = `<div class="nsgov-card"><h3>Link Your Nation</h3><p>Enter any NationStates nation name above and click <strong>Link</strong> to begin.</p></div>`;
      return;
    }

    const { api, gov } = bundle;
    sub.textContent = `${api ? api.fullname : appState.activeNation} • ${gov.customName}`;
    launcherLabel.textContent = gov.noConfidencePending
      ? `⚠️ No-Confidence!`
      : (gov.activeCrisis ? `⚠️ Event Pending!` : `${gov.customName.split(" ")[0]} (${Math.round(gov.sim.approval)}%)`);

    if (currentTab === "overview") renderOverviewTab(body, api, gov);
    else if (currentTab === "legislature") renderLegislatureTab(body, api, gov);
    else if (currentTab === "budget") renderBudgetTab(body, api, gov);
    else if (currentTab === "diplomacy") renderDiplomacyTab(body, api, gov);
    else if (currentTab === "builder") renderBuilderTab(body, api, gov);
    else if (currentTab === "gazette") renderGazetteTab(body, gov);
  }

  function normalizeGovBudget(gov) {
    const entries = Object.entries(gov.sim.budget);
    const total = entries.reduce((s, [, v]) => s + Math.max(0, v), 0);
    if (total <= 0) return;
    for (const [k, v] of entries) gov.sim.budget[k] = Math.round((Math.max(0, v) / total) * 1000) / 10;
  }

  function renderOverviewTab(body, api, gov) {
    const totalSeats = gov.factions.reduce((s, f) => s + Number(f.seats || 0), 0) || 100;
    const coalSeats = gov.factions.filter((f) => f.inGov).reduce((s, f) => s + Number(f.seats || 0), 0);
    const coalPct = Math.round((coalSeats / totalSeats) * 100);
    const factionRows = gov.factions.map((f) => `<div class="nsgov-row"><span><span class="nsgov-dot" style="background:${escapeHtml(f.color)}"></span>${escapeHtml(f.name)}</span><span>${f.seats} seats (${((f.seats / totalSeats) * 100).toFixed(1)}%) ${f.inGov ? '<span class="nsgov-pill">Ruling</span>' : (f.allied ? '<span class="nsgov-pill">Allied</span>' : '<span class="nsgov-pill muted">Opposition</span>')}</span></div>`).join("");
    const briefings = buildMinisterialBriefings(api, gov).map((b) => `<div class="nsgov-briefing ${b.level === "warn" ? "warn" : ""}">${escapeHtml(b.text)}</div>`).join("");

    const ministerRows = (gov.ministers || []).map((m, idx) => {
      const loy = m.loyalty ?? 82;
      const pillCls = loy < 35 ? "warn" : (loy >= 70 ? "ok" : "muted");
      return `
        <div class="nsgov-row" style="flex-wrap:wrap;">
          <span><strong>${escapeHtml(m.role)}</strong> (${escapeHtml(m.faction)})</span>
          <span>
            ${escapeHtml(m.holder)} • ${(gov.sim.budget[m.ministry] || 0).toFixed(1)}%
            <span class="nsgov-pill ${pillCls}">${loy}% Loyal</span>
            ${loy < 95 ? `<button type="button" class="nsgov-min-back secondary" data-idx="${idx}" title="Publicly endorse & boost loyalty +12%">Back (+12%)</button>` : ""}
            ${loy < 45 ? `<button type="button" class="nsgov-min-reassure secondary" data-idx="${idx}" title="Increase ministry budget +2%">+2% Budget</button>` : ""}
            ${loy < 35 ? `<button type="button" class="nsgov-min-replace danger" data-idx="${idx}">Replace</button>` : ""}
          </span>
        </div>`;
    }).join("");

    const noConfHtml = gov.noConfidencePending ? `
      <div class="nsgov-card danger-card">
        <h3>&#128680; Motion of No Confidence Filed!</h3>
        <p>Low approval, instability, or a parliamentary defeat has triggered a formal No-Confidence motion in ${escapeHtml(gov.legislatureTitle)}.</p>
        <div class="nsgov-btn-group">
          <button id="nsgov-conf-vote-btn" type="button">Hold Confidence Vote</button>
          <button id="nsgov-conf-elec-btn" type="button" class="danger">Dissolve &amp; Call Snap Election</button>
        </div>
      </div>` : "";

    const crisisHtml = gov.activeCrisis ? `
      <div class="nsgov-card alert">
        <h3>&#9888; National Event: ${escapeHtml(gov.activeCrisis.title)}</h3>
        ${gov.activeCrisis.sourceTitle ? `<div class="nsgov-muted" style="margin-top:0;">Related to: <strong>${escapeHtml(gov.activeCrisis.sourceTitle)}</strong></div>` : ""}
        <p>${escapeHtml(gov.activeCrisis.desc)}</p>
        <div class="nsgov-btn-group">${gov.activeCrisis.options.map((opt, idx) => `<button type="button" class="nsgov-crisis-opt" data-idx="${idx}">${escapeHtml(opt.label)}</button>`).join("")}</div>
      </div>` : "";

    const projectsHtml = (gov.activeProjects || []).length ? gov.activeProjects.map((p) => {
      const pct = Math.min(100, Math.round((p.progress / p.quarters) * 100));
      return `<div style="margin-top:6px;"><div class="nsgov-row"><strong>${escapeHtml(p.title)}</strong><span>${p.progress}/${p.quarters} Quarters</span></div><div class="nsgov-progress"><div style="width:${pct}%"></div></div></div>`;
    }).join("") : `<p class="nsgov-muted" style="margin:0;">No active megaprojects. Commission one in Fiscal Sim (also grants +15% Minister loyalty).</p>`;

    const termInfo = gov.termLength > 0
      ? `Next Scheduled Election: <strong>Q${gov.nextElectionQuarter}</strong> (${Math.max(0, gov.nextElectionQuarter - gov.sim.quarter)} quarters left)`
      : `Term Cycle: <strong>Manual / Non-Term</strong>`;

    const waVoteStr = api?.wa && !/non-member/i.test(api.wa) ? ` (GA: ${escapeHtml(api.gaVote || "Undecided")} | SC: ${escapeHtml(api.scVote || "Undecided")})` : "";
    const st = getEffectiveStats(api, gov);

    body.innerHTML = `
      <div class="nsgov-grid-4">
        <div class="nsgov-stat"><div class="nsgov-k">Approval</div><div class="nsgov-v">${gov.sim.approval.toFixed(1)}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Stability</div><div class="nsgov-v">${gov.sim.stability.toFixed(1)}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Coalition</div><div class="nsgov-v">${coalPct}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">NS Category</div><div class="nsgov-v small">${escapeHtml(api?.category || "Syncing...")}</div></div>
      </div>
      ${noConfHtml}
      ${crisisHtml}
      <div class="nsgov-card">
        <h3>Executive Actions</h3>
        <div class="nsgov-muted" style="margin:0 0 6px;">${termInfo} &bull; Events trigger automatically when answering NationStates Issues.</div>
        <div class="nsgov-btn-group">
          <button id="nsgov-election-btn" type="button">${gov.decreeMode ? "Reorganize Ruling Council" : "Call Snap Election"}</button>
          <button id="nsgov-address-btn" type="button" class="secondary">National Address (+Loyalty)</button>
          <button id="nsgov-rally-btn" type="button" class="secondary">Cabinet Retreat (+6% Loyalty)</button>
          <button id="nsgov-crisis-btn" type="button" class="secondary">Trigger Event Now</button>
        </div>
      </div>
      <div class="nsgov-card">
        <div class="nsgov-row">
          <h3 style="margin:0;">Legislature &amp; Political Compass</h3>
          <select id="nsgov-quick-hemi" style="width:175px;">
            <option value="semicircle" ${(gov.hemicycleStyle || "semicircle") === "semicircle" ? "selected" : ""}>Semicircle (Congress)</option>
            <option value="westminster" ${gov.hemicycleStyle === "westminster" ? "selected" : ""}>Westminster (Benches)</option>
            <option value="horseshoe" ${gov.hemicycleStyle === "horseshoe" ? "selected" : ""}>Horseshoe (U-Shape)</option>
            <option value="grid" ${gov.hemicycleStyle === "grid" ? "selected" : ""}>Assembly Hall (Grid)</option>
          </select>
        </div>
        <div class="nsgov-charts-wrap" style="margin-top:8px;">
          <div class="nsgov-chart-box"><div class="nsgov-muted" style="margin:0 0 4px;">${escapeHtml(gov.legislatureTitle)}</div>${buildHemicycleSVG(gov)}</div>
          <div class="nsgov-chart-box"><div class="nsgov-muted" style="margin:0 0 4px;">Ideological Compass</div>${buildCompassSVG(gov)}</div>
        </div>
        ${factionRows}
      </div>
      <div class="nsgov-card"><h3>Active National Megaprojects</h3>${projectsHtml}</div>
      <div class="nsgov-card"><h3>Ministerial Intelligence Briefings</h3>${briefings}</div>
      <div class="nsgov-card">
        <h3>Constitutional Structure &amp; Cabinet</h3>
        <div class="nsgov-row"><span>System</span><strong>${escapeHtml(gov.customName)} (${gov.bicameralEnabled ? `Bicameral: ${escapeHtml(gov.upperHouseTitle)} (${gov.upperHouseSeats || 100})` : "Unicameral"})</strong></div>
        ${gov.motto ? `<div class="nsgov-row"><span>National Motto</span><strong>${escapeHtml(gov.motto)}</strong></div>` : ""}
        ${gov.stateCreed ? `<div class="nsgov-row"><span>State Pillar / Creed</span><strong>${escapeHtml(gov.stateCreed)}</strong></div>` : ""}
        <div class="nsgov-row"><span>${escapeHtml(gov.headOfStateTitle)} / ${escapeHtml(gov.headOfGovTitle)}</span><strong>${escapeHtml(gov.headOfStateName)} / ${escapeHtml(gov.headOfGovName)}</strong></div>
        <div class="nsgov-row"><span>Legislature / Judiciary</span><strong>${escapeHtml(gov.legislatureTitle)} / ${escapeHtml(gov.judiciaryTitle)} (${escapeHtml(gov.judicialReview || "active")})</strong></div>
        <hr style="border-color:#334155;margin:8px 0;" />${ministerRows}
      </div>
      <div class="nsgov-card">
        <h3>Live NationStates API Telemetry</h3>
        ${api ? `
          <div class="nsgov-row"><span>Region / Capital</span><strong>${escapeHtml(api.region)} / ${escapeHtml(api.capital || "N/A")}</strong></div>
          <div class="nsgov-row"><span>Population (${st.scaled ? "Real-World Scale" : "NS Raw"})</span><strong>${st.popM.toLocaleString()}M <span class="nsgov-muted">(NS Raw: ${api.population.toLocaleString()}M)</span></strong></div>
          <div class="nsgov-row"><span>GDP / Per Capita</span><strong>${formatMoney(st.gdp, api.currency)} / ${formatMoney(st.income)}</strong></div>
          <div class="nsgov-row"><span>Tax Rate / Public Sector</span><strong>${api.tax.toFixed(1)}% / ${api.publicsector.toFixed(1)}%</strong></div>
          <div class="nsgov-row"><span>Freedoms (C / E / P)</span><strong>${escapeHtml(api.freedoms.civil)} / ${escapeHtml(api.freedoms.economy)} / ${escapeHtml(api.freedoms.political)}</strong></div>
          <div class="nsgov-row"><span>World Assembly</span><strong>${escapeHtml(api.wa || "Non-member")}${waVoteStr}</strong></div>` : `<p>Click &#8635; to load live stats.</p>`}
      </div>`;

    document.getElementById("nsgov-quick-hemi").addEventListener("change", async (e) => {
      gov.hemicycleStyle = e.target.value;
      statusBanner = `Chamber layout set to ${gov.hemicycleStyle}.`;
      await storageSet(appState); renderPanel(); injectPageAdvisors();
    });

    if (gov.noConfidencePending) {
      document.getElementById("nsgov-conf-vote-btn").addEventListener("click", async () => {
        const vote = simulateVoteOnTarget(gov, gov.compass);
        if (vote.passed) {
          gov.noConfidencePending = false;
          gov.sim.stability = Math.min(95, gov.sim.stability + 8.0);
          gov.sim.approval = Math.min(95, gov.sim.approval + 3.0);
          boostAllMinistersLoyalty(gov, 10);
          gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "CONFIDENCE WON", text: `Government survived No-Confidence vote (${vote.yesPct}% confidence in ${gov.legislatureTitle}).` });
          statusBanner = `Survived Confidence Vote (${vote.yesPct}%)!`;
        } else {
          const res = runElection(gov, "No-Confidence Snap Election");
          statusBanner = `Lost Confidence Vote (${vote.yesPct}%) -> New election: ${res.leader} leads (${res.coalPct}%)`;
        }
        await storageSet(appState); renderPanel();
      });
      document.getElementById("nsgov-conf-elec-btn").addEventListener("click", async () => {
        const res = runElection(gov, "No-Confidence Snap Election");
        statusBanner = `Snap election held: ${res.leader} leads (${res.coal}/${res.chamberSize})`;
        await storageSet(appState); renderPanel(); injectPageAdvisors();
      });
    }

    body.querySelectorAll(".nsgov-min-back").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = gov.ministers[Number(btn.dataset.idx)];
        if (!m) return;
        if (!(await guardAction(gov.nationId, "back", `Backing ${m.holder}`, m.ministry))) return;
        m.loyalty = Math.min(100, (m.loyalty ?? 82) + 12);
        gov.sim.approval = Math.max(5, gov.sim.approval - 0.3);
        statusBanner = `Publicly backed ${m.holder} (+12% Loyalty -> ${m.loyalty}%).`;
        await storageSet(appState); renderPanel();
      });
    });

    body.querySelectorAll(".nsgov-min-reassure").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = gov.ministers[Number(btn.dataset.idx)];
        if (!m) return;
        if (!(await guardAction(gov.nationId, "reassure", `Budget reassurance for ${m.holder}`, m.ministry))) return;
        gov.sim.budget[m.ministry] = (gov.sim.budget[m.ministry] || 5) + 2;
        normalizeGovBudget(gov);
        m.loyalty = Math.min(100, (m.loyalty ?? 50) + 25);
        statusBanner = `Boosted ${m.ministry} +2% for ${m.holder} (Loyalty ${m.loyalty}%).`;
        await storageSet(appState); renderPanel();
      });
    });

    body.querySelectorAll(".nsgov-min-replace").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = gov.ministers[Number(btn.dataset.idx)];
        if (!m) return;
        if (!(await guardAction(gov.nationId, "replace", `Replacing the ${m.role}`, m.ministry))) return;
        const ruling = gov.factions.filter((f) => f.inGov);
        m.faction = ruling[0]?.name || gov.factions[0]?.name || m.faction;
        m.holder = `New ${m.role}`;
        m.loyalty = 84;
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "CABINET RESHUFFLE", text: `Replaced ${m.role} with loyal ${m.faction} appointee.` });
        statusBanner = `Replaced ${m.role}.`;
        await storageSet(appState); renderPanel();
      });
    });

    body.querySelectorAll(".nsgov-crisis-opt").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const opt = gov.activeCrisis?.options[Number(btn.dataset.idx)];
        if (!opt) return;
        gov.sim.approval = Math.max(5, Math.min(98, gov.sim.approval + opt.approval));
        gov.sim.stability = Math.max(5, Math.min(99, gov.sim.stability + opt.stability));
        gov.sim.growthPct += opt.growth;
        gov.sim.debt = Math.max(0, gov.sim.debt + gov.sim.gdp * opt.debtDelta);
        if (opt.stability > 0) boostAllMinistersLoyalty(gov, 3);
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "EVENT RESPONSE", text: `${gov.activeCrisis.title}: Chosen "${opt.label}".` });
        statusBanner = `Resolved event: ${opt.label}`;
        gov.activeCrisis = null;
        checkNoConfidenceTrigger(gov);
        await storageSet(appState); renderPanel();
      });
    });

    document.getElementById("nsgov-election-btn").addEventListener("click", async () => {
      if (!(await guardAction(gov.nationId, "snapElection", gov.decreeMode ? "Council reshuffle" : "Snap election"))) return;
      const res = runElection(gov, gov.decreeMode ? "Council Reshuffle" : "Snap Election");
      statusBanner = `${gov.decreeMode ? "Council reshuffled" : "Election held"}: ${res.leader} leads (${res.coal}/${res.chamberSize})`;
      await storageSet(appState); renderPanel(); injectPageAdvisors();
    });

    document.getElementById("nsgov-address-btn").addEventListener("click", async () => {
      if (!(await guardAction(gov.nationId, "address", "National address"))) return;
      gov.sim.approval = Math.min(98, gov.sim.approval + 1.5);
      gov.sim.stability = Math.min(98, gov.sim.stability + 2.0);
      boostAllMinistersLoyalty(gov, 3);
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "STATE ADDRESS", text: `${gov.headOfGovTitle} ${gov.headOfGovName} delivered a national address (+1.5% Approval, +2% Stability, +3% Loyalty).` });
      statusBanner = "National address delivered (+Approval, +Stability, +3% Minister Loyalty).";
      await storageSet(appState); renderPanel();
    });

    document.getElementById("nsgov-rally-btn").addEventListener("click", async () => {
      if (!(await guardAction(gov.nationId, "retreat", "Cabinet retreat"))) return;
      boostAllMinistersLoyalty(gov, 6);
      gov.sim.stability = Math.min(98, gov.sim.stability + 1.0);
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "CABINET RETREAT", text: `Held Cabinet Retreat to unify ministries (+6% Loyalty to all ministers).` });
      statusBanner = "Cabinet Retreat held (+6% Loyalty to all ministers).";
      await storageSet(appState); renderPanel();
    });

    document.getElementById("nsgov-crisis-btn").addEventListener("click", async () => {
      if (!(await guardAction(gov.nationId, "triggerEvent", "Triggering another event"))) return;
      const pick = CRISIS_POOL[Math.floor(Math.random() * CRISIS_POOL.length)];
      gov.activeCrisis = pick;
      statusBanner = `Event triggered: ${pick.title}`;
      await storageSet(appState);
      showEventPopupToast(gov.activeCrisis);
      renderPanel();
    });
  }
  // === END OF PART 3 ===
  function clampCompass(v) {
    return Math.round(Math.max(-1, Math.min(1, v)) * 100) / 100;
  }

  function findBillById(gov, id) {
    return (gov.generatedBills || []).find((b) => b.id === id)
      || (gov.enactedCustomBills || []).find((b) => b.id === id)
      || LEGISLATIVE_BILLS.find((b) => b.id === id);
  }

  function buildProceduralBill(partiesList, relationLabel, gov) {
    const n = partiesList.length || 1;
    const avgEcon = partiesList.reduce((s, p) => s + (Number(p.econ) || 0), 0) / n;
    const avgCivil = partiesList.reduce((s, p) => s + (Number(p.civil) || 0), 0) / n;
    const avgAuth = partiesList.reduce((s, p) => s + (Number(p.authority) || 0), 0) / n;
    const jitter = () => (Math.random() * 0.24) - 0.12;
    const compass = {
      econ: clampCompass(avgEcon + jitter()),
      civil: clampCompass(avgCivil + jitter()),
      authority: clampCompass(avgAuth + jitter())
    };
    const sponsorNames = partiesList.map((p) => p.name).join(" + ");
    const leadTag = partiesList.length > 1 ? "Joint" : partiesList[0].name.split(" ")[0];

    const archetypes = [
      { cond: () => compass.civil < -0.45 && compass.authority > 0.45, ministry: "LAWANDORDER", titles: [`${leadTag} Heritage & Public Order Statute`, `${leadTag} National Authority & Tradition Act`], summary: "Reinforces centralized authority, cultural order, and domestic security enforcement." },
      { cond: () => compass.econ > 0.35 && compass.authority < -0.2, ministry: "COMMERCE", titles: [`${leadTag} Enterprise & Tax Relief Act`, `${leadTag} Free Market Deregulation Charter`], summary: "Cuts business taxes, reduces bureaucracy, and expands private sector autonomy." },
      { cond: () => compass.econ < -0.35 && compass.civil > 0.35, ministry: "SOCIALEQUALITY", titles: [`${leadTag} Social Equity & Public Welfare Act`, `${leadTag} Workers' Rights & Healthcare Expansion`], summary: "Expands public healthcare, labor protections, social safety nets, and clean infrastructure." },
      { cond: () => compass.econ < -0.35 && compass.authority >= 0.2, ministry: "ADMINISTRATION", titles: [`${leadTag} State Industry & Equity Mandate`, `${leadTag} National Resource Redistribution Act`], summary: "Strengthens centralized economic planning, state-backed welfare, and equitable quotas." },
      { cond: () => compass.civil > 0.4 && compass.authority < -0.2, ministry: "EDUCATION", titles: [`${leadTag} Democratic & Civic Liberties Act`, `${leadTag} Secular Reform & Transparency Charter`], summary: "Decentralizes power, protects civil liberties, and expands transparent oversight." },
      { cond: () => compass.econ > 0.25 && compass.authority >= 0.2, ministry: "DEFENCE", titles: [`${leadTag} Strategic Defense & Industry Act`, `${leadTag} National Stability & Growth Compact`], summary: "Balances industrial investment with strong national defense and executive stability." }
    ];

    const matched = archetypes.find((a) => a.cond()) || {
      ministry: "ADMINISTRATION",
      titles: [`${leadTag} Pragmatic Governance Act`, `${leadTag} Administrative Reform & Budget Bill`],
      summary: `Balanced compromise legislation reflecting the ${sponsorNames} platform.`
    };

    const title = matched.titles[Math.floor(Math.random() * matched.titles.length)];
    return {
      id: `proc_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      title, ministry: matched.ministry, sponsors: sponsorNames, relation: relationLabel, summary: matched.summary,
      effects: {
        approval: Math.round((compass.civil * 2.5 - compass.econ * 1.5 + 1.0) * 10) / 10,
        stability: Math.round((compass.authority * 2.5 + 0.5) * 10) / 10,
        gdpGrowthDelta: Math.round((compass.econ * 0.45 - Math.max(0, compass.authority) * 0.1 + 0.1) * 100) / 100,
        budgetShift: { [matched.ministry]: +3, ADMINISTRATION: -1 }
      },
      compass
    };
  }

  function refreshSessionBills(gov) {
    const factions = gov.factions || [];
    if (!factions.length) return;
    const bills = [];
    const ruling = factions.filter((f) => f.inGov);
    if (ruling.length >= 2) bills.push(buildProceduralBill(ruling, "Ruling Coalition Working Together", gov));
    const allied = factions.filter((f) => f.allied);
    if (allied.length >= 2) bills.push(buildProceduralBill(allied, "Working Together Pact", gov));

    const closePairs = [];
    for (let i = 0; i < factions.length; i++) {
      for (let j = i + 1; j < factions.length; j++) {
        const align = scoreCompassAlignment(factions[i], factions[j]);
        if (align >= 70) closePairs.push({ pair: [factions[i], factions[j]], align });
      }
    }
    if (closePairs.length) {
      closePairs.sort(() => Math.random() - 0.5);
      for (const cp of closePairs.slice(0, 2)) {
        bills.push(buildProceduralBill(cp.pair, `Close Ideology Co-Sponsors (${cp.align}% match)`, gov));
      }
    }

    const shuffled = factions.slice().sort(() => Math.random() - 0.5);
    for (const f of shuffled.slice(0, Math.min(4, shuffled.length))) {
      bills.push(buildProceduralBill([f], f.inGov ? "Ruling Party Proposal" : "Opposition Party Proposal", gov));
    }
    gov.generatedBills = bills;
  }

  function applyBillEffects(gov, bill) {
    if (!gov.enactedLaws.includes(bill.id)) gov.enactedLaws.push(bill.id);
    if (bill.sponsors) {
      gov.enactedCustomBills = gov.enactedCustomBills || [];
      if (!gov.enactedCustomBills.some((b) => b.id === bill.id)) gov.enactedCustomBills.unshift(bill);
    }
    gov.sim.approval = Math.max(5, Math.min(98, gov.sim.approval + bill.effects.approval));
    gov.sim.stability = Math.max(5, Math.min(99, gov.sim.stability + (bill.effects.stability || 0)));
    gov.sim.growthPct += bill.effects.gdpGrowthDelta;
    for (const [m, delta] of Object.entries(bill.effects.budgetShift || {})) gov.sim.budget[m] = Math.max(0, (gov.sim.budget[m] || 0) + delta);
    normalizeGovBudget(gov);
    updateMinisterLoyalty(gov, bill);
    checkNoConfidenceTrigger(gov);
  }

  function proceedAfterUpperHouse(gov, bill, lowerPct) {
    if (gov.vetoEnabled && !gov.decreeMode) {
      gov.pendingAssent = { id: bill.id, title: bill.title, yesPct: lowerPct };
      statusBanner = `Passed legislature (${lowerPct}%) — awaiting Executive Assent.`;
    } else {
      applyBillEffects(gov, bill);
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "LAW PASSED", text: `${bill.title} passed (${lowerPct}% Aye).` });
      statusBanner = `Enacted: ${bill.title} (${lowerPct}% Aye)`;
    }
  }

  function renderLegislatureTab(body, api, gov) {
    if (!gov.generatedBills || !gov.generatedBills.length) refreshSessionBills(gov);

    const upperOverrideHtml = gov.pendingUpperOverride ? `
      <div class="nsgov-card alert">
        <h3>Upper House Blocked: ${escapeHtml(gov.pendingUpperOverride.title)}</h3>
        <p>${escapeHtml(gov.legislatureTitle)}: <strong>${gov.pendingUpperOverride.lowerPct}%</strong> Aye | ${escapeHtml(gov.upperHouseTitle)}: <strong>${gov.pendingUpperOverride.upperPct}%</strong> Aye (Rejected).</p>
        <div class="nsgov-btn-group">
          <button id="nsgov-upper-override-btn" type="button">Attempt ${gov.upperHousePower === "suspensive" ? "50% Re-Vote" : `${gov.upperHouseOverridePct || 67}%`} Override</button>
          <button id="nsgov-upper-drop-btn" type="button" class="secondary">Withdraw Bill</button>
        </div>
      </div>` : "";

    const pendingHtml = gov.pendingAssent ? `
      <div class="nsgov-card alert">
        <h3>Executive Assent Required: ${escapeHtml(gov.pendingAssent.title)}</h3>
        <p>Passed legislature (${gov.pendingAssent.yesPct}% Aye). ${escapeHtml(gov.headOfStateTitle)} must sign or veto.</p>
        <div class="nsgov-btn-group"><button id="nsgov-sign-btn" type="button" class="success">Sign into Law</button><button id="nsgov-veto-btn" type="button" class="danger">Veto (Override Needs ${gov.vetoOverridePct || 67}%)</button></div>
      </div>` : "";

    const voteReportHtml = gov.lastVoteReport ? `
      <div class="nsgov-card">
        <h3>Last Roll-Call: ${escapeHtml(gov.lastVoteReport.title)} (${gov.lastVoteReport.yesPct}% Lower${gov.lastVoteReport.upper ? ` | ${gov.lastVoteReport.upper.yesPct}% ${escapeHtml(gov.upperHouseTitle)}` : ""})</h3>
        ${gov.lastVoteReport.breakdown.map((b) => `<div class="nsgov-row"><span><span class="nsgov-dot" style="background:${escapeHtml(b.color)}"></span>${escapeHtml(b.name)} (${b.seats} seats)</span><span class="nsgov-pill ${b.supports ? "ok" : "warn"}">${b.supports ? "AYE" : "NAY"}</span></div>`).join("")}
      </div>` : "";

    const rulingNames = (gov.factions || []).filter((f) => f.inGov).map((f) => f.name).join(" + ") || "None";
    const alliedNames = (gov.factions || []).filter((f) => f.allied).map((f) => f.name).join(" + ") || "None (set in Gov Style)";

    const renderBillCard = (bill) => {
      const enacted = gov.enactedLaws.includes(bill.id), preview = simulateVoteOnTarget(gov, bill.compass);
      const upperPrev = gov.bicameralEnabled ? simulateUpperHouseVote(gov, bill.compass, preview.yesPct) : null;
      const sponsorLine = bill.sponsors ? `<div class="nsgov-muted" style="margin:2px 0 4px;">Proposed by: <strong>${escapeHtml(bill.sponsors)}</strong> &bull; <span class="nsgov-pill muted">${escapeHtml(bill.relation || "Party Bill")}</span></div>` : "";
      const upperBadge = upperPrev ? ` <span class="nsgov-pill ${upperPrev.passed ? "ok" : "warn"}">${escapeHtml(gov.upperHouseTitle)}: ${upperPrev.yesPct}%</span>` : "";
      return `<div class="nsgov-card"><div class="nsgov-row"><strong>${escapeHtml(bill.title)}</strong><span><span class="nsgov-pill ${preview.passed ? "ok" : "warn"}">Lower: ${preview.yesPct}%</span>${upperBadge}</span></div>${sponsorLine}<p class="nsgov-muted">${escapeHtml(bill.summary)}</p><div class="nsgov-btn-group">${enacted ? `<button type="button" class="nsgov-repeal-btn danger" data-bill-id="${escapeHtml(bill.id)}">Repeal Law</button>` : `<button type="button" class="nsgov-bill-btn" data-bill-id="${escapeHtml(bill.id)}">${gov.decreeMode ? "Issue Decree / Put to Council" : "Vote in Legislature"}</button><button type="button" class="nsgov-eo-btn secondary" data-bill-id="${escapeHtml(bill.id)}">Executive Order (-5% Stability)</button>`}</div></div>`;
    };

    const generatedHtml = (gov.generatedBills || []).map(renderBillCard).join("");
    const enactedGeneratedHtml = (gov.enactedCustomBills || []).filter((b) => gov.enactedLaws.includes(b.id) && !(gov.generatedBills || []).some((g) => g.id === b.id)).map(renderBillCard).join("");
    const classicHtml = LEGISLATIVE_BILLS.map(renderBillCard).join("");

    body.innerHTML = `${upperOverrideHtml}${pendingHtml}${voteReportHtml}
      <div class="nsgov-card">
        <div class="nsgov-row"><h3 style="margin:0;">Party &amp; Coalition Agenda</h3><button id="nsgov-refresh-bills-btn" type="button">New Legislative Session</button></div>
        <div class="nsgov-muted" style="margin:4px 0 0;"><div><strong>Ruling Coalition:</strong> ${escapeHtml(rulingNames)}</div><div><strong>Working Together Pact:</strong> ${escapeHtml(alliedNames)}</div></div>
      </div>
      ${generatedHtml}
      ${enactedGeneratedHtml ? `<div class="nsgov-card"><h3>Enacted Party Laws (Statute Book)</h3></div>${enactedGeneratedHtml}` : ""}
      <div class="nsgov-card">
        <h3>Draft Custom Bill or Decree</h3>
        <input id="nsgov-custom-bill-title" type="text" placeholder="Bill title..." />
        <div class="nsgov-grid-3" style="margin-top:8px;">
          <label>Economy (-1..+1)<input id="nsgov-bill-econ" type="number" step="0.2" min="-1" max="1" value="0" /></label>
          <label>Civil (-1..+1)<input id="nsgov-bill-civil" type="number" step="0.2" min="-1" max="1" value="0.2" /></label>
          <label>Authority (-1..+1)<input id="nsgov-bill-auth" type="number" step="0.2" min="-1" max="1" value="0" /></label>
        </div>
        <button id="nsgov-custom-bill-btn" type="button" style="margin-top:8px;">Submit Custom Legislation</button>
      </div>
      <div class="nsgov-card"><h3>Standard Constitutional Bills</h3></div>${classicHtml}`;

    document.getElementById("nsgov-refresh-bills-btn").addEventListener("click", async () => {
      refreshSessionBills(gov);
      statusBanner = `Generated ${gov.generatedBills.length} new bills from party ideologies & alliances.`;
      await storageSet(appState); renderPanel();
    });

    if (gov.pendingUpperOverride) {
      document.getElementById("nsgov-upper-override-btn").addEventListener("click", async () => {
        const bill = findBillById(gov, gov.pendingUpperOverride.id);
        const reqPct = gov.upperHousePower === "suspensive" ? 50 : ((gov.upperHouseOverridePct || 67) - 1);
        const ov = bill ? simulateVoteOnTarget(gov, bill.compass, reqPct) : { passed: false, yesPct: 0 };
        if (ov.passed && bill) {
          gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "UPPER HOUSE OVERRIDE", text: `${gov.legislatureTitle} overrode ${gov.upperHouseTitle} on ${bill.title} (${ov.yesPct}%).` });
          gov.pendingUpperOverride = null;
          proceedAfterUpperHouse(gov, bill, ov.yesPct);
        } else {
          gov.sim.stability = Math.max(5, gov.sim.stability - 2.0);
          gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "BILL DEADLOCKED", text: `${gov.upperHouseTitle} blocked ${gov.pendingUpperOverride.title}; override failed (${ov.yesPct}%).` });
          statusBanner = `Override failed (${ov.yesPct}%).`;
          gov.pendingUpperOverride = null;
        }
        await storageSet(appState); renderPanel();
      });
      document.getElementById("nsgov-upper-drop-btn").addEventListener("click", async () => {
        gov.pendingUpperOverride = null;
        statusBanner = "Bill withdrawn after Upper House rejection.";
        await storageSet(appState); renderPanel();
      });
    }

    if (gov.pendingAssent) {
      document.getElementById("nsgov-sign-btn").addEventListener("click", async () => {
        const bill = findBillById(gov, gov.pendingAssent.id);
        if (bill) applyBillEffects(gov, bill);
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "SIGNED INTO LAW", text: `${gov.headOfStateTitle} signed ${gov.pendingAssent.title}.` });
        statusBanner = `Signed into law: ${gov.pendingAssent.title}`;
        gov.pendingAssent = null;
        await storageSet(appState); renderPanel();
      });
      document.getElementById("nsgov-veto-btn").addEventListener("click", async () => {
        const bill = findBillById(gov, gov.pendingAssent.id);
        const override = bill ? simulateVoteOnTarget(gov, bill.compass, (gov.vetoOverridePct || 67) - 1) : { passed: false, yesPct: 0 };
        if (override.passed && bill) {
          applyBillEffects(gov, bill);
          gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "VETO OVERRIDDEN", text: `${gov.legislatureTitle} overrode veto on ${bill.title} (${override.yesPct}%)!` });
          statusBanner = `Veto overridden (${override.yesPct}%)!`;
        } else {
          gov.sim.stability = Math.max(5, gov.sim.stability - 2.0);
          gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "VETO SUSTAINED", text: `${gov.headOfStateTitle} vetoed ${gov.pendingAssent.title}.` });
          statusBanner = `Vetoed: ${gov.pendingAssent.title}`;
        }
        gov.pendingAssent = null;
        await storageSet(appState); renderPanel();
      });
    }

    body.querySelectorAll(".nsgov-bill-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const bill = findBillById(gov, btn.dataset.billId);
        if (!bill) return;
        const vote = simulateVoteOnTarget(gov, bill.compass);
        const upper = gov.bicameralEnabled ? simulateUpperHouseVote(gov, bill.compass, vote.yesPct) : null;
        gov.lastVoteReport = { title: bill.title, yesPct: vote.yesPct, breakdown: vote.breakdown, upper };

        if (vote.passed) {
          const jr = gov.judicialReview || "active";
          if (jr === "active" && gov.enactedLaws.includes("civil_liberties_charter") && bill.compass.civil < -0.5) {
            gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "STRUCK DOWN", text: `${gov.judiciaryTitle} struck down ${bill.title}.` });
            statusBanner = `${gov.judiciaryTitle} blocked ${bill.title}!`;
          } else if (upper && !upper.passed) {
            gov.pendingUpperOverride = { id: bill.id, title: bill.title, lowerPct: vote.yesPct, upperPct: upper.yesPct };
            statusBanner = `${gov.upperHouseTitle} rejected ${bill.title} (${upper.yesPct}% Aye).`;
          } else {
            proceedAfterUpperHouse(gov, bill, vote.yesPct);
          }
        } else {
          gov.sim.approval = Math.max(5, gov.sim.approval - 1.0);
          const coalSeats = gov.factions.filter((f) => f.inGov).reduce((s, f) => s + Number(f.seats || 0), 0);
          const totalSeats = gov.factions.reduce((s, f) => s + Number(f.seats || 0), 0) || 100;
          if (!gov.decreeMode && coalSeats < totalSeats / 2) gov.noConfidencePending = true;
          gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "BILL DEFEATED", text: `${bill.title} failed (${vote.yesPct}% Aye).` });
          statusBanner = `Defeated: ${bill.title} (${vote.yesPct}% Aye)`;
        }
        await storageSet(appState); renderPanel();
      });
    });

    body.querySelectorAll(".nsgov-eo-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const bill = findBillById(gov, btn.dataset.billId);
        if (!bill) return;
        applyBillEffects(gov, bill);
        gov.sim.stability = Math.max(5, gov.sim.stability - 5.0);
        gov.sim.approval = Math.max(5, gov.sim.approval - 2.0);
        checkNoConfidenceTrigger(gov);
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "EXECUTIVE ORDER", text: `${gov.headOfGovTitle} enacted ${bill.title} by Executive Order (-5% Stability).` });
        statusBanner = `Executive Order issued: ${bill.title}`;
        await storageSet(appState); renderPanel();
      });
    });

    body.querySelectorAll(".nsgov-repeal-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.billId, bill = findBillById(gov, id);
        gov.enactedLaws = gov.enactedLaws.filter((x) => x !== id);
        if (bill) { gov.sim.approval = Math.max(5, Math.min(98, gov.sim.approval - bill.effects.approval * 0.5)); gov.sim.growthPct -= bill.effects.gdpGrowthDelta; }
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "LAW REPEALED", text: `${gov.legislatureTitle} repealed ${bill ? bill.title : id}.` });
        statusBanner = `Repealed: ${bill ? bill.title : id}`;
        await storageSet(appState); renderPanel();
      });
    });

    document.getElementById("nsgov-custom-bill-btn").addEventListener("click", async () => {
      const title = document.getElementById("nsgov-custom-bill-title").value.trim();
      if (!title) return;
      const compass = { econ: parseFloat(document.getElementById("nsgov-bill-econ").value) || 0, civil: parseFloat(document.getElementById("nsgov-bill-civil").value) || 0, authority: parseFloat(document.getElementById("nsgov-bill-auth").value) || 0 };
      const vote = simulateVoteOnTarget(gov, compass);
      const upper = gov.bicameralEnabled ? simulateUpperHouseVote(gov, compass, vote.yesPct) : null;
      gov.lastVoteReport = { title, yesPct: vote.yesPct, breakdown: vote.breakdown, upper };
      const passedBoth = vote.passed && (!upper || upper.passed);
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: passedBoth ? "CUSTOM LAW PASSED" : "CUSTOM BILL FAILED", text: `${title} (${vote.yesPct}% Lower${upper ? `, ${upper.yesPct}% Upper` : ""}).` });
      if (passedBoth) {
        gov.sim.approval = Math.min(98, gov.sim.approval + 1.5);
        gov.compass.econ = Math.max(-1, Math.min(1, gov.compass.econ * 0.9 + compass.econ * 0.1));
        gov.compass.civil = Math.max(-1, Math.min(1, gov.compass.civil * 0.9 + compass.civil * 0.1));
        gov.compass.authority = Math.max(-1, Math.min(1, gov.compass.authority * 0.9 + compass.authority * 0.1));
      }
      statusBanner = `${title}: ${passedBoth ? "PASSED" : "FAILED"}`;
      await storageSet(appState); renderPanel();
    });
  }

  async function advanceFiscalQuarter(gov, api, mult = 1.0, isAuto = false) {
    gov.sim.quarter += 1;
    gov.lastAutoQuarterAt = Date.now();
    const edu = gov.sim.budget.EDUCATION || 0, com = gov.sim.budget.COMMERCE || 0, health = gov.sim.budget.HEALTHCARE || 0, soc = gov.sim.budget.SOCIALEQUALITY || 0;
    const qGrowth = Math.max(-5, Math.min(7, 1.0 + (edu + com - 25) * 0.04 + (mult - 1.0) * 2.0 + (DOCTRINES[gov.doctrine]?.tradeBonus || 0) + Math.min(0.6, (gov.treaties?.length || 0) * 0.15) - (gov.sim.taxRate - 25) * 0.08 + gov.sim.growthPct * 0.2));
    gov.sim.gdp *= (1 + qGrowth / 100);

    let projectCost = 0;
    const remaining = [];
    for (const proj of (gov.activeProjects || [])) {
      proj.progress += 1;
      projectCost += gov.sim.gdp * (proj.costPct || 0.007);
      if (proj.progress >= proj.quarters) {
        gov.completedProjects.push(proj.id);
        gov.sim.growthPct += proj.reward.growth || 0;
        gov.sim.approval = Math.min(98, gov.sim.approval + (proj.reward.approval || 0));
        gov.sim.stability = Math.min(99, gov.sim.stability + (proj.reward.stability || 0));
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "PROJECT COMPLETE", text: `Completed ${proj.title}! (+${proj.reward.growth}% Growth, +${proj.reward.approval}% Approval)` });
        showEventPopupToast({ title: `Completed: ${proj.title}`, desc: `Granted permanent bonuses (+${proj.reward.growth}% Growth, +${proj.reward.approval}% Approval).` });
      } else {
        remaining.push(proj);
      }
    }
    gov.activeProjects = remaining;

    const balance = gov.sim.gdp * (gov.sim.taxRate / 100) * 0.25 - gov.sim.gdp * ((api?.publicsector || 35) / 100) * 0.25 * mult - projectCost;
    gov.sim.lastBalance = balance;
    gov.sim.debt = Math.max(0, gov.sim.debt - balance);
    gov.sim.approval = Math.max(5, Math.min(98, gov.sim.approval + qGrowth * 0.8 + (health + soc - 20) * 0.05 - Math.max(0, gov.sim.taxRate - 35) * 0.15));
    gov.sim.stability = Math.max(5, Math.min(99, gov.sim.stability + (qGrowth > 0 ? 0.5 : -1.2)));
    updateMinisterLoyalty(gov);

    if (gov.termLength > 0 && gov.nextElectionQuarter > 0 && gov.sim.quarter >= gov.nextElectionQuarter) {
      const res = runElection(gov, `Q${gov.sim.quarter} Scheduled Election`);
      showEventPopupToast({ title: `Scheduled Election (Q${gov.sim.quarter})`, desc: `${res.leader} formed the new coalition (${res.coal}/${res.chamberSize} seats, ${res.coalPct}%).` });
    }
    checkNoConfidenceTrigger(gov);

    gov.gazette.unshift({
      time: new Date().toLocaleTimeString(),
      type: isAuto ? `Q${gov.sim.quarter} AUTO-BUDGET` : `Q${gov.sim.quarter} BUDGET`,
      text: `Q${gov.sim.quarter}: GDP ${qGrowth >= 0 ? "+" : ""}${qGrowth.toFixed(2)}%, Balance ${formatMoney(balance, api?.currency || "")}, Approval ${gov.sim.approval.toFixed(1)}%.`
    });
    statusBanner = `${isAuto ? "Auto-" : ""}Q${gov.sim.quarter}: Growth ${qGrowth >= 0 ? "+" : ""}${qGrowth.toFixed(2)}% | Balance ${formatMoney(balance)}`;
    await storageSet(appState);
  }

  function renderBudgetTab(body, api, gov) {
    const rows = Object.entries(gov.sim.budget).sort((a, b) => b[1] - a[1]).map(([k, v]) => `
      <div class="nsgov-row"><span>${escapeHtml(k)}</span><div class="nsgov-slider-wrap"><input type="range" class="nsgov-ministry-range" data-ministry="${escapeHtml(k)}" min="0" max="50" step="0.5" value="${v}" /><strong>${v.toFixed(1)}%</strong></div></div>`
    ).join("");
    const sectorsHtml = api?.sectors && Object.keys(api.sectors).length
      ? Object.entries(api.sectors).map(([k, v]) => `<div class="nsgov-row"><span>${escapeHtml(k)}</span><strong>${v.toFixed(1)}%</strong></div>`).join("")
      : `<p class="nsgov-muted">Sync with NationStates API to view live economic sector mix.</p>`;

    const activeIds = new Set((gov.activeProjects || []).map((p) => p.id));
    const doneIds = new Set(gov.completedProjects || []);
    const megaprojectsHtml = MEGAPROJECTS.map((mp) => {
      const act = (gov.activeProjects || []).find((p) => p.id === mp.id);
      const done = doneIds.has(mp.id);
      return `
        <div class="nsgov-card" style="padding:8px;margin-top:6px;">
          <div class="nsgov-row"><strong>${escapeHtml(mp.title)}</strong><span class="nsgov-pill ${done ? "ok" : "muted"}">${done ? "Completed" : (act ? `${act.progress}/${mp.quarters} Qtrs` : `${mp.quarters} Qtrs`)}</span></div>
          <div class="nsgov-muted" style="margin:2px 0 6px;">${escapeHtml(mp.desc)} (${mp.ministry} • +15% Minister Loyalty)</div>
          ${!done && !act ? `<button type="button" class="nsgov-start-proj secondary" data-id="${mp.id}" ${activeIds.size >= 2 ? "disabled" : ""}>Commission Project</button>` : ""}
        </div>`;
    }).join("");

    const autoSec = gov.autoQuarterSec ?? 300;
    const secsLeft = autoSec > 0 ? Math.max(0, Math.ceil((autoSec * 1000 - (Date.now() - (gov.lastAutoQuarterAt || Date.now()))) / 1000)) : 0;
    const nextQText = autoSec > 0 ? `Next auto-quarter in ~${Math.floor(secsLeft / 60)}m ${secsLeft % 60}s` : "Auto-advance paused";

    body.innerHTML = `
      <div class="nsgov-grid-4">
        <div class="nsgov-stat"><div class="nsgov-k">Quarter</div><div class="nsgov-v">Q${gov.sim.quarter}</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Sim GDP</div><div class="nsgov-v small">${escapeHtml(formatMoney(gov.sim.gdp, api?.currency || ""))}</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Tax Rate</div><div class="nsgov-v">${gov.sim.taxRate.toFixed(1)}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">National Debt</div><div class="nsgov-v small">${escapeHtml(formatMoney(gov.sim.debt, api?.currency || ""))}</div></div>
      </div>
      <div class="nsgov-card">
        <h3>Fiscal Controls &amp; Auto-Progression</h3>
        <div class="nsgov-row"><span>Effective Tax Rate (%)</span><input id="nsgov-tax-input" type="number" min="0" max="100" step="0.5" value="${gov.sim.taxRate.toFixed(1)}" style="width:90px;" /></div>
        <div class="nsgov-row"><span>Fiscal Stance</span>
          <select id="nsgov-stance-select">
            <option value="0.9" ${(gov.sim.stance ?? 1.0) === 0.9 ? "selected" : ""}>Austerity (0.9x)</option>
            <option value="1.0" ${(gov.sim.stance ?? 1.0) === 1.0 ? "selected" : ""}>Balanced (1.0x)</option>
            <option value="1.15" ${(gov.sim.stance ?? 1.0) === 1.15 ? "selected" : ""}>Stimulus (1.15x)</option>
          </select>
        </div>
        <div class="nsgov-row"><span>Auto-Advance Quarters</span>
          <select id="nsgov-autoq-select">
            <option value="120" ${autoSec === 120 ? "selected" : ""}>Every 2 min</option>
            <option value="300" ${autoSec === 300 ? "selected" : ""}>Every 5 min</option>
            <option value="900" ${autoSec === 900 ? "selected" : ""}>Every 15 min</option>
            <option value="0" ${autoSec === 0 ? "selected" : ""}>Manual Only</option>
          </select>
        </div>
        <div class="nsgov-row" style="margin-top:4px;">
          <label style="flex-direction:row;align-items:center;margin:0;"><input id="nsgov-deex-chk" type="checkbox" ${gov.deexaggerate !== false ? "checked" : ""} /> De-exaggerate NS Stats (Real-World Scale)</label>
          <span class="nsgov-muted" style="margin:0;">${nextQText}</span>
        </div>
        <button id="nsgov-step-quarter" type="button" style="margin-top:8px;">Advance 1 Fiscal Quarter Now</button>
      </div>
      <div class="nsgov-card"><h3>National Megaprojects (Max 2 Active)</h3>${megaprojectsHtml}</div>
      <div class="nsgov-card"><h3>Cabinet Ministry Allocations</h3>${rows}</div>
      <div class="nsgov-card"><h3>Live NationStates Economic Sectors</h3>${sectorsHtml}</div>`;

    document.getElementById("nsgov-stance-select").addEventListener("change", async (e) => {
      gov.sim.stance = parseFloat(e.target.value) || 1.0;
      await storageSet(appState);
    });

    document.getElementById("nsgov-autoq-select").addEventListener("change", async (e) => {
      gov.autoQuarterSec = parseInt(e.target.value, 10) || 0;
      gov.lastAutoQuarterAt = Date.now();
      await storageSet(appState); renderPanel();
    });

    document.getElementById("nsgov-deex-chk").addEventListener("change", async (e) => {
      gov.deexaggerate = e.target.checked;
      if (api) {
        const prevGdp = Math.max(1, gov.sim.gdp);
        const newBase = getEffectiveStats(api, gov).gdp;
        gov.sim.debt = Math.round(gov.sim.debt * (newBase / prevGdp));
        gov.sim.gdp = newBase;
      }
      statusBanner = gov.deexaggerate ? "Switched to Real-World (De-exaggerated) Scale." : "Switched to Raw NationStates Scale.";
      await storageSet(appState); renderPanel();
    });

    body.querySelectorAll(".nsgov-start-proj").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if ((gov.activeProjects || []).length >= 2) return;
        const mp = MEGAPROJECTS.find((x) => x.id === btn.dataset.id);
        if (!mp) return;
        gov.activeProjects.push({ id: mp.id, title: mp.title, quarters: mp.quarters, progress: 0, costPct: mp.costPct, reward: mp.reward });
        (gov.ministers || []).forEach((m) => {
          if (m.ministry === mp.ministry) m.loyalty = Math.min(100, (m.loyalty ?? 82) + 15);
        });
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "MEGAPROJECT", text: `Commissioned ${mp.title} (${mp.quarters} quarters; +15% ${mp.ministry} Minister loyalty).` });
        statusBanner = `Commissioned ${mp.title} (+15% Minister Loyalty)!`;
        await storageSet(appState); renderPanel();
      });
    });

    body.querySelectorAll(".nsgov-ministry-range").forEach((inp) => {
      inp.addEventListener("change", async () => {
        gov.sim.budget[inp.dataset.ministry] = parseFloat(inp.value) || 0;
        normalizeGovBudget(gov);
        updateMinisterLoyalty(gov);
        await storageSet(appState); renderPanel();
      });
    });

    document.getElementById("nsgov-step-quarter").addEventListener("click", async () => {
      gov.sim.taxRate = Math.max(0, Math.min(100, parseFloat(document.getElementById("nsgov-tax-input").value) || 0));
      const mult = parseFloat(document.getElementById("nsgov-stance-select").value) || 1.0;
      gov.sim.stance = mult;
      await advanceFiscalQuarter(gov, api, mult, false);
      renderPanel();
    });
  }
  // === END OF PART 4 ===
  function renderDiplomacyTab(body, api, gov) {
    const dip = appState.diplomacyCache;
    const doctrineOpts = Object.entries(DOCTRINES).map(([k, v]) => `<option value="${k}" ${k === gov.doctrine ? "selected" : ""}>${escapeHtml(v.label)}</option>`).join("");
    const gaRec = dip?.ga?.active ? evaluateWAResolution(dip.ga, gov) : null;
    const scRec = dip?.sc?.active ? evaluateWAResolution(dip.sc, gov) : null;
    const treatiesHtml = (gov.treaties || []).length
      ? gov.treaties.map((t, idx) => `<div class="nsgov-row"><span><strong>${escapeHtml(t.nation)}</strong> (${escapeHtml(t.type)} • ${t.compat}% match)</span><button type="button" class="nsgov-del-treaty danger" data-idx="${idx}">Revoke</button></div>`).join("")
      : `<p class="nsgov-muted">No bilateral treaties signed yet.</p>`;

    body.innerHTML = `
      <div class="nsgov-card"><h3>Foreign Policy Doctrine</h3><div class="nsgov-row"><select id="nsgov-doctrine-select" style="flex:1;">${doctrineOpts}</select><button id="nsgov-save-doctrine" type="button">Set Doctrine</button></div></div>
      <div class="nsgov-card">
        <div class="nsgov-row"><h3 style="margin:0;">World Assembly &amp; Regional Government</h3><button id="nsgov-sync-dip" type="button">Sync WA &amp; Region</button></div>
        ${dip?.ga ? `<div class="nsgov-briefing"><strong>General Assembly:</strong> ${dip.ga.active ? `${escapeHtml(dip.ga.name)} (${escapeHtml(dip.ga.category)}) — Advises: <strong>VOTE ${gaRec.stance}</strong> (${gaRec.score}%)` : "No resolution at vote."}</div>` : `<p class="nsgov-muted">Click "Sync WA &amp; Region" to pull live World Assembly &amp; regional data.</p>`}
        ${dip?.sc ? `<div class="nsgov-briefing"><strong>Security Council:</strong> ${dip.sc.active ? `${escapeHtml(dip.sc.name)} (${escapeHtml(dip.sc.category)}) — Advises: <strong>VOTE ${scRec.stance}</strong> (${scRec.score}%)` : "No resolution at vote."}</div>` : ""}
        ${dip?.region ? `<hr style="border-color:#334155;margin:8px 0;" /><div class="nsgov-row"><span>Region / Nations</span><strong>${escapeHtml(dip.region.name)} (${escapeHtml(dip.region.numNations)})</strong></div><div class="nsgov-row"><span>WA Delegate / ${escapeHtml(dip.region.governorTitle)}</span><strong>${escapeHtml(dip.region.delegate)} / ${escapeHtml(dip.region.governor)}</strong></div><div class="nsgov-row"><span>Power / Embassies</span><strong>${escapeHtml(dip.region.power)} / ${dip.region.embassiesCount}</strong></div>${dip.region.pollTitle ? `<div class="nsgov-row"><span>Active Poll</span><strong>${escapeHtml(dip.region.pollTitle)}</strong></div>` : ""}${dip.region.officers.slice(0, 5).map((o) => `<div class="nsgov-row"><span class="nsgov-muted">${escapeHtml(o.nation)} (${escapeHtml(o.office)})</span><span class="nsgov-pill muted">${escapeHtml(o.authorities.join(", "))}</span></div>`).join("")}` : ""}
      </div>
      <div class="nsgov-card">
        <h3>Bilateral Treaties (Live Nation Lookup)</h3>
        <div class="nsgov-row" style="gap:6px;"><input id="nsgov-treaty-nation" type="text" placeholder="Partner nation..." style="flex:1;" /><select id="nsgov-treaty-type"><option value="Trade Pact">Trade Pact</option><option value="Mutual Defense">Mutual Defense</option><option value="Non-Aggression">Non-Aggression</option></select><button id="nsgov-sign-treaty" type="button">Propose</button></div>
        <div style="margin-top:8px;">${treatiesHtml}</div>
      </div>`;

    document.getElementById("nsgov-save-doctrine").addEventListener("click", async () => {
      gov.doctrine = document.getElementById("nsgov-doctrine-select").value;
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "FOREIGN POLICY", text: `Adopted doctrine: ${DOCTRINES[gov.doctrine].label}.` });
      statusBanner = `Doctrine set: ${DOCTRINES[gov.doctrine].label}`;
      await storageSet(appState); renderPanel();
    });
    document.getElementById("nsgov-sync-dip").addEventListener("click", async () => {
      statusBanner = "Fetching World Assembly & Region data..."; renderPanel();
      try { await fetchDiplomacySnapshot(api?.region || "", true); statusBanner = "Synced World Assembly & Region."; }
      catch (err) { statusBanner = `Diplomacy sync error: ${err.message}`; }
      renderPanel();
    });
    document.getElementById("nsgov-sign-treaty").addEventListener("click", async () => {
      const target = document.getElementById("nsgov-treaty-nation").value.trim(), tType = document.getElementById("nsgov-treaty-type").value;
      if (!target) return;
      try {
        statusBanner = `Contacting ${target}...`; renderPanel();
        const partner = await fetchNationFromAPI(target, false, null);
        const compat = Math.min(99, 60 + (api && partner.region === api.region ? 15 : 0) + Math.round(Math.random() * 20));
        gov.treaties.push({ nation: partner.fullname, id: partner.id, type: tType, compat });
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "TREATY SIGNED", text: `Signed ${tType} with ${partner.fullname} (${compat}% match).` });
        statusBanner = `Signed ${tType} with ${partner.fullname}`;
        await storageSet(appState);
      } catch (err) { statusBanner = `Treaty error: ${err.message}`; }
      renderPanel();
    });
    body.querySelectorAll(".nsgov-del-treaty").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const removed = gov.treaties.splice(Number(btn.dataset.idx), 1)[0];
        if (removed) gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "TREATY REVOKED", text: `Revoked ${removed.type} with ${removed.nation}.` });
        await storageSet(appState); renderPanel();
      });
    });
  }

  function renderBuilderTab(body, api, gov) {
    const options = Object.entries(GOV_ARCHETYPES).map(([k, v]) => `<option value="${k}" ${k === gov.archetypeKey ? "selected" : ""}>${escapeHtml(v.label)}</option>`).join("");
    const factionInputs = gov.factions.map((f, idx) => `
      <div class="nsgov-card" style="padding:8px;margin-top:6px;">
        <div class="nsgov-row" style="gap:6px;flex-wrap:wrap;">
          <input type="color" class="nsgov-fac-color" data-idx="${idx}" value="${escapeHtml(f.color || "#3b82f6")}" style="width:32px;height:28px;padding:0;border:none;" />
          <input type="text" class="nsgov-fac-name" data-idx="${idx}" value="${escapeHtml(f.name)}" style="flex:2;min-width:120px;" />
          <input type="number" class="nsgov-fac-seats" data-idx="${idx}" min="0" max="10000" value="${f.seats}" style="width:65px;" />
          <label style="font-size:11px;margin:0;flex-direction:row;align-items:center;"><input type="checkbox" class="nsgov-fac-gov" data-idx="${idx}" ${f.inGov ? "checked" : ""} /> Ruling</label>
          <label style="font-size:11px;margin:0;flex-direction:row;align-items:center;"><input type="checkbox" class="nsgov-fac-ally" data-idx="${idx}" ${f.allied ? "checked" : ""} /> Working Together</label>
          <button type="button" class="nsgov-fac-del danger" data-idx="${idx}">&times;</button>
        </div>
        <div class="nsgov-grid-3" style="margin-top:4px;">
          <label>Econ<input type="number" class="nsgov-fac-econ" data-idx="${idx}" step="0.1" min="-1" max="1" value="${f.econ}" /></label>
          <label>Civil<input type="number" class="nsgov-fac-civil" data-idx="${idx}" step="0.1" min="-1" max="1" value="${f.civil}" /></label>
          <label>Auth<input type="number" class="nsgov-fac-auth" data-idx="${idx}" step="0.1" min="-1" max="1" value="${f.authority}" /></label>
        </div>
      </div>`).join("");

    const ministerInputs = (gov.ministers || []).map((m, idx) => `
      <div class="nsgov-card" style="padding:8px;margin-top:6px;">
        <div class="nsgov-row" style="gap:6px;">
          <input type="text" class="nsgov-min-role" data-idx="${idx}" value="${escapeHtml(m.role)}" placeholder="Title / Portfolio" style="flex:1;" />
          <input type="text" class="nsgov-min-holder" data-idx="${idx}" value="${escapeHtml(m.holder)}" placeholder="Minister Name" style="flex:1;" />
          <button type="button" class="nsgov-min-del danger" data-idx="${idx}">&times;</button>
        </div>
        <div class="nsgov-row" style="gap:6px;margin-top:4px;">
          <select class="nsgov-min-dept" data-idx="${idx}" style="flex:1;">
            ${MINISTRIES.map((dept) => `<option value="${dept}" ${dept === m.ministry ? "selected" : ""}>${dept}</option>`).join("")}
          </select>
          <input type="text" class="nsgov-min-party" data-idx="${idx}" value="${escapeHtml(m.faction)}" placeholder="Party" style="flex:1;" />
        </div>
      </div>`).join("");

    const uc = gov.upperHouseCompass || { econ: 0.2, civil: -0.2, authority: 0.3 };

    body.innerHTML = `
      <div class="nsgov-card"><h3>Choose Your Style of Government</h3><label>Template<select id="nsgov-arch-select">${options}</select></label><button id="nsgov-apply-template" type="button" style="margin-top:8px;">Apply Template (Resets Factions &amp; Ministers)</button></div>
      <div class="nsgov-card">
        <h3>Government Institutions &amp; Constitutional Rules</h3>
        <label>Official Name<input id="nsgov-ed-name" type="text" value="${escapeHtml(gov.customName)}" /></label>
        <div class="nsgov-grid-2">
          <label>National Motto<input id="nsgov-ed-motto" type="text" value="${escapeHtml(gov.motto || "")}" placeholder="e.g. Unity &amp; Faith" /></label>
          <label>State Pillar / Creed<input id="nsgov-ed-creed" type="text" value="${escapeHtml(gov.stateCreed || "")}" placeholder="e.g. Secular Republic" /></label>
        </div>
        <label>Head of State<div class="nsgov-row" style="gap:6px;"><input id="nsgov-ed-host" type="text" value="${escapeHtml(gov.headOfStateTitle)}" /><input id="nsgov-ed-hosn" type="text" value="${escapeHtml(gov.headOfStateName)}" /></div></label>
        <label>Head of Government<div class="nsgov-row" style="gap:6px;"><input id="nsgov-ed-hogt" type="text" value="${escapeHtml(gov.headOfGovTitle)}" /><input id="nsgov-ed-hogn" type="text" value="${escapeHtml(gov.headOfGovName)}" /></div></label>
        <label>Lower House / Judiciary<div class="nsgov-row" style="gap:6px;"><input id="nsgov-ed-leg" type="text" value="${escapeHtml(gov.legislatureTitle)}" /><input id="nsgov-ed-jud" type="text" value="${escapeHtml(gov.judiciaryTitle)}" /></div></label>
        <div class="nsgov-grid-2">
          <label>Chamber Seating Layout
            <select id="nsgov-ed-hemi">
              <option value="semicircle" ${(gov.hemicycleStyle || "semicircle") === "semicircle" ? "selected" : ""}>Semicircle (US Congress / EU)</option>
              <option value="westminster" ${gov.hemicycleStyle === "westminster" ? "selected" : ""}>Westminster (Opposing Benches)</option>
              <option value="horseshoe" ${gov.hemicycleStyle === "horseshoe" ? "selected" : ""}>Horseshoe (U-Shape)</option>
              <option value="grid" ${gov.hemicycleStyle === "grid" ? "selected" : ""}>Assembly Hall (Block Grid)</option>
            </select>
          </label>
          <label>Scheduled Election Cycle
            <select id="nsgov-ed-term">
              <option value="4" ${gov.termLength === 4 ? "selected" : ""}>Every 4 Quarters</option>
              <option value="8" ${gov.termLength === 8 ? "selected" : ""}>Every 8 Quarters (2 Years)</option>
              <option value="16" ${gov.termLength === 16 ? "selected" : ""}>Every 16 Quarters (4 Years)</option>
              <option value="0" ${gov.termLength === 0 ? "selected" : ""}>Manual Elections Only</option>
            </select>
          </label>
        </div>
        <div class="nsgov-grid-3" style="margin-top:6px;">
          <label>Lower Pass %<input id="nsgov-ed-thresh" type="number" min="25" max="75" value="${gov.thresholdPct ?? 50}" /></label>
          <label>Veto Override %<input id="nsgov-ed-vetopct" type="number" min="51" max="85" value="${gov.vetoOverridePct || 67}" /></label>
          <label>Judicial Review
            <select id="nsgov-ed-jr">
              <option value="active" ${(gov.judicialReview || "active") === "active" ? "selected" : ""}>Active Strike-Down</option>
              <option value="none" ${gov.judicialReview === "none" ? "selected" : ""}>Disabled</option>
            </select>
          </label>
        </div>
        <div class="nsgov-row" style="margin-top:8px;flex-wrap:wrap;">
          <label style="flex-direction:row;align-items:center;margin:0;"><input id="nsgov-ed-decree" type="checkbox" ${gov.decreeMode ? "checked" : ""} /> Executive Decree Mode</label>
          <label style="flex-direction:row;align-items:center;margin:0;"><input id="nsgov-ed-veto" type="checkbox" ${gov.vetoEnabled ? "checked" : ""} /> Head of State Veto Power</label>
        </div>
        <div class="nsgov-grid-3" style="margin-top:8px;">
          <label>Gov Econ<input id="nsgov-ed-econ" type="number" step="0.1" min="-1" max="1" value="${gov.compass.econ}" /></label>
          <label>Gov Civil<input id="nsgov-ed-civil" type="number" step="0.1" min="-1" max="1" value="${gov.compass.civil}" /></label>
          <label>Gov Auth<input id="nsgov-ed-auth" type="number" step="0.1" min="-1" max="1" value="${gov.compass.authority}" /></label>
        </div>
      </div>
      <div class="nsgov-card">
        <h3>Upper House Customization</h3>
        <label style="flex-direction:row;align-items:center;margin:0 0 6px;"><input id="nsgov-ed-bicameral" type="checkbox" ${gov.bicameralEnabled ? "checked" : ""} /> Enable Bicameral Upper House</label>
        <div class="nsgov-row" style="gap:6px;">
          <input id="nsgov-ed-upper-title" type="text" value="${escapeHtml(gov.upperHouseTitle)}" placeholder="Upper House Name" style="flex:2;" />
          <input id="nsgov-ed-upper-seats" type="number" min="1" max="5000" value="${gov.upperHouseSeats || 100}" placeholder="Seats" style="flex:1;" />
        </div>
        <div class="nsgov-grid-3" style="margin-top:6px;">
          <label>Selection Mode
            <select id="nsgov-ed-upper-mode">
              <option value="appointed" ${gov.upperHouseMode === "appointed" ? "selected" : ""}>Appointed / Peers</option>
              <option value="regional_senate" ${gov.upperHouseMode === "regional_senate" ? "selected" : ""}>Elected Senate</option>
            </select>
          </label>
          <label>Chamber Power
            <select id="nsgov-ed-upper-power">
              <option value="coequal" ${(gov.upperHousePower || "coequal") === "coequal" ? "selected" : ""}>Co-Equal Veto</option>
              <option value="suspensive" ${gov.upperHousePower === "suspensive" ? "selected" : ""}>Suspensive Delay</option>
              <option value="advisory" ${gov.upperHousePower === "advisory" ? "selected" : ""}>Advisory Only</option>
            </select>
          </label>
          <label>Override %<input id="nsgov-ed-upper-ov" type="number" min="51" max="85" value="${gov.upperHouseOverridePct || 67}" /></label>
        </div>
        <div class="nsgov-grid-3" style="margin-top:6px;">
          <label>Upper Econ<input id="nsgov-ed-uecon" type="number" step="0.1" min="-1" max="1" value="${uc.econ}" /></label>
          <label>Upper Civil<input id="nsgov-ed-ucivil" type="number" step="0.1" min="-1" max="1" value="${uc.civil}" /></label>
          <label>Upper Auth<input id="nsgov-ed-uauth" type="number" step="0.1" min="-1" max="1" value="${uc.authority}" /></label>
        </div>
      </div>
      <div class="nsgov-card"><div class="nsgov-row"><h3 style="margin:0;">Cabinet Ministers (Saved Per Nation)</h3><button id="nsgov-add-minister" type="button">+ Add Minister</button></div>${ministerInputs}</div>
      <div class="nsgov-card"><div class="nsgov-row"><h3 style="margin:0;">Parties / Factions</h3><button id="nsgov-add-faction" type="button">+ Add Party</button></div>${factionInputs}<button id="nsgov-save-builder" type="button" style="margin-top:10px;">Save Custom Government</button></div>
      <div class="nsgov-card"><h3>Backup / Share Constitution (JSON)</h3><textarea id="nsgov-json-box" rows="3" placeholder="Paste JSON here to import..."></textarea><div class="nsgov-btn-group"><button id="nsgov-export-json" type="button" class="secondary">Export JSON</button><button id="nsgov-import-json" type="button">Import JSON</button></div></div>`;

    document.getElementById("nsgov-ed-hemi").addEventListener("change", async (e) => {
      gov.hemicycleStyle = e.target.value;
      statusBanner = `Chamber layout set to ${gov.hemicycleStyle}.`;
      await storageSet(appState); renderPanel(); injectPageAdvisors();
    });
    document.getElementById("nsgov-apply-template").addEventListener("click", async () => {
      const fresh = createDefaultGovConfig(gov.nationId, document.getElementById("nsgov-arch-select").value, api);
      fresh.enactedLaws = gov.enactedLaws; fresh.treaties = gov.treaties;
      fresh.gazette = [{ time: new Date().toLocaleTimeString(), type: "CONSTITUTION", text: `Reformed into ${fresh.customName}.` }, ...gov.gazette];
      appState.nations[gov.nationId].gov = fresh;
      refreshSessionBills(fresh);
      statusBanner = `Reformed into ${fresh.customName}`;
      await storageSet(appState); renderPanel(); injectPageAdvisors();
    });
    document.getElementById("nsgov-add-minister").addEventListener("click", async () => {
      gov.ministers.push({ role: "Minister of State", ministry: "ADMINISTRATION", holder: "New Minister", faction: gov.factions[0]?.name || "Independent", loyalty: 82 });
      await storageSet(appState); renderPanel();
    });
    body.querySelectorAll(".nsgov-min-del").forEach((btn) => {
      btn.addEventListener("click", async () => { gov.ministers.splice(Number(btn.dataset.idx), 1); await storageSet(appState); renderPanel(); });
    });
    document.getElementById("nsgov-add-faction").addEventListener("click", async () => {
      gov.factions.push({ name: "New Civic Party", seats: 10, color: "#14b8a6", econ: 0, civil: 0.2, authority: 0, inGov: false, allied: false });
      await storageSet(appState); renderPanel();
    });
    body.querySelectorAll(".nsgov-fac-del").forEach((btn) => {
      btn.addEventListener("click", async () => { if (gov.factions.length > 1) { gov.factions.splice(Number(btn.dataset.idx), 1); await storageSet(appState); renderPanel(); } });
    });
    document.getElementById("nsgov-save-builder").addEventListener("click", async () => {
      gov.customName = document.getElementById("nsgov-ed-name").value.trim() || gov.customName;
      gov.motto = document.getElementById("nsgov-ed-motto").value.trim();
      gov.stateCreed = document.getElementById("nsgov-ed-creed").value.trim();
      gov.headOfStateTitle = document.getElementById("nsgov-ed-host").value.trim() || gov.headOfStateTitle;
      gov.headOfStateName = document.getElementById("nsgov-ed-hosn").value.trim() || gov.headOfStateName;
      gov.headOfGovTitle = document.getElementById("nsgov-ed-hogt").value.trim() || gov.headOfGovTitle;
      gov.headOfGovName = document.getElementById("nsgov-ed-hogn").value.trim() || gov.headOfGovName;
      gov.legislatureTitle = document.getElementById("nsgov-ed-leg").value.trim() || gov.legislatureTitle;
      gov.judiciaryTitle = document.getElementById("nsgov-ed-jud").value.trim() || gov.judiciaryTitle;
      gov.hemicycleStyle = document.getElementById("nsgov-ed-hemi").value;
      gov.termLength = parseInt(document.getElementById("nsgov-ed-term").value, 10) || 0;
      gov.nextElectionQuarter = gov.termLength > 0 ? gov.sim.quarter + gov.termLength : 0;
      gov.thresholdPct = Math.max(25, Math.min(75, parseInt(document.getElementById("nsgov-ed-thresh").value, 10) || 50));
      gov.vetoOverridePct = Math.max(51, Math.min(85, parseInt(document.getElementById("nsgov-ed-vetopct").value, 10) || 67));
      gov.judicialReview = document.getElementById("nsgov-ed-jr").value;
      gov.decreeMode = document.getElementById("nsgov-ed-decree").checked;
      gov.vetoEnabled = document.getElementById("nsgov-ed-veto").checked;
      gov.bicameralEnabled = document.getElementById("nsgov-ed-bicameral").checked;
      gov.upperHouseTitle = document.getElementById("nsgov-ed-upper-title").value.trim() || gov.upperHouseTitle;
      gov.upperHouseSeats = Math.max(1, parseInt(document.getElementById("nsgov-ed-upper-seats").value, 10) || 100);
      gov.upperHouseMode = document.getElementById("nsgov-ed-upper-mode").value;
      gov.upperHousePower = document.getElementById("nsgov-ed-upper-power").value;
      gov.upperHouseOverridePct = Math.max(51, Math.min(85, parseInt(document.getElementById("nsgov-ed-upper-ov").value, 10) || 67));
      gov.upperHouseCompass = {
        econ: Math.max(-1, Math.min(1, parseFloat(document.getElementById("nsgov-ed-uecon").value) || 0)),
        civil: Math.max(-1, Math.min(1, parseFloat(document.getElementById("nsgov-ed-ucivil").value) || 0)),
        authority: Math.max(-1, Math.min(1, parseFloat(document.getElementById("nsgov-ed-uauth").value) || 0))
      };
      gov.compass = {
        econ: Math.max(-1, Math.min(1, parseFloat(document.getElementById("nsgov-ed-econ").value) || 0)),
        civil: Math.max(-1, Math.min(1, parseFloat(document.getElementById("nsgov-ed-civil").value) || 0)),
        authority: Math.max(-1, Math.min(1, parseFloat(document.getElementById("nsgov-ed-auth").value) || 0))
      };
      body.querySelectorAll(".nsgov-min-role").forEach((el) => { const i = Number(el.dataset.idx); gov.ministers[i].role = el.value.trim() || gov.ministers[i].role; });
      body.querySelectorAll(".nsgov-min-holder").forEach((el) => { const i = Number(el.dataset.idx); gov.ministers[i].holder = el.value.trim() || gov.ministers[i].holder; });
      body.querySelectorAll(".nsgov-min-dept").forEach((el) => { gov.ministers[Number(el.dataset.idx)].ministry = el.value; });
      body.querySelectorAll(".nsgov-min-party").forEach((el) => { const i = Number(el.dataset.idx); gov.ministers[i].faction = el.value.trim() || gov.ministers[i].faction; });
      body.querySelectorAll(".nsgov-fac-color").forEach((el) => { gov.factions[Number(el.dataset.idx)].color = el.value; });
      body.querySelectorAll(".nsgov-fac-name").forEach((el) => { const i = Number(el.dataset.idx); gov.factions[i].name = el.value.trim() || gov.factions[i].name; });
      body.querySelectorAll(".nsgov-fac-seats").forEach((el) => { gov.factions[Number(el.dataset.idx)].seats = Math.max(0, parseInt(el.value, 10) || 0); });
      body.querySelectorAll(".nsgov-fac-gov").forEach((el) => { gov.factions[Number(el.dataset.idx)].inGov = el.checked; });
      body.querySelectorAll(".nsgov-fac-ally").forEach((el) => { gov.factions[Number(el.dataset.idx)].allied = el.checked; });
      body.querySelectorAll(".nsgov-fac-econ").forEach((el) => { gov.factions[Number(el.dataset.idx)].econ = parseFloat(el.value) || 0; });
      body.querySelectorAll(".nsgov-fac-civil").forEach((el) => { gov.factions[Number(el.dataset.idx)].civil = parseFloat(el.value) || 0; });
      body.querySelectorAll(".nsgov-fac-auth").forEach((el) => { gov.factions[Number(el.dataset.idx)].authority = parseFloat(el.value) || 0; });
      refreshSessionBills(gov);
      statusBanner = "Saved custom government, upper house, ministers, & parties for " + gov.nationId + ".";
      await storageSet(appState); renderPanel(); injectPageAdvisors();
    });
    document.getElementById("nsgov-export-json").addEventListener("click", () => {
      document.getElementById("nsgov-json-box").value = JSON.stringify(gov, null, 2);
      statusBanner = "Exported JSON."; document.getElementById("nsgov-status").textContent = statusBanner;
    });
    document.getElementById("nsgov-import-json").addEventListener("click", async () => {
      try {
        const parsed = JSON.parse(document.getElementById("nsgov-json-box").value);
        parsed.nationId = gov.nationId;
        appState.nations[gov.nationId].gov = ensureGovDefaults(parsed);
        refreshSessionBills(appState.nations[gov.nationId].gov);
        statusBanner = "Imported custom government JSON!";
        await storageSet(appState); renderPanel(); injectPageAdvisors();
      } catch { statusBanner = "Invalid JSON in import box."; document.getElementById("nsgov-status").textContent = statusBanner; }
    });
  }
  // === END OF PART 5 ===
  function renderGazetteTab(body, gov) {
    if (!gov.gazette.length) { body.innerHTML = `<div class="nsgov-card"><p>No records logged yet.</p></div>`; return; }
    body.innerHTML = `<div class="nsgov-row"><span class="nsgov-muted">Latest ${Math.min(40, gov.gazette.length)} records</span><button id="nsgov-clear-gazette" type="button" class="nsgov-btn secondary">Clear Log</button></div>` +
      gov.gazette.slice(0, 40).map((e) => `<div class="nsgov-card"><div class="nsgov-row"><span class="nsgov-pill">${escapeHtml(e.type)}</span><span class="nsgov-muted">${escapeHtml(e.time)}</span></div><p style="margin:6px 0 0;">${escapeHtml(e.text)}</p></div>`).join("");
    document.getElementById("nsgov-clear-gazette").addEventListener("click", async () => { gov.gazette = []; await storageSet(appState); renderPanel(); });
  }

  function showEventPopupToast(evt) {
    if (!evt) return;
    let toast = document.getElementById("nsgov-toast");
    if (!toast) { toast = document.createElement("div"); toast.id = "nsgov-toast"; document.body.appendChild(toast); }
    toast.classList.remove("nsgov-hidden");
    toast.innerHTML = `
      <div class="nsgov-toast-title">&#9888; ${escapeHtml(evt.title)}</div>
      <div>${escapeHtml(evt.desc)}</div>
      <div class="nsgov-toast-actions">
        <button type="button" id="nsgov-toast-open">Open Panel</button>
        <button type="button" id="nsgov-toast-dismiss" class="secondary">Dismiss</button>
      </div>`;
    document.getElementById("nsgov-toast-open").addEventListener("click", () => {
      toast.classList.add("nsgov-hidden");
      document.getElementById("nsgov-drawer")?.classList.remove("nsgov-hidden");
      currentTab = "overview";
      renderPanel();
    });
    document.getElementById("nsgov-toast-dismiss").addEventListener("click", () => toast.classList.add("nsgov-hidden"));
  }

  function recordPendingIssueChoice(nationId, issueTitle, optionText) {
    try {
      localStorage.setItem(PENDING_ISSUE_KEY, JSON.stringify({ nationId, issueTitle, optionText, ts: Date.now() }));
    } catch {}
  }

  async function processPendingIssueEvent() {
    let raw = null;
    try { raw = localStorage.getItem(PENDING_ISSUE_KEY); } catch {}
    if (!raw) return;
    try { localStorage.removeItem(PENDING_ISSUE_KEY); } catch {}

    let pending;
    try { pending = JSON.parse(raw); } catch { return; }
    if (!pending || Date.now() - (pending.ts || 0) > 5 * 60 * 1000) return;

    const targetId = normalizeNationId(pending.nationId || appState.activeNation);
    if (!targetId) return;
    if (!appState.nations[targetId]) appState.nations[targetId] = { api: null, gov: createDefaultGovConfig(targetId) };
    const bundle = appState.nations[targetId];
    bundle.gov = ensureGovDefaults(bundle.gov);

    const evt = buildEventFromAnsweredIssue(pending.issueTitle, pending.optionText, bundle.gov, bundle.api);
    bundle.gov.activeCrisis = evt;
    bundle.gov.gazette.unshift({
      time: new Date().toLocaleTimeString(),
      type: "ISSUE AFTERMATH",
      text: `Answered "${pending.issueTitle}" -> Triggered event: ${evt.title}`
    });
    statusBanner = `Issue aftermath event: ${evt.title}`;
    await storageSet(appState);

    if (normalizeNationId(appState.activeNation) === targetId) {
      renderPanel();
      showEventPopupToast(evt);
    }
  }

  async function renderNationTabWidgets(gov, api) {
    const tabMatch = window.location.href.match(/(?:detail=|page=)(people|government|economy)\b/i);
    if (!tabMatch) return;
    const tabName = tabMatch[1].toLowerCase();
    const contentHost = document.querySelector("#content") || document.body;
    const urlNationMatch = window.location.href.match(/nation=([a-zA-Z0-9_-]+)/i);
    const pageNationId = urlNationMatch ? normalizeNationId(urlNationMatch[1]) : gov.nationId;

    if (pageNationId && pageNationId !== normalizeNationId(gov.nationId) && !appState.nations[pageNationId]) {
      const box = document.createElement("div");
      box.className = "nsgov-page-panel";
      box.innerHTML = `
        <div class="nsgov-row">
          <strong>&#127760; Foreign Ministry Dossier (${escapeHtml(gov.customName)})</strong>
          <span class="nsgov-pill muted">${escapeHtml(tabName.toUpperCase())} TAB</span>
        </div>
        <div id="nsgov-foreign-info" class="nsgov-muted" style="margin:6px 0;">Inspecting ${escapeHtml(pageNationId)}...</div>
        <div class="nsgov-btn-group">
          <button type="button" class="nsgov-foreign-treaty" data-type="Trade Pact">Sign Trade Pact</button>
          <button type="button" class="nsgov-foreign-treaty secondary" data-type="Mutual Defense">Sign Mutual Defense</button>
          <button type="button" class="nsgov-foreign-treaty secondary" data-type="Non-Aggression">Sign Non-Aggression</button>
        </div>`;
      contentHost.prepend(box);

      let partnerApi = null;
      try {
        partnerApi = await fetchNationFromAPI(pageNationId, false, null);
        const st = getEffectiveStats(partnerApi, gov);
        const infoEl = document.getElementById("nsgov-foreign-info");
        if (infoEl) infoEl.textContent = `${partnerApi.fullname} (${partnerApi.category}) • Region: ${partnerApi.region} • Pop: ${st.popM}M • GDP: ${formatMoney(st.gdp, partnerApi.currency)}`;
      } catch {}

      box.querySelectorAll(".nsgov-foreign-treaty").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const tType = btn.dataset.type, pName = partnerApi?.fullname || pageNationId;
          const compat = Math.min(99, 60 + (api && partnerApi && partnerApi.region === api.region ? 15 : 0) + Math.round(Math.random() * 20));
          gov.treaties.push({ nation: pName, id: pageNationId, type: tType, compat });
          gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "TREATY SIGNED", text: `Signed ${tType} with ${pName} (${compat}% match).` });
          statusBanner = `Signed ${tType} with ${pName}!`;
          await storageSet(appState); renderPanel();
          btn.textContent = `Signed ${tType} ✓`; btn.disabled = true;
        });
      });
      return;
    }

    const targetBundle = appState.nations[pageNationId] || { api, gov };
    const tGov = ensureGovDefaults(targetBundle.gov);
    const tApi = targetBundle.api || api;
    const st = getEffectiveStats(tApi, tGov);

    const box = document.createElement("div");
    box.className = "nsgov-page-panel";

    if (tabName === "people") {
      const socialMins = (tGov.ministers || []).filter((m) => ["HEALTHCARE", "EDUCATION", "SOCIALEQUALITY", "SPIRITUALITY"].includes(m.ministry));
      const minBadges = socialMins.map((m) => `<span class="nsgov-pill ${m.loyalty < 35 ? "warn" : "muted"}">${escapeHtml(m.role)}: ${escapeHtml(m.holder)} (${m.loyalty ?? 82}%)</span>`).join(" ");
      box.innerHTML = `
        <div class="nsgov-row">
          <strong>&#128101; People &amp; Social Cabinet (${escapeHtml(tGov.customName)})</strong>
          <span>Approval: <strong>${tGov.sim.approval.toFixed(1)}%</strong> &bull; Stability: <strong>${tGov.sim.stability.toFixed(1)}%</strong></span>
        </div>
        ${st ? `<div class="nsgov-muted" style="margin:4px 0;">${st.scaled ? "Real-World Scale" : "NS Raw"} Population: <strong>${st.popM.toLocaleString()}M</strong> &bull; Wealth Gap: <strong>${st.gapRatio}x</strong> &bull; Freedoms: ${escapeHtml(tApi.freedoms.civil)} / ${escapeHtml(tApi.freedoms.political)}</div>` : ""}
        <div style="margin:6px 0;display:flex;flex-wrap:wrap;gap:4px;">${minBadges || `<span class="nsgov-muted">No social ministers assigned.</span>`}</div>
        <div class="nsgov-btn-group">
          <button type="button" id="nsgov-tab-address">Deliver National Address (+Loyalty)</button>
          <button type="button" id="nsgov-tab-boost-health" class="secondary">Boost Healthcare (+2%)</button>
          <button type="button" id="nsgov-tab-boost-edu" class="secondary">Boost Education (+2%)</button>
          <button type="button" id="nsgov-tab-open-cab" class="secondary">Open Full Cabinet</button>
        </div>`;
      contentHost.prepend(box);

      document.getElementById("nsgov-tab-address").addEventListener("click", async () => {
        if (!(await guardAction(tGov.nationId, "address", "National address", "", true))) return;
        tGov.sim.approval = Math.min(98, tGov.sim.approval + 1.5);
        tGov.sim.stability = Math.min(98, tGov.sim.stability + 2.0);
        boostAllMinistersLoyalty(tGov, 3);
        tGov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "STATE ADDRESS", text: `${tGov.headOfGovTitle} delivered address (+1.5% Approval, +2% Stability, +3% Loyalty).` });
        await storageSet(appState); renderPanel(); injectPageAdvisors();
      });
      document.getElementById("nsgov-tab-boost-health").addEventListener("click", async () => {
        if (!(await guardAction(tGov.nationId, "boostHealth", "Healthcare boost", "", true))) return;
        tGov.sim.budget.HEALTHCARE = (tGov.sim.budget.HEALTHCARE || 10) + 2;
        normalizeGovBudget(tGov); updateMinisterLoyalty(tGov);
        await storageSet(appState); renderPanel(); injectPageAdvisors();
      });
      document.getElementById("nsgov-tab-boost-edu").addEventListener("click", async () => {
        if (!(await guardAction(tGov.nationId, "boostEdu", "Education boost", "", true))) return;
        tGov.sim.budget.EDUCATION = (tGov.sim.budget.EDUCATION || 10) + 2;
        normalizeGovBudget(tGov); updateMinisterLoyalty(tGov);
        await storageSet(appState); renderPanel(); injectPageAdvisors();
      });
      document.getElementById("nsgov-tab-open-cab").addEventListener("click", () => {
        document.getElementById("nsgov-drawer")?.classList.remove("nsgov-hidden");
        currentTab = "overview"; renderPanel();
      });
    } else if (tabName === "government") {
      const coalSeats = tGov.factions.filter((f) => f.inGov).reduce((s, f) => s + Number(f.seats || 0), 0);
      const totSeats = tGov.factions.reduce((s, f) => s + Number(f.seats || 0), 0) || 100;
      const ruling = tGov.factions.filter((f) => f.inGov).map((f) => f.name).join(" + ") || "None";
      box.innerHTML = `
        <div class="nsgov-row">
          <strong>&#127963; Constitutional Government (${escapeHtml(tGov.customName)})</strong>
          <span>${tGov.bicameralEnabled ? `Bicameral (${escapeHtml(tGov.legislatureTitle)} &amp; ${escapeHtml(tGov.upperHouseTitle)})` : escapeHtml(tGov.legislatureTitle)}</span>
        </div>
        <div class="nsgov-row" style="align-items:flex-start;flex-wrap:wrap;margin-top:6px;">
          <div style="flex:1;min-width:220px;">
            ${tGov.motto ? `<div><em>"${escapeHtml(tGov.motto)}"</em></div>` : ""}
            <div><strong>${escapeHtml(tGov.headOfStateTitle)}:</strong> ${escapeHtml(tGov.headOfStateName)}</div>
            <div><strong>${escapeHtml(tGov.headOfGovTitle)}:</strong> ${escapeHtml(tGov.headOfGovName)}</div>
            <div><strong>Ruling Coalition (${Math.round((coalSeats / totSeats) * 100)}%):</strong> ${escapeHtml(ruling)}</div>
            <div><strong>Enacted Laws:</strong> ${tGov.enactedLaws.length} &bull; <strong>Next Election:</strong> ${tGov.termLength > 0 ? `Q${tGov.nextElectionQuarter}` : "Manual"}</div>
            ${tGov.noConfidencePending ? `<div style="color:#f87171;font-weight:700;margin-top:4px;">⚠️ No-Confidence Motion Pending!</div>` : ""}
          </div>
          <div style="min-width:210px;">${buildHemicycleSVG(tGov)}</div>
        </div>
        <div class="nsgov-btn-group">
          <button type="button" id="nsgov-tab-leg">Open Legislature &amp; Bills</button>
          <button type="button" id="nsgov-tab-style" class="secondary">Edit Gov Style &amp; Ministers</button>
          <button type="button" id="nsgov-tab-snap" class="secondary">${tGov.decreeMode ? "Reorganize Council" : "Call Snap Election"}</button>
        </div>`;
      contentHost.prepend(box);

      document.getElementById("nsgov-tab-leg").addEventListener("click", () => {
        document.getElementById("nsgov-drawer")?.classList.remove("nsgov-hidden");
        currentTab = "legislature"; renderPanel();
      });
      document.getElementById("nsgov-tab-style").addEventListener("click", () => {
        document.getElementById("nsgov-drawer")?.classList.remove("nsgov-hidden");
        currentTab = "builder"; renderPanel();
      });
      document.getElementById("nsgov-tab-snap").addEventListener("click", async () => {
        if (!(await guardAction(tGov.nationId, "snapElection", tGov.decreeMode ? "Council reshuffle" : "Snap election", "", true))) return;
        const res = runElection(tGov, tGov.decreeMode ? "Council Reshuffle" : "Snap Election");
        statusBanner = `Election held: ${res.leader} leads (${res.coalPct}%)`;
        await storageSet(appState); renderPanel(); injectPageAdvisors();
      });
    } else if (tabName === "economy") {
      const cur = tApi?.currency || "";
      box.innerHTML = `
        <div class="nsgov-row">
          <strong>&#128202; Treasury &amp; Fiscal Simulator (Q${tGov.sim.quarter})</strong>
          <span>${tGov.deexaggerate !== false ? "Real-World Scale" : "NS Raw Scale"} &bull; Debt: <strong>${escapeHtml(formatMoney(tGov.sim.debt, cur))}</strong></span>
        </div>
        <div class="nsgov-muted" style="margin:4px 0;">
          Sim GDP: <strong>${escapeHtml(formatMoney(tGov.sim.gdp, cur))}</strong>
          ${st ? ` &bull; Per Capita: <strong>${escapeHtml(formatMoney(st.income))}</strong>` : ""}
          &bull; Active Megaprojects: <strong>${(tGov.activeProjects || []).length}/2</strong>
        </div>
        <div class="nsgov-row" style="flex-wrap:wrap;gap:8px;margin-top:6px;">
          <label style="flex-direction:row;align-items:center;gap:4px;margin:0;">Tax % <input id="nsgov-econ-tax" type="number" min="0" max="100" step="0.5" value="${tGov.sim.taxRate.toFixed(1)}" style="width:65px;" /></label>
          <select id="nsgov-econ-stance" style="padding:4px 6px;">
            <option value="0.9" ${(tGov.sim.stance ?? 1.0) === 0.9 ? "selected" : ""}>Austerity (0.9x)</option>
            <option value="1.0" ${(tGov.sim.stance ?? 1.0) === 1.0 ? "selected" : ""}>Balanced (1.0x)</option>
            <option value="1.15" ${(tGov.sim.stance ?? 1.0) === 1.15 ? "selected" : ""}>Stimulus (1.15x)</option>
          </select>
          <button type="button" id="nsgov-tab-stepq">Advance 1 Quarter</button>
          <button type="button" id="nsgov-tab-scale" class="secondary">${tGov.deexaggerate !== false ? "View Raw NS Scale" : "Use Real-World Scale"}</button>
          <button type="button" id="nsgov-tab-open-fis" class="secondary">Open Fiscal Sim</button>
        </div>`;
      contentHost.prepend(box);

      document.getElementById("nsgov-tab-stepq").addEventListener("click", async () => {
        tGov.sim.taxRate = Math.max(0, Math.min(100, parseFloat(document.getElementById("nsgov-econ-tax").value) || 0));
        const mult = parseFloat(document.getElementById("nsgov-econ-stance").value) || 1.0;
        tGov.sim.stance = mult;
        await advanceFiscalQuarter(tGov, tApi, mult, false);
        renderPanel(); injectPageAdvisors();
      });
      document.getElementById("nsgov-tab-scale").addEventListener("click", async () => {
        tGov.deexaggerate = !(tGov.deexaggerate !== false);
        if (tApi) {
          const prev = Math.max(1, tGov.sim.gdp);
          const next = getEffectiveStats(tApi, tGov).gdp;
          tGov.sim.debt = Math.round(tGov.sim.debt * (next / prev));
          tGov.sim.gdp = next;
        }
        await storageSet(appState); renderPanel(); injectPageAdvisors();
      });
      document.getElementById("nsgov-tab-open-fis").addEventListener("click", () => {
        document.getElementById("nsgov-drawer")?.classList.remove("nsgov-hidden");
        currentTab = "budget"; renderPanel();
      });
    }
  }

  function injectPageAdvisors() {
    document.querySelectorAll(".nsgov-issue-badge, .nsgov-issue-toolbar, .nsgov-page-panel").forEach((el) => el.remove());
    const bundle = getActiveBundle();
    if (!bundle) return;
    const { api, gov } = bundle;

    const choiceButtons = Array.from(document.querySelectorAll('button[name^="choice-"], input[type="submit"][name^="choice-"]')).filter((btn) => btn.name !== "choice--1");
    if (choiceButtons.length) {
      const issueTitle = (document.querySelector("#content h2, #content h1, .dilemma h2, .dpaper h2")?.textContent || "National Issue").trim();
      let bestBtn = null, bestScore = -1, bestAnalysis = null;

      for (const btn of choiceButtons) {
        const container = btn.closest("li") || btn.closest(".diloption") || btn.parentElement;
        if (!container) continue;
        const optText = (container.textContent || "").trim();
        const analysis = analyzeIssueOptionText(optText, gov);
        if (analysis.compositeScore > bestScore) { bestScore = analysis.compositeScore; bestBtn = btn; bestAnalysis = analysis; }

        btn.addEventListener("click", () => recordPendingIssueChoice(gov.nationId, issueTitle, optText));

        const ayes = analysis.vote.breakdown.filter((b) => b.supports).map((b) => b.name).join(", ") || "None";
        const badge = document.createElement("div");
        badge.className = "nsgov-issue-badge";
        const minText = analysis.matchedMinistries.length ? ` • Ministries: ${analysis.matchedMinistries.join(", ")}` : "";
        badge.innerHTML = `<div><strong>&#127963; ${escapeHtml(gov.customName)} Match: ${analysis.compositeScore}%</strong> <span>(${escapeHtml(gov.legislatureTitle)}: ${analysis.vote.yesPct}% Aye${escapeHtml(minText)})</span></div><div class="nsgov-muted" style="margin:2px 0 0;">Supported by: ${escapeHtml(ayes)}</div>`;
        container.appendChild(badge);
      }

      if (bestBtn && bestAnalysis) {
        const rawOptNum = parseInt(bestBtn.name.replace("choice-", ""), 10);
        const displayOptNum = Number.isNaN(rawOptNum) ? bestBtn.name : `#${rawOptNum + 1}`;
        const form = bestBtn.closest("form") || bestBtn.parentElement;
        const toolbar = document.createElement("div");
        toolbar.className = "nsgov-issue-toolbar";
        toolbar.innerHTML = `<div><strong>&#127963; Cabinet Recommendation (${escapeHtml(gov.customName)}):</strong> Option <code>${escapeHtml(displayOptNum)}</code> scored <strong>${bestScore}%</strong> (${bestAnalysis.vote.yesPct}% legislative support).</div><button type="button" id="nsgov-enact-rec-btn">Vote with Cabinet Recommendation</button>`;
        form.parentElement.insertBefore(toolbar, form);
        document.getElementById("nsgov-enact-rec-btn").addEventListener("click", () => { bestBtn.click(); });
      }
      return;
    }

    if (/(?:detail=|page=)(people|government|economy)\b/i.test(window.location.href)) {
      renderNationTabWidgets(gov, api);
      return;
    }

    const waForm = document.querySelector('form[action*="page=ga"], form[action*="page=sc"], form[action*="page=wa"]');
    const waHeading = document.querySelector("#content h1, #content h2");
    if (waForm && waHeading && /page=(wa|ga|sc)/i.test(window.location.href)) {
      const analysis = analyzeIssueOptionText((document.querySelector("#content")?.textContent || "").slice(0, 2500), gov);
      const toolbar = document.createElement("div");
      toolbar.className = "nsgov-issue-toolbar";
      toolbar.innerHTML = `<div><strong>&#127963; Foreign Ministry WA Recommendation (${escapeHtml(gov.customName)}):</strong> Vote <strong>${analysis.compositeScore >= 52 ? "FOR" : "AGAINST"}</strong> (${analysis.compositeScore}% match; ${analysis.vote.yesPct}% in ${escapeHtml(gov.legislatureTitle)}).</div>`;
      waForm.parentElement.insertBefore(toolbar, waForm);
    }
  }

  async function maybeAutoAdvanceQuarter() {
    const bundle = getActiveBundle();
    if (!bundle) return;
    const { api, gov } = bundle;
    const intervalSec = gov.autoQuarterSec ?? 300;
    if (intervalSec <= 0) return;
    const now = Date.now();
    if (!gov.lastAutoQuarterAt) {
      gov.lastAutoQuarterAt = now;
      await storageSet(appState);
      return;
    }
    if (now - gov.lastAutoQuarterAt < intervalSec * 1000) return;
    await advanceFiscalQuarter(gov, api, gov.sim.stance ?? 1.0, true);
    renderPanel();
    injectPageAdvisors();
  }

  async function init() {
    ensureShellDOM();
    appState = await storageGet();
    const detected = detectNationFromDOM();
    if (detected) { appState.activeNation = normalizeNationId(detected); await storageSet(appState); }
    renderPanel();
    injectPageAdvisors();
    await processPendingIssueEvent();
    if (appState.activeNation) await syncActiveNation(false);
    setTimeout(maybeAutoAdvanceQuarter, 5000);
    setInterval(maybeAutoAdvanceQuarter, 30000);
  }

  init();
})();
