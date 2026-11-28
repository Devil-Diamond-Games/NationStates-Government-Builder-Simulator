// ==UserScript==
// @name         NationStates Government Builder & Simulator
// @namespace    https://github.com/Devil-Diamond-Games/NationStates-Government-Builder-Simulator
// @version      2.0.0
// @description  Adds a persistent interactive government system, procedural legislature, fiscal simulator, factbook summarizer, and issue-linked events to NationStates.
// @match        https://www.nationstates.net/*
// @grant        none
// @run-at       document-idle
// @downloadURL  https://raw.githubusercontent.com/Devil-Diamond-Games/NationStates-Government-Builder-Simulator/main/ns-gov-builder.user.js
// @updateURL    https://raw.githubusercontent.com/Devil-Diamond-Games/NationStates-Government-Builder-Simulator/main/ns-gov-builder.user.js
// ==/UserScript==

(() => {
  if (!document.getElementById("nsgov-userstyle")) {
    const style = document.createElement("style");
    style.id = "nsgov-userstyle";
    style.textContent = `
#nsgov-root {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #e2e8f0;
}

#nsgov-launcher {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 99998;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #475569;
  border-radius: 999px;
  background: linear-gradient(135deg, #1e293b, #0f172a);
  color: #f8fafc;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
}

#nsgov-launcher:hover {
  border-color: #38bdf8;
  transform: translateY(-1px);
}

#nsgov-drawer {
  position: fixed;
  top: 18px;
  right: 18px;
  bottom: 70px;
  width: min(620px, calc(100vw - 32px));
  z-index: 99999;
  display: flex;
  flex-direction: column;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 12px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
  overflow: hidden;
}

#nsgov-drawer.nsgov-hidden {
  display: none;
}

.nsgov-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  background: #1e293b;
  border-bottom: 1px solid #334155;
}

.nsgov-title-wrap {
  display: flex;
  flex-direction: column;
}

.nsgov-sub {
  font-size: 11px;
  color: #94a3b8;
}

.nsgov-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nsgov-header-actions input {
  width: 125px;
  padding: 5px 8px;
  border-radius: 6px;
  border: 1px solid #475569;
  background: #0f172a;
  color: #f8fafc;
  font-size: 12px;
}

.nsgov-header-actions button,
.nsgov-card button,
.nsgov-issue-toolbar button,
.nsgov-btn {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #38bdf8;
  background: #0284c7;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.nsgov-btn.secondary,
.nsgov-card button.secondary {
  background: #334155;
  border-color: #475569;
}

.nsgov-btn.danger,
.nsgov-card button.danger {
  background: #991b1b;
  border-color: #ef4444;
}

.nsgov-btn.success,
.nsgov-card button.success {
  background: #15803d;
  border-color: #22c55e;
}

.nsgov-card button:disabled {
  background: #334155;
  border-color: #475569;
  color: #94a3b8;
  cursor: default;
}

#nsgov-close-btn,
#nsgov-sync-btn {
  background: #334155;
  border-color: #475569;
}

.nsgov-status {
  padding: 5px 14px;
  background: #0b1120;
  border-bottom: 1px solid #1e293b;
  font-size: 11px;
  color: #38bdf8;
}

.nsgov-tabs {
  display: flex;
  overflow-x: auto;
  background: #1e293b;
  border-bottom: 1px solid #334155;
}

.nsgov-tabs button {
  flex: 1;
  padding: 9px 8px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #94a3b8;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.nsgov-tabs button.active {
  color: #f8fafc;
  border-bottom-color: #38bdf8;
  background: rgba(56, 189, 248, 0.08);
}

.nsgov-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nsgov-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.nsgov-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.nsgov-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.nsgov-stat {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 8px 10px;
}

.nsgov-k {
  font-size: 11px;
  color: #94a3b8;
}

.nsgov-v {
  font-size: 15px;
  font-weight: 700;
  color: #f8fafc;
  margin-top: 2px;
}

.nsgov-v.small {
  font-size: 12px;
}

.nsgov-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 11px 12px;
  font-size: 12.5px;
}

.nsgov-card.alert {
  border-color: #f59e0b;
  background: rgba(245, 158, 11, 0.08);
}

.nsgov-card h3 {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: #f8fafc;
}

.nsgov-card label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11.5px;
  color: #cbd5e1;
  margin-top: 6px;
}

.nsgov-card input[type="text"],
.nsgov-card input[type="number"],
.nsgov-card select,
.nsgov-card textarea {
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid #475569;
  background: #0f172a;
  color: #f8fafc;
  font-size: 12px;
  font-family: inherit;
}

.nsgov-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  gap: 8px;
}

.nsgov-btn-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.nsgov-seatbar {
  display: flex;
  height: 12px;
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 8px;
  background: #0f172a;
}

.nsgov-dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-right: 6px;
}

.nsgov-pill {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  background: #0284c7;
  color: #fff;
}

.nsgov-pill.muted {
  background: #334155;
  color: #cbd5e1;
}

.nsgov-pill.ok {
  background: #15803d;
}

.nsgov-pill.warn {
  background: #b91c1c;
}

.nsgov-pill.gold {
  background: #b45309;
}

.nsgov-muted {
  color: #94a3b8;
  font-size: 11.5px;
  margin: 4px 0 8px;
}

.nsgov-slider-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nsgov-briefing {
  padding: 6px 8px;
  border-left: 3px solid #38bdf8;
  background: #0f172a;
  border-radius: 4px;
  margin-top: 6px;
  font-size: 12px;
}

.nsgov-briefing.warn {
  border-left-color: #f59e0b;
}

.nsgov-news-item {
  padding: 8px 10px;
  border-left: 3px solid #f59e0b;
  background: #0f172a;
  border-radius: 6px;
  margin-top: 6px;
}

.nsgov-news-head {
  font-weight: 700;
  color: #fbbf24;
  font-size: 12.5px;
}

.nsgov-news-meta {
  font-size: 10.5px;
  color: #94a3b8;
  margin: 2px 0 4px;
}

.nsgov-link-chip {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 6px;
  margin-top: 6px;
}

.nsgov-link-chip a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 600;
  font-size: 12px;
}

.nsgov-link-chip a:hover {
  text-decoration: underline;
}

.nsgov-issue-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
  padding: 10px 14px;
  background: #0f172a;
  color: #f8fafc;
  border: 1px solid #38bdf8;
  border-radius: 8px;
  font-size: 13px;
}

.nsgov-issue-badge {
  margin-top: 6px;
  padding: 6px 10px;
  border-left: 3px solid #38bdf8;
  background: rgba(15, 23, 42, 0.92);
  color: #e2e8f0;
  border-radius: 4px;
  font-size: 12px;
}

#nsgov-toast {
  position: fixed;
  right: 18px;
  bottom: 66px;
  width: min(340px, calc(100vw - 36px));
  z-index: 99998;
  background: #0f172a;
  color: #f8fafc;
  border: 2px solid #f59e0b;
  border-radius: 10px;
  padding: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  font-size: 12.5px;
}

#nsgov-toast.nsgov-hidden {
  display: none;
}

.nsgov-toast-title {
  font-weight: 700;
  color: #fbbf24;
  margin-bottom: 4px;
}

.nsgov-toast-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.nsgov-toast-actions button {
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid #f59e0b;
  background: #d97706;
  color: #fff;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.nsgov-toast-actions button.secondary {
  background: #334155;
  border-color: #475569;
}
`;
    (document.head || document.documentElement).appendChild(style);
  }
})();

/* PASTE YOUR ENTIRE content.js DIRECTLY BELOW THIS LINE */
(() => {
  "use strict";

  const API_URL = "https://www.nationstates.net/cgi-bin/api.cgi";
  const API_VERSION = "13";
  const SCRIPT_ID = "NS_Gov_Builder_Extension_v2";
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
      legislatureTitle: "National Parliament", judiciaryTitle: "Constitutional Court",
      decreeMode: false, vetoEnabled: false, thresholdPct: 50,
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
      legislatureTitle: "Federal Congress", judiciaryTitle: "Supreme Court",
      decreeMode: false, vetoEnabled: true, thresholdPct: 50,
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
      legislatureTitle: "Royal Parliament", judiciaryTitle: "High Court of Justice",
      decreeMode: false, vetoEnabled: true, thresholdPct: 50,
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
      legislatureTitle: "Royal Privy Council", judiciaryTitle: "Crown Magistracy",
      decreeMode: true, vetoEnabled: true, thresholdPct: 35,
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
      legislatureTitle: "Science & Policy Synod", judiciaryTitle: "Arbitration Tribunal",
      decreeMode: false, vetoEnabled: false, thresholdPct: 55,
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
      legislatureTitle: "Supreme Workers' Congress", judiciaryTitle: "People's Tribunal",
      decreeMode: false, vetoEnabled: false, thresholdPct: 50,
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
      legislatureTitle: "Defense Command Council", judiciaryTitle: "Martial Court",
      decreeMode: true, vetoEnabled: true, thresholdPct: 40,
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
      legislatureTitle: "Sacred Assembly", judiciaryTitle: "Ecclesiastical Court",
      decreeMode: true, vetoEnabled: true, thresholdPct: 50,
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

  let lastApiCallAt = 0;
  let rateRemaining = null;
  let rateResetAt = 0;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function normalizeNationId(name) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, "_");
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

  async function apiFetchXml(paramsObj, rawQ = null) {
    const now = Date.now();
    if (rateRemaining !== null && rateRemaining <= 1 && now < rateResetAt) {
      throw new Error(`API rate limit cooling down. Try again in ${Math.ceil((rateResetAt - now) / 1000)}s.`);
    }
    if (now - lastApiCallAt < 1000) {
      await new Promise((r) => setTimeout(r, 1000 - (now - lastApiCallAt)));
    }
    const params = new URLSearchParams({ ...paramsObj, v: API_VERSION, script: SCRIPT_ID });
    let url = `${API_URL}?${params.toString()}`;
    if (rawQ) url += `&q=${rawQ}`;

    lastApiCallAt = Date.now();
    const resp = await fetch(url, { credentials: "omit" });
    const rem = resp.headers.get("RateLimit-Remaining");
    const rst = resp.headers.get("RateLimit-Reset");
    if (rem !== null) rateRemaining = parseInt(rem, 10);
    if (rst !== null) rateResetAt = Date.now() + parseFloat(rst) * 1000;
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

  function cleanBBCode(raw) {
    return String(raw || "")
      .replace(/\[url=[^\]]*\]|\[\/url\]|\[color=[^\]]*\]|\[\/color\]|\[size=[^\]]*\]|\[\/size\]|\[img\][^\[]*\[\/img\]/gi, " ")
      .replace(/\[[^\]]+\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseNSLink(rawUrl) {
    const s = String(rawUrl || "").trim();
    const idMatch = s.match(/(?:^|[/?&])id=(\d+)/i) || s.match(/^(\d+)$/);
    const nationMatch = s.match(/nation=([a-zA-Z0-9_-]+)/i);
    const isFactbook = /detail=factbook/i.test(s);
    return {
      url: /^https?:\/\//i.test(s) ? s : (idMatch ? `https://www.nationstates.net/page=dispatch/id=${idMatch[1]}` : s),
      dispatchId: idMatch ? idMatch[1] : "",
      nation: nationMatch ? nationMatch[1] : "",
      isFactbook
    };
  }

  function summarizeDocumentText(title, rawText) {
    const clean = cleanBBCode(rawText);
    const words = clean ? clean.split(/\s+/).length : 0;
    const sentences = clean.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length >= 25 && !/^http/i.test(s));
    const corpus = `${title} ${clean}`.toLowerCase();

    const topicRules = [
      ["Constitution & Gov", /(constitution|parliament|monarch|president|republic|commissioner|court|ministry|council)/],
      ["Political Parties", /(party|parties|coalition|election|opposition|seats|faction|voter)/],
      ["Economy & Trade", /(tax|trade|market|economy|industry|bank|debt|commerce|budget|wealth)/],
      ["Defense & Security", /(war|military|army|defense|defence|border|security|police|terror)/],
      ["Culture & Heritage", /(heritage|tradition|church|religion|tribe|tribal|culture|history)/],
      ["Rights & Reform", /(freedom|rights|civil|reform|democracy|secular|equality)/],
      ["Infrastructure & Tech", /(tech|rail|science|green|environment|climate|health|education)/]
    ];
    const topics = topicRules.filter(([, re]) => re.test(corpus)).map(([label]) => label).slice(0, 4);
    if (!topics.length) topics.push("General Reference");

    let summary = sentences.slice(0, 3).join(" ");
    if (!summary) summary = clean.slice(0, 320);
    if (summary.length > 380) summary = summary.slice(0, 377) + "...";

    return {
      words,
      topics,
      sentences,
      pageOffset: 0,
      summary: summary || "No text body returned. If this is a multi-section Factbook, open it directly on NationStates and click Summarize Page."
    };
  }

  async function fetchAndSummarizeDispatch(rawUrl, fallbackNationId, customTitle = "", domText = "") {
    const parsed = parseNSLink(rawUrl);
    let dispatchId = parsed.dispatchId;
    let title = customTitle.trim();
    let category = parsed.isFactbook ? "Factbook" : "Dispatch";
    let subcategory = "";
    let author = parsed.nation || fallbackNationId;
    let combinedText = "";

    const targetNation = normalizeNationId(parsed.nation || fallbackNationId);
    if (!dispatchId && targetNation) {
      try {
        const listDoc = await apiFetchXml({ nation: targetNation, q: "dispatchlist" });
        const all = Array.from(listDoc.querySelectorAll("DISPATCHLIST > DISPATCH"));
        const factbooks = all.filter((d) => /factbook/i.test(d.querySelector("CATEGORY")?.textContent || ""));
        const pool = factbooks.length ? factbooks : all;
        for (const entry of pool.slice(0, 2)) {
          const eid = entry.getAttribute("id") || "";
          if (!dispatchId) dispatchId = eid;
          if (!title) title = (entry.querySelector("TITLE")?.textContent || "").trim();
          category = (entry.querySelector("CATEGORY")?.textContent || category).trim();
          subcategory = (entry.querySelector("SUBCATEGORY")?.textContent || "").trim();
          if (eid && /^\d+$/.test(eid)) {
            const dDoc = await apiFetchXml({}, `dispatch;dispatchid=${eid}`);
            const t = dDoc.querySelector("DISPATCH > TEXT")?.textContent || "";
            if (t) combinedText += " " + cleanBBCode(t);
          }
        }
      } catch {}
    } else if (dispatchId && /^\d+$/.test(dispatchId)) {
      try {
        const doc = await apiFetchXml({}, `dispatch;dispatchid=${dispatchId}`);
        const d = doc.querySelector("DISPATCH");
        if (d) {
          if (!title) title = (d.querySelector("TITLE")?.textContent || "").trim();
          category = (d.querySelector("CATEGORY")?.textContent || category).trim();
          subcategory = (d.querySelector("SUBCATEGORY")?.textContent || subcategory).trim();
          author = (d.querySelector("AUTHOR")?.textContent || author).trim();
          combinedText = cleanBBCode(d.querySelector("TEXT")?.textContent || "");
        }
      } catch {}
    }

    if ((!combinedText || combinedText.length < 40) && domText) {
      combinedText = cleanBBCode(domText);
    }

    const finalTitle = title || (parsed.isFactbook ? `${author} National Factbook` : `Dispatch #${dispatchId || "Entry"}`);
    const meta = summarizeDocumentText(finalTitle, combinedText);
    return {
      id: `lnk_${Date.now()}`,
      url: parsed.url || `https://www.nationstates.net/nation=${fallbackNationId}/detail=factbook`,
      dispatchId,
      title: finalTitle,
      category, subcategory, author,
      words: meta.words,
      topics: meta.topics,
      sentences: meta.sentences,
      pageOffset: 0,
      summary: meta.summary,
      addedAt: new Date().toLocaleTimeString()
    };
  }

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
      title: chosen.title,
      desc: chosen.desc,
      sourceTitle: `Issue: ${cleanIssue}`,
      options: chosen.options
    };
  }
  // === END OF PART 1 — PASTE PART 2 DIRECTLY BELOW THIS LINE ===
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
      { role: "Minister of Finance", ministry: "COMMERCE", holder: "Finance Minister", faction: pick(0) },
      { role: "Minister of Defense", ministry: "DEFENCE", holder: "Defense Minister", faction: pick(1) },
      { role: "Minister of Health", ministry: "HEALTHCARE", holder: "Health Minister", faction: pick(0) },
      { role: "Minister of Education", ministry: "EDUCATION", holder: "Education Minister", faction: pick(1) },
      { role: "Minister of Foreign Affairs", ministry: "INTERNATIONALAID", holder: "Foreign Minister", faction: pick(0) },
      { role: "Minister of Justice", ministry: "LAWANDORDER", holder: "Justice Minister", faction: pick(1) }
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
      legislatureTitle: arch.legislatureTitle, judiciaryTitle: arch.judiciaryTitle,
      decreeMode: arch.decreeMode, vetoEnabled: arch.vetoEnabled, thresholdPct: arch.thresholdPct,
      doctrine: "internationalist", compass: { ...arch.compass }, factions,
      ministers: createDefaultMinisters(factions),
      sim: {
        quarter: 1, approval: 60.0, stability: 74.0,
        taxRate: apiData ? apiData.tax : 25.0, gdp: apiData ? apiData.gdp : 1000000,
        growthPct: 1.4, debt: 0, lastBalance: 0, budget
      },
      pendingAssent: null, activeCrisis: null, lastVoteReport: null,
      linkedDispatches: [], generatedBills: [], enactedCustomBills: [],
      enactedLaws: [], treaties: [], gazette: []
    };
  }

  function ensureGovDefaults(gov) {
    if (!gov) return null;
    const arch = GOV_ARCHETYPES[gov.archetypeKey] || GOV_ARCHETYPES.parliamentary_democracy;
    if (gov.vetoEnabled === undefined) gov.vetoEnabled = arch.vetoEnabled;
    if (!gov.doctrine) gov.doctrine = "internationalist";
    if (!Array.isArray(gov.ministers)) gov.ministers = createDefaultMinisters(gov.factions || []);
    if (!Array.isArray(gov.linkedDispatches)) gov.linkedDispatches = [];
    if (!Array.isArray(gov.generatedBills)) gov.generatedBills = [];
    if (!Array.isArray(gov.enactedCustomBills)) gov.enactedCustomBills = [];
    if (!Array.isArray(gov.treaties)) gov.treaties = [];
    if (!Array.isArray(gov.enactedLaws)) gov.enactedLaws = [];
    if (!Array.isArray(gov.gazette)) gov.gazette = [];
    if (!gov.sim) {
      gov.sim = {
        quarter: 1, approval: 60.0, stability: 74.0, taxRate: 25.0, gdp: 1000000, growthPct: 1.4, debt: 0, lastBalance: 0,
        budget: { ADMINISTRATION: 15, DEFENCE: 15, EDUCATION: 20, ENVIRONMENT: 10, HEALTHCARE: 20, COMMERCE: 10, LAWANDORDER: 10 }
      };
    }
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

  function buildMinisterialBriefings(api, gov) {
    const notes = [];
    if (!api) return [{ level: "info", text: "Sync with the NationStates API to receive live ministerial intelligence briefings." }];
    if (gov.sim.taxRate > 45) notes.push({ level: "warn", text: `Finance: Effective tax rate (${gov.sim.taxRate.toFixed(1)}%) risks capital flight.` });
    else if (gov.sim.taxRate < 15) notes.push({ level: "warn", text: `Finance: Low tax rate (${gov.sim.taxRate.toFixed(1)}%) restricts ministry budgets.` });
    if (api.poorest > 0 && api.richest / api.poorest > 18) notes.push({ level: "warn", text: `Welfare: Wealth gap is ${(api.richest / api.poorest).toFixed(1)}x between top and bottom earners.` });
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
      if (!bundle.gov) bundle.gov = createDefaultGovConfig(id, "parliamentary_democracy", apiData);
      else if (force) {
        bundle.gov.sim.taxRate = apiData.tax;
        bundle.gov.sim.gdp = apiData.gdp;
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
    launcherLabel.textContent = gov.activeCrisis
      ? `⚠️ Event Pending!`
      : `${gov.customName.split(" ")[0]} (${Math.round(gov.sim.approval)}%)`;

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
    const seatsBar = gov.factions.map((f) => `<div title="${escapeHtml(f.name)}: ${f.seats} seats" style="width:${(f.seats / totalSeats) * 100}%;background:${escapeHtml(f.color)};"></div>`).join("");
    const factionRows = gov.factions.map((f) => `<div class="nsgov-row"><span><span class="nsgov-dot" style="background:${escapeHtml(f.color)}"></span>${escapeHtml(f.name)}</span><span>${f.seats} seats (${((f.seats / totalSeats) * 100).toFixed(1)}%) ${f.inGov ? '<span class="nsgov-pill">Ruling</span>' : (f.allied ? '<span class="nsgov-pill">Allied</span>' : '<span class="nsgov-pill muted">Opposition</span>')}</span></div>`).join("");
    const briefings = buildMinisterialBriefings(api, gov).map((b) => `<div class="nsgov-briefing ${b.level === "warn" ? "warn" : ""}">${escapeHtml(b.text)}</div>`).join("");
    const ministerRows = (gov.ministers || []).map((m) => `<div class="nsgov-row"><span><strong>${escapeHtml(m.role)}</strong> (${escapeHtml(m.faction)})</span><span>${escapeHtml(m.holder)} • ${(gov.sim.budget[m.ministry] || 0).toFixed(1)}%</span></div>`).join("");

    const crisisHtml = gov.activeCrisis ? `
      <div class="nsgov-card alert">
        <h3>&#9888; National Event: ${escapeHtml(gov.activeCrisis.title)}</h3>
        ${gov.activeCrisis.sourceTitle ? `<div class="nsgov-muted" style="margin-top:0;">Related to: <strong>${escapeHtml(gov.activeCrisis.sourceTitle)}</strong></div>` : ""}
        <p>${escapeHtml(gov.activeCrisis.desc)}</p>
        <div class="nsgov-btn-group">${gov.activeCrisis.options.map((opt, idx) => `<button type="button" class="nsgov-crisis-opt" data-idx="${idx}">${escapeHtml(opt.label)}</button>`).join("")}</div>
      </div>` : "";

    const dispatchSummariesHtml = (gov.linkedDispatches || []).map((lnk, idx) => {
      const sents = lnk.sentences || [];
      const off = lnk.pageOffset || 0;
      const chunk = sents.length ? sents.slice(off, off + 3).join(" ") : lnk.summary;
      return `
        <div class="nsgov-summary-box">
          <div class="nsgov-row" style="padding:0;">
            <a href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener">${escapeHtml(lnk.title)}</a>
            <button type="button" class="nsgov-del-link danger" data-idx="${idx}">&times;</button>
          </div>
          <div class="nsgov-muted" style="margin:2px 0 4px;">
            ${escapeHtml(lnk.category)}${lnk.subcategory ? ` • ${escapeHtml(lnk.subcategory)}` : ""} • ${lnk.words || 0} words
            ${(lnk.topics || []).map((t) => ` <span class="nsgov-pill muted">${escapeHtml(t)}</span>`).join("")}
          </div>
          <div style="font-size:12px;line-height:1.4;">${escapeHtml(chunk)}</div>
          ${sents.length > 3 ? `
            <div class="nsgov-btn-group" style="margin-top:6px;">
              <button type="button" class="nsgov-sum-next secondary" data-idx="${idx}">Next Section (${off + 1}–${Math.min(off + 3, sents.length)} of ${sents.length})</button>
            </div>` : ""}
        </div>`;
    }).join("") || `<p class="nsgov-muted">No dispatches or factbooks summarized yet. Paste a link above or click Summarize on any NationStates Dispatch/Factbook page.</p>`;

    const waVoteStr = api?.wa && !/non-member/i.test(api.wa) ? ` (GA: ${escapeHtml(api.gaVote || "Undecided")} | SC: ${escapeHtml(api.scVote || "Undecided")})` : "";
    const recentLawsHtml = api?.legislation?.length ? `<div class="nsgov-muted" style="margin-top:6px;">Recent NS Legislation: ${escapeHtml(api.legislation.slice(0, 3).join("; "))}</div>` : "";

    body.innerHTML = `
      <div class="nsgov-grid-4">
        <div class="nsgov-stat"><div class="nsgov-k">Approval</div><div class="nsgov-v">${gov.sim.approval.toFixed(1)}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Stability</div><div class="nsgov-v">${gov.sim.stability.toFixed(1)}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Coalition</div><div class="nsgov-v">${coalPct}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">NS Category</div><div class="nsgov-v small">${escapeHtml(api?.category || "Syncing...")}</div></div>
      </div>
      ${crisisHtml}
      <div class="nsgov-card">
        <h3>&#128214; Factbook &amp; Dispatch Reader / Summarizer</h3>
        <input id="nsgov-dispatch-url" type="text" placeholder="Paste NationStates Dispatch or Factbook URL (or ID)..." />
        <input id="nsgov-dispatch-title" type="text" placeholder="Optional custom label (auto-detected if blank)..." style="margin-top:6px;" />
        <button id="nsgov-add-dispatch-btn" type="button" style="margin-top:8px;">Read &amp; Summarize</button>
        <div style="margin-top:6px;">${dispatchSummariesHtml}</div>
      </div>
      <div class="nsgov-card">
        <h3>Executive Actions</h3>
        <div class="nsgov-muted" style="margin:0 0 6px;">National Events trigger automatically whenever you answer an Issue on NationStates, or manually below.</div>
        <div class="nsgov-btn-group">
          <button id="nsgov-election-btn" type="button">${gov.decreeMode ? "Reorganize Ruling Council" : "Call Snap Election"}</button>
          <button id="nsgov-address-btn" type="button" class="secondary">National Address</button>
          <button id="nsgov-crisis-btn" type="button" class="secondary">Trigger Event Now</button>
        </div>
      </div>
      <div class="nsgov-card"><h3>Ministerial Intelligence Briefings</h3>${briefings}</div>
      <div class="nsgov-card">
        <h3>Constitutional Structure &amp; Cabinet</h3>
        <div class="nsgov-row"><span>System</span><strong>${escapeHtml(gov.customName)} (${gov.decreeMode ? "Executive Decree" : "Parliamentary Vote"})</strong></div>
        <div class="nsgov-row"><span>${escapeHtml(gov.headOfStateTitle)} / ${escapeHtml(gov.headOfGovTitle)}</span><strong>${escapeHtml(gov.headOfStateName)} / ${escapeHtml(gov.headOfGovName)}</strong></div>
        <div class="nsgov-row"><span>Legislature / Judiciary</span><strong>${escapeHtml(gov.legislatureTitle)} / ${escapeHtml(gov.judiciaryTitle)}</strong></div>
        <hr style="border-color:#334155;margin:8px 0;" />${ministerRows}
      </div>
      <div class="nsgov-card"><h3>${escapeHtml(gov.legislatureTitle)} Composition</h3><div class="nsgov-seatbar">${seatsBar}</div>${factionRows}</div>
      <div class="nsgov-card">
        <h3>Live NationStates API Telemetry</h3>
        ${api ? `
          <div class="nsgov-row"><span>Region / Capital</span><strong>${escapeHtml(api.region)} / ${escapeHtml(api.capital || "N/A")}</strong></div>
          <div class="nsgov-row"><span>Population / GDP</span><strong>${api.population.toLocaleString()}M / ${Math.round(api.gdp).toLocaleString()} ${escapeHtml(api.currency)}</strong></div>
          <div class="nsgov-row"><span>Tax Rate / Public Sector</span><strong>${api.tax.toFixed(1)}% / ${api.publicsector.toFixed(1)}%</strong></div>
          <div class="nsgov-row"><span>Freedoms (C / E / P)</span><strong>${escapeHtml(api.freedoms.civil)} / ${escapeHtml(api.freedoms.economy)} / ${escapeHtml(api.freedoms.political)}</strong></div>
          <div class="nsgov-row"><span>World Assembly</span><strong>${escapeHtml(api.wa || "Non-member")}${waVoteStr}</strong></div>${recentLawsHtml}` : `<p>Click &#8635; to load live stats.</p>`}
      </div>`;

    document.getElementById("nsgov-add-dispatch-btn").addEventListener("click", async () => {
      const rawUrl = document.getElementById("nsgov-dispatch-url").value.trim();
      const customTitle = document.getElementById("nsgov-dispatch-title").value.trim();
      if (!rawUrl && !customTitle) return;
      statusBanner = "Reading & summarizing Dispatch / Factbook...";
      renderPanel();
      const linkObj = await fetchAndSummarizeDispatch(rawUrl, gov.nationId, customTitle);
      gov.linkedDispatches.unshift(linkObj);
      gov.linkedDispatches = gov.linkedDispatches.slice(0, 15);
      statusBanner = `Summarized "${linkObj.title}" (${linkObj.words} words)`;
      await storageSet(appState);
      renderPanel();
    });

    body.querySelectorAll(".nsgov-sum-next").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const lnk = gov.linkedDispatches[Number(btn.dataset.idx)];
        if (!lnk || !lnk.sentences?.length) return;
        lnk.pageOffset = ((lnk.pageOffset || 0) + 3) >= lnk.sentences.length ? 0 : (lnk.pageOffset || 0) + 3;
        await storageSet(appState);
        renderPanel();
      });
    });

    body.querySelectorAll(".nsgov-del-link").forEach((btn) => {
      btn.addEventListener("click", async () => {
        gov.linkedDispatches.splice(Number(btn.dataset.idx), 1);
        await storageSet(appState);
        renderPanel();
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
        gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "EVENT RESPONSE", text: `${gov.activeCrisis.title}: Chosen "${opt.label}".` });
        statusBanner = `Resolved event: ${opt.label}`;
        gov.activeCrisis = null;
        await storageSet(appState);
        renderPanel();
      });
    });

    document.getElementById("nsgov-election-btn").addEventListener("click", async () => {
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
      gov.sim.stability = Math.min(95, Math.max(25, gov.sim.stability + (coalPct > 50 ? 5 : -5)));
      refreshSessionBills(gov);
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: gov.decreeMode ? "COUNCIL RESHUFFLE" : "GENERAL ELECTION", text: `Led by ${leader.name} (${coal}/${chamberSize} seats, ${coalPct}% in ${gov.legislatureTitle}).` });
      statusBanner = `${gov.decreeMode ? "Council reshuffled" : "Election held"}: ${leader.name} leads (${coal}/${chamberSize})`;
      await storageSet(appState);
      renderPanel();
      injectPageAdvisors();
    });

    document.getElementById("nsgov-address-btn").addEventListener("click", async () => {
      gov.sim.approval = Math.min(98, gov.sim.approval + 1.5);
      gov.sim.stability = Math.min(98, gov.sim.stability + 2.0);
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "STATE ADDRESS", text: `${gov.headOfGovTitle} ${gov.headOfGovName} delivered a national address (+1.5% Approval, +2.0% Stability).` });
      statusBanner = "National address delivered (+Approval, +Stability).";
      await storageSet(appState);
      renderPanel();
    });

    document.getElementById("nsgov-crisis-btn").addEventListener("click", async () => {
      const pick = CRISIS_POOL[Math.floor(Math.random() * CRISIS_POOL.length)];
      gov.activeCrisis = pick;
      statusBanner = `Event triggered: ${pick.title}`;
      await storageSet(appState);
      showEventPopupToast(gov.activeCrisis);
      renderPanel();
    });
  }
  // === END OF PART 2 — PASTE PART 3 DIRECTLY BELOW THIS LINE ===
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
  }

  function renderLegislatureTab(body, api, gov) {
    if (!gov.generatedBills || !gov.generatedBills.length) refreshSessionBills(gov);

    const pendingHtml = gov.pendingAssent ? `
      <div class="nsgov-card alert">
        <h3>Executive Assent Required: ${escapeHtml(gov.pendingAssent.title)}</h3>
        <p>Passed ${escapeHtml(gov.legislatureTitle)} (${gov.pendingAssent.yesPct}% Aye). ${escapeHtml(gov.headOfStateTitle)} must sign or veto.</p>
        <div class="nsgov-btn-group"><button id="nsgov-sign-btn" type="button" class="success">Sign into Law</button><button id="nsgov-veto-btn" type="button" class="danger">Veto (Override Needs 67%)</button></div>
      </div>` : "";

    const voteReportHtml = gov.lastVoteReport ? `
      <div class="nsgov-card"><h3>Last Roll-Call: ${escapeHtml(gov.lastVoteReport.title)} (${gov.lastVoteReport.yesPct}% Aye)</h3>
        ${gov.lastVoteReport.breakdown.map((b) => `<div class="nsgov-row"><span><span class="nsgov-dot" style="background:${escapeHtml(b.color)}"></span>${escapeHtml(b.name)} (${b.seats} seats)</span><span class="nsgov-pill ${b.supports ? "ok" : "warn"}">${b.supports ? "AYE" : "NAY"}</span></div>`).join("")}
      </div>` : "";

    const rulingNames = (gov.factions || []).filter((f) => f.inGov).map((f) => f.name).join(" + ") || "None";
    const alliedNames = (gov.factions || []).filter((f) => f.allied).map((f) => f.name).join(" + ") || "None (set in Gov Style)";

    const renderBillCard = (bill) => {
      const enacted = gov.enactedLaws.includes(bill.id), preview = simulateVoteOnTarget(gov, bill.compass);
      const sponsorLine = bill.sponsors ? `<div class="nsgov-muted" style="margin:2px 0 4px;">Proposed by: <strong>${escapeHtml(bill.sponsors)}</strong> &bull; <span class="nsgov-pill muted">${escapeHtml(bill.relation || "Party Bill")}</span></div>` : "";
      return `<div class="nsgov-card"><div class="nsgov-row"><strong>${escapeHtml(bill.title)}</strong><span class="nsgov-pill ${preview.passed ? "ok" : "warn"}">${preview.yesPct}% Projected</span></div>${sponsorLine}<p class="nsgov-muted">${escapeHtml(bill.summary)}</p><div class="nsgov-btn-group">${enacted ? `<button type="button" class="nsgov-repeal-btn danger" data-bill-id="${escapeHtml(bill.id)}">Repeal Law</button>` : `<button type="button" class="nsgov-bill-btn" data-bill-id="${escapeHtml(bill.id)}">${gov.decreeMode ? "Issue Decree / Put to Council" : "Vote in Legislature"}</button><button type="button" class="nsgov-eo-btn secondary" data-bill-id="${escapeHtml(bill.id)}">Executive Order (-5% Stability)</button>`}</div></div>`;
    };

    const generatedHtml = (gov.generatedBills || []).map(renderBillCard).join("");
    const enactedGeneratedHtml = (gov.enactedCustomBills || []).filter((b) => gov.enactedLaws.includes(b.id) && !(gov.generatedBills || []).some((g) => g.id === b.id)).map(renderBillCard).join("");
    const classicHtml = LEGISLATIVE_BILLS.map(renderBillCard).join("");

    body.innerHTML = `${pendingHtml}${voteReportHtml}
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
        const override = bill ? simulateVoteOnTarget(gov, bill.compass, 66) : { passed: false, yesPct: 0 };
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
        gov.lastVoteReport = { title: bill.title, yesPct: vote.yesPct, breakdown: vote.breakdown };
        if (vote.passed) {
          if (gov.enactedLaws.includes("civil_liberties_charter") && bill.compass.civil < -0.5) {
            gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "STRUCK DOWN", text: `${gov.judiciaryTitle} struck down ${bill.title}.` });
            statusBanner = `${gov.judiciaryTitle} blocked ${bill.title}!`;
          } else if (gov.vetoEnabled && !gov.decreeMode) {
            gov.pendingAssent = { id: bill.id, title: bill.title, yesPct: vote.yesPct };
            statusBanner = `Passed ${gov.legislatureTitle} (${vote.yesPct}%) — awaiting Executive Assent.`;
          } else {
            applyBillEffects(gov, bill);
            gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: "LAW PASSED", text: `${bill.title} passed (${vote.yesPct}% Aye).` });
            statusBanner = `Enacted: ${bill.title} (${vote.yesPct}% Aye)`;
          }
        } else {
          gov.sim.approval = Math.max(5, gov.sim.approval - 1.0);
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
      gov.lastVoteReport = { title, yesPct: vote.yesPct, breakdown: vote.breakdown };
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: vote.passed ? "CUSTOM LAW PASSED" : "CUSTOM BILL FAILED", text: `${title} received ${vote.yesPct}% support.` });
      if (vote.passed) {
        gov.sim.approval = Math.min(98, gov.sim.approval + 1.5);
        gov.compass.econ = Math.max(-1, Math.min(1, gov.compass.econ * 0.9 + compass.econ * 0.1));
        gov.compass.civil = Math.max(-1, Math.min(1, gov.compass.civil * 0.9 + compass.civil * 0.1));
        gov.compass.authority = Math.max(-1, Math.min(1, gov.compass.authority * 0.9 + compass.authority * 0.1));
      }
      statusBanner = `${title}: ${vote.passed ? "PASSED" : "FAILED"} (${vote.yesPct}%)`;
      await storageSet(appState); renderPanel();
    });
  }

  function renderBudgetTab(body, api, gov) {
    const rows = Object.entries(gov.sim.budget).sort((a, b) => b[1] - a[1]).map(([k, v]) => `
      <div class="nsgov-row"><span>${escapeHtml(k)}</span><div class="nsgov-slider-wrap"><input type="range" class="nsgov-ministry-range" data-ministry="${escapeHtml(k)}" min="0" max="50" step="0.5" value="${v}" /><strong>${v.toFixed(1)}%</strong></div></div>`
    ).join("");
    const sectorsHtml = api?.sectors && Object.keys(api.sectors).length
      ? Object.entries(api.sectors).map(([k, v]) => `<div class="nsgov-row"><span>${escapeHtml(k)}</span><strong>${v.toFixed(1)}%</strong></div>`).join("")
      : `<p class="nsgov-muted">Sync with NationStates API to view live economic sector mix.</p>`;

    body.innerHTML = `
      <div class="nsgov-grid-4">
        <div class="nsgov-stat"><div class="nsgov-k">Quarter</div><div class="nsgov-v">Q${gov.sim.quarter}</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Sim GDP</div><div class="nsgov-v small">${Math.round(gov.sim.gdp).toLocaleString()}</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">Tax Rate</div><div class="nsgov-v">${gov.sim.taxRate.toFixed(1)}%</div></div>
        <div class="nsgov-stat"><div class="nsgov-k">National Debt</div><div class="nsgov-v small">${Math.round(gov.sim.debt).toLocaleString()}</div></div>
      </div>
      <div class="nsgov-card">
        <h3>Fiscal Controls &amp; Quarterly Simulation</h3>
        <div class="nsgov-row"><span>Effective Tax Rate (%)</span><input id="nsgov-tax-input" type="number" min="0" max="100" step="0.5" value="${gov.sim.taxRate.toFixed(1)}" style="width:90px;" /></div>
        <div class="nsgov-row"><span>Fiscal Stance</span><select id="nsgov-stance-select"><option value="0.9">Austerity (0.9x)</option><option value="1.0" selected>Balanced (1.0x)</option><option value="1.15">Stimulus (1.15x)</option></select></div>
        <button id="nsgov-step-quarter" type="button" style="margin-top:8px;">Advance 1 Fiscal Quarter</button>
      </div>
      <div class="nsgov-card"><h3>Cabinet Ministry Allocations</h3>${rows}</div>
      <div class="nsgov-card"><h3>Live NationStates Economic Sectors</h3>${sectorsHtml}</div>`;

    body.querySelectorAll(".nsgov-ministry-range").forEach((inp) => {
      inp.addEventListener("change", async () => {
        gov.sim.budget[inp.dataset.ministry] = parseFloat(inp.value) || 0;
        normalizeGovBudget(gov);
        await storageSet(appState); renderPanel();
      });
    });

    document.getElementById("nsgov-step-quarter").addEventListener("click", async () => {
      gov.sim.taxRate = Math.max(0, Math.min(100, parseFloat(document.getElementById("nsgov-tax-input").value) || 0));
      const mult = parseFloat(document.getElementById("nsgov-stance-select").value) || 1.0;
      gov.sim.quarter += 1;
      const edu = gov.sim.budget.EDUCATION || 0, com = gov.sim.budget.COMMERCE || 0, health = gov.sim.budget.HEALTHCARE || 0, soc = gov.sim.budget.SOCIALEQUALITY || 0;
      const qGrowth = Math.max(-5, Math.min(7, 1.0 + (edu + com - 25) * 0.04 + (mult - 1.0) * 2.0 + (DOCTRINES[gov.doctrine]?.tradeBonus || 0) + Math.min(0.6, (gov.treaties?.length || 0) * 0.15) - (gov.sim.taxRate - 25) * 0.08 + gov.sim.growthPct * 0.2));
      gov.sim.gdp *= (1 + qGrowth / 100);
      const balance = gov.sim.gdp * (gov.sim.taxRate / 100) * 0.25 - gov.sim.gdp * ((api?.publicsector || 35) / 100) * 0.25 * mult;
      gov.sim.lastBalance = balance;
      gov.sim.debt = Math.max(0, gov.sim.debt - balance);
      gov.sim.approval = Math.max(5, Math.min(98, gov.sim.approval + qGrowth * 0.8 + (health + soc - 20) * 0.05 - Math.max(0, gov.sim.taxRate - 35) * 0.15));
      gov.sim.stability = Math.max(5, Math.min(99, gov.sim.stability + (qGrowth > 0 ? 0.5 : -1.2)));
      gov.gazette.unshift({ time: new Date().toLocaleTimeString(), type: `Q${gov.sim.quarter} BUDGET`, text: `Q${gov.sim.quarter}: GDP ${qGrowth >= 0 ? "+" : ""}${qGrowth.toFixed(2)}%, Balance ${balance >= 0 ? "+" : ""}${Math.round(balance).toLocaleString()}, Approval ${gov.sim.approval.toFixed(1)}%.` });
      statusBanner = `Q${gov.sim.quarter}: Growth ${qGrowth >= 0 ? "+" : ""}${qGrowth.toFixed(2)}%`;
      await storageSet(appState); renderPanel();
    });
  }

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
  // === END OF PART 3 — PASTE PART 4 DIRECTLY BELOW THIS LINE ===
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

    body.innerHTML = `
      <div class="nsgov-card"><h3>Choose Your Style of Government</h3><label>Template<select id="nsgov-arch-select">${options}</select></label><button id="nsgov-apply-template" type="button" style="margin-top:8px;">Apply Template (Resets Factions &amp; Ministers)</button></div>
      <div class="nsgov-card">
        <h3>Customize Institutions &amp; Leaders</h3>
        <label>Official Name<input id="nsgov-ed-name" type="text" value="${escapeHtml(gov.customName)}" /></label>
        <label>Head of State<div class="nsgov-row" style="gap:6px;"><input id="nsgov-ed-host" type="text" value="${escapeHtml(gov.headOfStateTitle)}" /><input id="nsgov-ed-hosn" type="text" value="${escapeHtml(gov.headOfStateName)}" /></div></label>
        <label>Head of Government<div class="nsgov-row" style="gap:6px;"><input id="nsgov-ed-hogt" type="text" value="${escapeHtml(gov.headOfGovTitle)}" /><input id="nsgov-ed-hogn" type="text" value="${escapeHtml(gov.headOfGovName)}" /></div></label>
        <label>Legislature / Judiciary<div class="nsgov-row" style="gap:6px;"><input id="nsgov-ed-leg" type="text" value="${escapeHtml(gov.legislatureTitle)}" /><input id="nsgov-ed-jud" type="text" value="${escapeHtml(gov.judiciaryTitle)}" /></div></label>
        <div class="nsgov-grid-3" style="margin-top:8px;">
          <label>Econ<input id="nsgov-ed-econ" type="number" step="0.1" min="-1" max="1" value="${gov.compass.econ}" /></label>
          <label>Civil<input id="nsgov-ed-civil" type="number" step="0.1" min="-1" max="1" value="${gov.compass.civil}" /></label>
          <label>Auth<input id="nsgov-ed-auth" type="number" step="0.1" min="-1" max="1" value="${gov.compass.authority}" /></label>
        </div>
      </div>
      <div class="nsgov-card"><div class="nsgov-row"><h3 style="margin:0;">Cabinet Ministers (Saved Per Nation)</h3><button id="nsgov-add-minister" type="button">+ Add Minister</button></div>${ministerInputs}</div>
      <div class="nsgov-card"><div class="nsgov-row"><h3 style="margin:0;">Parties / Factions</h3><button id="nsgov-add-faction" type="button">+ Add Party</button></div>${factionInputs}<button id="nsgov-save-builder" type="button" style="margin-top:10px;">Save Custom Government</button></div>
      <div class="nsgov-card"><h3>Backup / Share Constitution (JSON)</h3><textarea id="nsgov-json-box" rows="3" placeholder="Paste JSON here to import..."></textarea><div class="nsgov-btn-group"><button id="nsgov-export-json" type="button" class="secondary">Export JSON</button><button id="nsgov-import-json" type="button">Import JSON</button></div></div>`;

    document.getElementById("nsgov-apply-template").addEventListener("click", async () => {
      const fresh = createDefaultGovConfig(gov.nationId, document.getElementById("nsgov-arch-select").value, api);
      fresh.enactedLaws = gov.enactedLaws; fresh.treaties = gov.treaties; fresh.linkedDispatches = gov.linkedDispatches;
      fresh.gazette = [{ time: new Date().toLocaleTimeString(), type: "CONSTITUTION", text: `Reformed into ${fresh.customName}.` }, ...gov.gazette];
      appState.nations[gov.nationId].gov = fresh;
      refreshSessionBills(fresh);
      statusBanner = `Reformed into ${fresh.customName}`;
      await storageSet(appState); renderPanel(); injectPageAdvisors();
    });
    document.getElementById("nsgov-add-minister").addEventListener("click", async () => {
      gov.ministers.push({ role: "Minister of State", ministry: "ADMINISTRATION", holder: "New Minister", faction: gov.factions[0]?.name || "Independent" });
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
      gov.headOfStateTitle = document.getElementById("nsgov-ed-host").value.trim() || gov.headOfStateTitle;
      gov.headOfStateName = document.getElementById("nsgov-ed-hosn").value.trim() || gov.headOfStateName;
      gov.headOfGovTitle = document.getElementById("nsgov-ed-hogt").value.trim() || gov.headOfGovTitle;
      gov.headOfGovName = document.getElementById("nsgov-ed-hogn").value.trim() || gov.headOfGovName;
      gov.legislatureTitle = document.getElementById("nsgov-ed-leg").value.trim() || gov.legislatureTitle;
      gov.judiciaryTitle = document.getElementById("nsgov-ed-jud").value.trim() || gov.judiciaryTitle;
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
      statusBanner = "Saved custom government, ministers, & parties for " + gov.nationId + ".";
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
      <div class="nsgov-toast-title">&#9888; Event: ${escapeHtml(evt.title)}</div>
      <div>${escapeHtml(evt.desc)}</div>
      <div class="nsgov-toast-actions">
        <button type="button" id="nsgov-toast-open">Respond Now</button>
        <button type="button" id="nsgov-toast-dismiss" class="secondary">Dismiss</button>
      </div>`;
    document.getElementById("nsgov-toast-open").addEventListener("click", () => {
      toast.classList.add("nsgov-hidden");
      document.getElementById("nsgov-drawer")?.classList.remove("nsgov-hidden");
      currentTab = "overview";
      renderPanel();
    });
    document.getElementById("nsgov-toast-dismiss").addEventListener("click", () => toast.classList.add("nsgov-hidden"));
    const lbl = document.getElementById("nsgov-launcher-label");
    if (lbl) lbl.textContent = "⚠️ Event Pending!";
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

  function injectPageAdvisors() {
    document.querySelectorAll(".nsgov-issue-badge, .nsgov-issue-toolbar").forEach((el) => el.remove());
    const bundle = getActiveBundle();
    if (!bundle) return;
    const { gov } = bundle;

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
        const form = bestBtn.closest("form") || bestBtn.parentElement;
        const toolbar = document.createElement("div");
        toolbar.className = "nsgov-issue-toolbar";
        toolbar.innerHTML = `<div><strong>&#127963; Cabinet Recommendation (${escapeHtml(gov.customName)}):</strong> Option <code>${escapeHtml(bestBtn.name.replace("choice-", "#"))}</code> scored <strong>${bestScore}%</strong> (${bestAnalysis.vote.yesPct}% legislative support).</div><button type="button" id="nsgov-enact-rec-btn">Vote with Cabinet Recommendation</button>`;
        form.parentElement.insertBefore(toolbar, form);
        document.getElementById("nsgov-enact-rec-btn").addEventListener("click", () => {
          bestBtn.click();
        });
      }
      return;
    }

    if (/page=dispatch|detail=factbook/i.test(window.location.href)) {
      const contentHost = document.querySelector("#content") || document.body;
      const pageTitle = (document.querySelector("#content h1, #content h2, .dispatch h2")?.textContent || "").trim();
      const domText = (document.querySelector("#content .dispatch, #content .factbook, #content")?.textContent || "").slice(0, 6000);
      const toolbar = document.createElement("div");
      toolbar.className = "nsgov-issue-toolbar";
      toolbar.innerHTML = `<div><strong>&#128214; Factbook / Dispatch Reader (${escapeHtml(gov.customName)}):</strong> Add a clean summary of this page to your nation's cabinet reference.</div><button type="button" id="nsgov-link-this-page">Summarize &amp; Save to Government</button>`;
      contentHost.prepend(toolbar);
      document.getElementById("nsgov-link-this-page").addEventListener("click", async () => {
        const linkObj = await fetchAndSummarizeDispatch(window.location.href, gov.nationId, pageTitle, domText);
        gov.linkedDispatches.unshift(linkObj);
        gov.linkedDispatches = gov.linkedDispatches.slice(0, 15);
        statusBanner = `Summarized "${linkObj.title}" (${linkObj.words} words)`;
        await storageSet(appState);
        document.getElementById("nsgov-drawer")?.classList.remove("nsgov-hidden");
        currentTab = "overview";
        renderPanel();
      });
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

  async function init() {
    ensureShellDOM();
    appState = await storageGet();
    const detected = detectNationFromDOM();
    if (detected) { appState.activeNation = normalizeNationId(detected); await storageSet(appState); }
    renderPanel();
    injectPageAdvisors();
    await processPendingIssueEvent();
    if (appState.activeNation) await syncActiveNation(false);
  }

  init();
})();
