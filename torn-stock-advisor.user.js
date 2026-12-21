// ==UserScript==
// @name         Tornkit
// @namespace    tornkit
// @version      4.0.7
// @description  All-in-one toolkit for Torn City: stocks, jobs, networth, education, timers & more. No paywall.
// @author       BDeclan
// @match        https://www.torn.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_notification
// @connect      api.torn.com
// @connect      oran.pw
// @connect      raw.githubusercontent.com
// @license      MIT
// @updateURL    https://raw.githubusercontent.com/BDeclan/Torn-Stock-Investment-Advisor-Claude/main/torn-stock-advisor.user.js
// @downloadURL  https://raw.githubusercontent.com/BDeclan/Torn-Stock-Investment-Advisor-Claude/main/torn-stock-advisor.user.js
// ==/UserScript==

(function () {
  'use strict';

  // ── Benefit value estimates (monthly $ value, conservative) ──
  const BENEFIT_VALUES = {
    1:  { monthly: 3000000,  tier: 'A', cat: 'Dividends' },
    2:  { monthly: 2500000,  tier: 'B', cat: 'Dividends' },
    3:  { monthly: 4000000,  tier: 'A', cat: 'Items' },
    4:  { monthly: 5000000,  tier: 'S', cat: 'Items' },
    5:  { monthly: 2000000,  tier: 'B', cat: 'Dividends' },
    6:  { monthly: 1500000,  tier: 'C', cat: 'Dividends' },
    7:  { monthly: 8000000,  tier: 'S', cat: 'Items' },
    8:  { monthly: 1000000,  tier: 'C', cat: 'Perk' },
    9:  { monthly: 500000,   tier: 'D', cat: 'Perk' },
    10: { monthly: 3000000,  tier: 'B', cat: 'Dividends' },
    11: { monthly: 2000000,  tier: 'B', cat: 'Dividends' },
    12: { monthly: 3500000,  tier: 'A', cat: 'Items' },
    13: { monthly: 1500000,  tier: 'C', cat: 'Dividends' },
    14: { monthly: 2500000,  tier: 'B', cat: 'Dividends' },
    15: { monthly: 6000000,  tier: 'S', cat: 'Perk' },
    16: { monthly: 2000000,  tier: 'B', cat: 'Dividends' },
    17: { monthly: 1500000,  tier: 'C', cat: 'Dividends' },
    18: { monthly: 1000000,  tier: 'C', cat: 'Dividends' },
    19: { monthly: 4500000,  tier: 'A', cat: 'Items' },
    20: { monthly: 3000000,  tier: 'B', cat: 'Perk' },
    21: { monthly: 5000000,  tier: 'S', cat: 'Perk' },
    22: { monthly: 4000000,  tier: 'A', cat: 'Perk' },
    23: { monthly: 2000000,  tier: 'B', cat: 'Dividends' },
    24: { monthly: 1500000,  tier: 'C', cat: 'Perk' },
    25: { monthly: 7000000,  tier: 'S', cat: 'Perk' },
    26: { monthly: 6500000,  tier: 'S', cat: 'Perk' },
    27: { monthly: 2500000,  tier: 'B', cat: 'Dividends' },
    28: { monthly: 1000000,  tier: 'C', cat: 'Dividends' },
    29: { monthly: 1500000,  tier: 'C', cat: 'Items' },
    30: { monthly: 500000,   tier: 'D', cat: 'Dividends' },
    31: { monthly: 3000000,  tier: 'B', cat: 'Items' },
    32: { monthly: 2000000,  tier: 'B', cat: 'Items' },
    33: { monthly: 10000000, tier: 'S', cat: 'Items' },
    34: { monthly: 3000000,  tier: 'B', cat: 'Items' },
    35: { monthly: 2000000,  tier: 'B', cat: 'Dividends' },
  };

  // ── Company types & job specials ──
  const COMPANY_TYPES = [
    { id: 1,  name: 'Hair Salon',              special: '+2% happiness gain',           statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 2,  name: 'Law Firm',                special: 'Faster jail busts',            statFocus: 'INT',     pay: 'Medium', stars: '1-10' },
    { id: 3,  name: 'Flower Shop',             special: '+5% flower effectiveness',     statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 4,  name: 'Car Dealership',          special: 'Cheaper car upgrades',         statFocus: 'INT/END', pay: 'Medium', stars: '1-10' },
    { id: 5,  name: 'Clothing Store',          special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 6,  name: 'Gun Shop',                special: '+3% weapon damage',            statFocus: 'MAN',     pay: 'Medium', stars: '1-10' },
    { id: 7,  name: 'Game Shop',               special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 8,  name: 'Candle Shop',             special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 9,  name: 'Toy Shop',                special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 10, name: 'Adult Novelties',         special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 11, name: 'Cyber Cafe',              special: 'None known',                   statFocus: 'INT',     pay: 'Low',    stars: '1-10' },
    { id: 12, name: 'Grocery Store',           special: '+2 energy from food items',    statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 13, name: 'Theatre',                 special: '+5% passive happy gain',       statFocus: 'INT/END', pay: 'Low',    stars: '1-10' },
    { id: 14, name: 'Sweet Shop',              special: '+2 happy from candy',          statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 15, name: 'Cruise Line',             special: 'None known',                   statFocus: 'MAN/END', pay: 'Medium', stars: '1-10' },
    { id: 16, name: 'Television Network',      special: '+3% STR gym gains',            statFocus: 'All',     pay: 'High',   stars: '1-10' },
    { id: 17, name: 'Zoo',                     special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 18, name: 'Firework Stand',          special: 'None known',                   statFocus: 'MAN',     pay: 'Low',    stars: '1-10' },
    { id: 19, name: 'Property Broker',         special: 'Cheaper property upgrades',    statFocus: 'INT',     pay: 'Medium', stars: '1-10' },
    { id: 20, name: 'Furniture Store',         special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 21, name: 'Gas Station',             special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 22, name: 'Music Store',             special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 23, name: 'Nightclub',               special: 'None known',                   statFocus: 'MAN/INT', pay: 'Low',    stars: '1-10' },
    { id: 24, name: 'Pub',                     special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 25, name: 'Gents Strip Club',        special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 26, name: 'Ladies Strip Club',       special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 27, name: 'Oil Rig',                 special: '+3% SPD gym gains',            statFocus: 'All',     pay: 'High',   stars: '1-10' },
    { id: 28, name: 'Fitness Center',          special: '+3% DEF gym gains',            statFocus: 'All',     pay: 'Medium', stars: '1-10' },
    { id: 29, name: 'Mechanic Shop',           special: '+10% racing skill gain',       statFocus: 'MAN',     pay: 'Medium', stars: '1-10' },
    { id: 30, name: 'Amusement Park',          special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 31, name: 'Lingerie Store',          special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 32, name: 'Meat Warehouse',          special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 33, name: 'Farm',                    special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 34, name: 'Software Corporation',    special: '+3% DEX gym gains',            statFocus: 'INT',     pay: 'High',   stars: '1-10' },
    { id: 35, name: 'Ladies Clothing Store',   special: 'None known',                   statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 36, name: 'Restaurant',              special: '+1 energy refill',             statFocus: 'MAN/END', pay: 'Low',    stars: '1-10' },
    { id: 37, name: 'Mining Corporation',      special: '+5% passive nerve gain',       statFocus: 'All',     pay: 'High',   stars: '1-10' },
    { id: 38, name: 'Detective Agency',        special: 'See attacker stats in logs',   statFocus: 'INT',     pay: 'Medium', stars: '1-10' },
    { id: 39, name: 'Logistics Management',    special: '+10% travel speed',            statFocus: 'INT/END', pay: 'Medium', stars: '1-10' },
  ];

  // ── City Jobs (Torn-employed, fixed stat requirements) ──
  const CITY_JOBS = [
    { name: 'Army', positions: [
      { rank: 'Private',          man: 2,     int: 2,     end: 2 },
      { rank: 'Corporal',         man: 50,    int: 15,    end: 20 },
      { rank: 'Sergeant',         man: 120,   int: 35,    end: 50 },
      { rank: 'Master Sergeant',  man: 325,   int: 60,    end: 115 },
      { rank: 'Warrant Officer',  man: 700,   int: 160,   end: 300 },
      { rank: 'Lieutenant',       man: 1300,  int: 360,   end: 595 },
      { rank: 'Major',            man: 2550,  int: 490,   end: 900 },
      { rank: 'Colonel',          man: 4150,  int: 600,   end: 1100 },
      { rank: 'Brigadier',        man: 7500,  int: 1350,  end: 2530 },
      { rank: 'General',          man: 10000, int: 2000,  end: 4000 },
    ]},
    { name: 'Grocer', positions: [
      { rank: 'Bag Boy',          man: 2,     int: 2,     end: 2 },
      { rank: 'Price Labeller',   man: 30,    int: 15,    end: 50 },
      { rank: 'Cashier',          man: 50,    int: 35,    end: 120 },
      { rank: 'Food Delivery',    man: 120,   int: 60,    end: 225 },
      { rank: 'Manager',          man: 250,   int: 200,   end: 500 },
    ]},
    { name: 'Casino', positions: [
      { rank: 'Dealer',              man: 2,    int: 2,    end: 2 },
      { rank: 'Gaming Consultant',   man: 35,   int: 50,   end: 120 },
      { rank: 'Marketing Manager',   man: 60,   int: 115,  end: 325 },
      { rank: 'Revenue Manager',     man: 360,  int: 595,  end: 1300 },
      { rank: 'Casino Manager',      man: 490,  int: 900,  end: 2550 },
      { rank: 'Casino President',    man: 755,  int: 1100, end: 4150 },
    ]},
    { name: 'Medical', positions: [
      { rank: 'Medical Student',  man: 0,     int: 300,   end: 0 },
      { rank: 'Houseman',         man: 100,   int: 600,   end: 150 },
      { rank: 'Senior Houseman',  man: 175,   int: 1000,  end: 275 },
      { rank: 'GP',               man: 300,   int: 1500,  end: 500 },
      { rank: 'Consultant',       man: 600,   int: 2500,  end: 1000 },
      { rank: 'Surgeon',          man: 1300,  int: 5000,  end: 2000 },
      { rank: 'Brain Surgeon',    man: 2600,  int: 10000, end: 4000 },
    ]},
    { name: 'Education', positions: [
      { rank: 'Recess Supervisor',   man: 0,    int: 500,  end: 0 },
      { rank: 'Substitute Teacher',  man: 300,  int: 750,  end: 500 },
      { rank: 'Elementary Teacher',  man: 600,  int: 1000, end: 700 },
      { rank: 'Secondary Teacher',   man: 1000, int: 1300, end: 1000 },
      { rank: 'Professor',           man: 1500, int: 2000, end: 1500 },
      { rank: 'Vice Principal',      man: 1500, int: 3000, end: 1500 },
      { rank: 'Principal',           man: 1500, int: 5000, end: 1500 },
    ]},
    { name: 'Law', positions: [
      { rank: 'Law Student',         man: 0,    int: 0,    end: 1500 },
      { rank: 'Paralegal',           man: 1750, int: 2500, end: 5000 },
      { rank: 'Probate Lawyer',      man: 2500, int: 5000, end: 7500 },
      { rank: 'Trial Lawyer',        man: 3500, int: 6500, end: 7750 },
      { rank: 'Circuit Court Judge', man: 4000, int: 7250, end: 10000 },
      { rank: 'Federal Judge',       man: 6000, int: 9000, end: 15000 },
    ]},
  ];

  const PAY_COLORS = { High: '#7cc833', Medium: '#e8a62e', Low: '#666' };

  // ── Application Tracker ──
  function getApplications() {
    try { return JSON.parse(GM_getValue('tsa_job_apps', '[]')); }
    catch { return []; }
  }
  function saveApplications(apps) { GM_setValue('tsa_job_apps', JSON.stringify(apps)); }

  // ── Hiring Cache (companies found with openings) ──
  function getHiringCache() {
    try { return JSON.parse(GM_getValue('tsa_hiring_cache', '{"companies":[],"scannedAt":0}')); }
    catch { return { companies: [], scannedAt: 0 }; }
  }
  function saveHiringCache(data) { GM_setValue('tsa_hiring_cache', JSON.stringify(data)); }

  // Torn-native colors
  const C = {
    bg:      '#1e1e1e',   // Torn's main background
    bg2:     '#2a2a2a',   // card/elevated bg
    bg3:     '#333',      // hover/input bg
    border:  '#3d3d3d',   // subtle borders
    text:    '#ddd',      // primary text
    text2:   '#999',      // secondary text
    text3:   '#666',      // muted text
    green:   '#7cc833',   // Torn's green
    red:     '#d43333',   // Torn's red
    amber:   '#e8a62e',   // warnings/gold
    link:    '#6cb5f9',   // Torn's link blue
  };
  const TIER_COLORS = { S: '#d43333', A: '#e8a62e', B: '#6cb5f9', C: '#7cc833', D: '#666' };

  // ── Styles ──
  const CSS = `
    /* ── FAB ── */
    #tsa-fab {
      position: fixed;
      top: 50%;
      right: 0;
      transform: translateY(-50%);
      z-index: 999999;
      width: 32px;
      height: 68px;
      border-radius: 8px 0 0 8px;
      background: ${C.bg2};
      border: 1px solid ${C.border};
      border-right: none;
      color: ${C.green};
      font-size: 16px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      box-shadow: -2px 0 10px rgba(0,0,0,0.3);
      transition: all 0.2s ease;
      -webkit-font-smoothing: antialiased;
    }
    #tsa-fab .fab-label {
      font-size: 8px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      writing-mode: vertical-rl;
      text-orientation: mixed;
      transform: rotate(180deg);
      margin-top: 3px;
      color: ${C.text2};
    }
    #tsa-fab:hover {
      width: 38px;
      background: ${C.bg3};
      color: #8fd644;
    }
    #tsa-fab:active { width: 30px; }

    /* ── Overlay ── */
    #tsa-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.25);
      z-index: 1000000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.25s ease;
    }
    #tsa-overlay.active { opacity: 1; pointer-events: all; }

    /* ── Side Panel ── */
    #tsa-panel {
      position: fixed;
      top: 0;
      right: 0;
      z-index: 1000001;
      width: 520px;
      max-width: 100vw;
      height: 100vh;
      height: 100dvh;
      background: ${C.bg};
      display: flex;
      flex-direction: column;
      font-family: Arial, Helvetica, sans-serif;
      color: ${C.text};
      transform: translateX(100%);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: -4px 0 24px rgba(0, 0, 0, 0.5);
      -webkit-font-smoothing: antialiased;
    }
    #tsa-panel.active { transform: translateX(0); }

    /* ── Header ── */
    .tsa-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      border-bottom: 1px solid ${C.border};
      background: ${C.bg2};
    }
    .tsa-header h2 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
      color: ${C.green};
    }
    .tsa-back {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 6px 12px;
      border-radius: 4px;
      background: transparent;
      border: 1px solid ${C.border};
      color: ${C.green};
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
      transition: all 0.15s;
    }
    .tsa-back:hover { background: ${C.bg3}; }
    .tsa-close {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      background: transparent;
      border: 1px solid ${C.border};
      color: ${C.text3};
      font-size: 14px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .tsa-close:hover { background: ${C.bg3}; color: ${C.text}; }

    /* ── Tabs ── */
    .tsa-tabs {
      display: flex;
      gap: 0;
      border-bottom: 1px solid ${C.border};
      background: ${C.bg2};
      overflow-x: auto;
      overflow-y: hidden;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .tsa-tabs::-webkit-scrollbar { display: none; }
    .tsa-tab {
      flex: 0 0 auto;
      padding: 10px 12px 8px;
      text-align: center;
      cursor: pointer;
      border: none;
      background: none;
      color: ${C.text3};
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      transition: all 0.15s;
      border-bottom: 2px solid transparent;
      font-family: inherit;
      white-space: nowrap;
    }
    .tsa-tab:hover { color: ${C.text2}; }
    .tsa-tab.active {
      color: ${C.green};
      border-bottom-color: ${C.green};
    }

    /* ── Sub Tabs ── */
    .tsa-subtabs {
      display: flex;
      gap: 0;
      padding: 0 12px;
      border-bottom: 1px solid ${C.border};
      background: ${C.bg};
      overflow-x: auto;
      overflow-y: hidden;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .tsa-subtabs::-webkit-scrollbar { display: none; }
    .tsa-subtab {
      flex: 0 0 auto;
      padding: 7px 10px 6px;
      cursor: pointer;
      border: none;
      background: none;
      color: ${C.text3};
      font-size: 10px;
      font-weight: 600;
      transition: all 0.15s;
      border-bottom: 2px solid transparent;
      font-family: inherit;
      white-space: nowrap;
    }
    .tsa-subtab:hover { color: ${C.text2}; }
    .tsa-subtab.active {
      color: ${C.text};
      border-bottom-color: ${C.amber};
    }

    /* ── Body ── */
    .tsa-body {
      padding: 14px;
      overflow-y: auto;
      flex: 1;
      scrollbar-width: thin;
      scrollbar-color: ${C.bg3} transparent;
    }
    .tsa-body::-webkit-scrollbar { width: 5px; }
    .tsa-body::-webkit-scrollbar-track { background: transparent; }
    .tsa-body::-webkit-scrollbar-thumb { background: ${C.bg3}; border-radius: 3px; }

    /* ── Summary Stats ── */
    .tsa-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 16px;
    }
    .tsa-stat {
      background: ${C.bg2};
      border: 1px solid ${C.border};
      border-radius: 6px;
      padding: 10px 12px;
    }
    .tsa-stat .label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: ${C.text3};
      margin-bottom: 4px;
    }
    .tsa-stat .num {
      font-size: 17px;
      font-weight: 700;
    }
    .tsa-stat .num.purple { color: ${C.text}; }
    .tsa-stat .num.green { color: ${C.green}; }
    .tsa-stat .num.blue { color: ${C.link}; }
    .tsa-stat .num.amber { color: ${C.amber}; }
    .tsa-stat .num.red { color: ${C.red}; }

    /* ── Section Headers ── */
    .tsa-section {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 18px 0 8px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: ${C.text2};
    }
    .tsa-section::after {
      content: '';
      flex: 1;
      height: 1px;
      background: ${C.border};
    }

    /* ── Stock Cards ── */
    .tsa-stock {
      background: ${C.bg2};
      border: 1px solid ${C.border};
      border-radius: 6px;
      padding: 12px 14px;
      margin-bottom: 6px;
      transition: all 0.15s;
    }
    .tsa-stock:hover {
      border-color: #4a4a4a;
      transform: translateX(2px);
    }
    .tsa-stock.featured {
      border-left: 3px solid ${C.green};
    }
    .tsa-stock-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 6px;
    }
    .tsa-stock-name {
      font-size: 13px;
      font-weight: 700;
      color: ${C.text};
      line-height: 1.3;
    }
    .tsa-acro {
      font-size: 10px;
      font-weight: 700;
      color: ${C.green};
      background: rgba(124, 200, 51, 0.1);
      padding: 2px 7px;
      border-radius: 3px;
      letter-spacing: 0.5px;
      flex-shrink: 0;
    }
    .tsa-benefit-text {
      font-size: 11px;
      color: ${C.text2};
      margin-bottom: 8px;
      line-height: 1.4;
    }
    .tsa-meta {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1px;
    }
    .tsa-meta-item {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      padding: 3px 0;
    }
    .tsa-meta-item .k { color: ${C.text3}; }
    .tsa-meta-item .v { font-weight: 600; color: ${C.text}; }
    .tsa-meta-item .v.green { color: ${C.green}; }
    .tsa-meta-item .v.red { color: ${C.red}; }
    .tsa-meta-item .v.amber { color: ${C.amber}; }
    .tsa-meta-item .v.purple { color: ${C.link}; }

    /* ── Progress Bar ── */
    .tsa-prog-wrap {
      margin-top: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .tsa-prog {
      flex: 1;
      height: 4px;
      background: ${C.bg};
      border-radius: 2px;
      overflow: hidden;
    }
    .tsa-prog-fill {
      height: 100%;
      border-radius: 2px;
      background: ${C.green};
      transition: width 0.5s ease;
    }
    .tsa-prog-pct {
      font-size: 11px;
      font-weight: 700;
      color: ${C.green};
      min-width: 36px;
      text-align: right;
    }

    /* ── CTA ── */
    .tsa-cta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
    }
    .tsa-cta.can-buy {
      background: rgba(124, 200, 51, 0.08);
      border: 1px solid rgba(124, 200, 51, 0.2);
      color: ${C.green};
    }
    .tsa-cta.need-more {
      background: rgba(212, 51, 51, 0.06);
      border: 1px solid rgba(212, 51, 51, 0.12);
      color: ${C.text2};
    }
    .tsa-cta a {
      color: ${C.link};
      text-decoration: none;
      font-weight: 700;
    }
    .tsa-cta a:hover { text-decoration: underline; }

    /* ── Tier Badge ── */
    .tsa-tier {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 3px;
      font-size: 10px;
      font-weight: 800;
      flex-shrink: 0;
    }

    /* ── Status Badges ── */
    .tsa-status {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 2px 6px;
      border-radius: 3px;
    }
    .tsa-status.owned {
      background: rgba(124, 200, 51, 0.12);
      color: ${C.green};
    }
    .tsa-status.partial {
      background: rgba(232, 166, 46, 0.12);
      color: ${C.amber};
    }
    .tsa-status.none {
      background: rgba(255,255,255,0.04);
      color: ${C.text3};
    }

    /* ── Settings ── */
    .tsa-field { margin-bottom: 14px; }
    .tsa-field label {
      display: block;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: ${C.text3};
      margin-bottom: 6px;
    }
    .tsa-input {
      width: 100%;
      padding: 10px 12px;
      background: ${C.bg3};
      border: 1px solid ${C.border};
      border-radius: 4px;
      color: ${C.text};
      font-size: 13px;
      font-family: inherit;
      outline: none;
      transition: border-color 0.2s;
      box-sizing: border-box;
    }
    .tsa-input:focus { border-color: ${C.green}; }
    .tsa-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      background: ${C.green};
      color: #111;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 700;
      font-size: 12px;
      font-family: inherit;
      transition: all 0.15s;
    }
    .tsa-btn:hover { background: #8fd644; }
    .tsa-btn:active { background: #6eb02a; }
    .tsa-btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      background: ${C.bg3};
      color: ${C.text2};
      border: 1px solid ${C.border};
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      font-size: 12px;
      font-family: inherit;
      transition: all 0.15s;
    }
    .tsa-btn-ghost:hover { background: #3a3a3a; color: ${C.text}; }

    /* ── Loading ── */
    .tsa-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      gap: 14px;
      color: ${C.text3};
      font-size: 13px;
    }
    .tsa-spinner {
      width: 24px;
      height: 24px;
      border: 2.5px solid ${C.border};
      border-top-color: ${C.green};
      border-radius: 50%;
      animation: tsa-spin 0.7s linear infinite;
    }
    @keyframes tsa-spin { to { transform: rotate(360deg); } }

    /* ── Empty state ── */
    .tsa-empty {
      text-align: center;
      padding: 40px 20px;
      color: ${C.text3};
      font-size: 13px;
      line-height: 1.6;
    }
    .tsa-empty .icon { font-size: 28px; margin-bottom: 10px; }

    /* ── Sort pills ── */
    .tsa-pills {
      display: flex;
      gap: 4px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .tsa-pill {
      padding: 5px 10px;
      border-radius: 3px;
      border: 1px solid ${C.border};
      background: ${C.bg2};
      color: ${C.text3};
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s;
      font-family: inherit;
    }
    .tsa-pill:hover { background: ${C.bg3}; color: ${C.text2}; }
    .tsa-pill.active {
      background: rgba(124, 200, 51, 0.1);
      border-color: rgba(124, 200, 51, 0.3);
      color: ${C.green};
    }

    /* ── Refresh ── */
    .tsa-refresh {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      background: transparent;
      border: 1px solid ${C.border};
      color: ${C.text3};
      font-size: 14px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .tsa-refresh:hover { background: ${C.bg3}; color: ${C.green}; }
    .tsa-refresh.spinning { animation: tsa-spin 0.7s linear infinite; }

    /* ── Floating Timer Bar ── */
    #tsa-timer-bar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 999998;
      height: 3px;
      background: ${C.bg2};
      display: flex;
      gap: 0;
      opacity: 0.85;
      transition: opacity 0.2s, height 0.2s;
    }
    #tsa-timer-bar:hover {
      height: 20px;
      opacity: 1;
    }
    .tsa-timer-seg {
      height: 100%;
      position: relative;
      transition: all 0.5s ease;
    }
    .tsa-timer-seg .tsa-timer-label {
      display: none;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 9px;
      font-weight: 700;
      color: #000;
      white-space: nowrap;
      font-family: Arial, sans-serif;
    }
    #tsa-timer-bar:hover .tsa-timer-label { display: block; }

    /* ── FAB Notification Badge ── */
    #tsa-fab-badge {
      position: absolute;
      top: -6px;
      left: -10px;
      border-radius: 6px;
      background: ${C.red};
      color: #fff;
      font-size: 8px;
      font-weight: 700;
      display: none;
      align-items: center;
      gap: 1px;
      padding: 2px 4px;
      font-family: Arial, sans-serif;
      white-space: nowrap;
      letter-spacing: 0.5px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.4);
      animation: tsa-badge-pulse 2s ease-in-out infinite;
    }
    @keyframes tsa-badge-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }
    .tsa-badge-letter {
      display: inline-block;
      width: 11px;
      height: 11px;
      line-height: 11px;
      text-align: center;
      border-radius: 3px;
      font-size: 7px;
      font-weight: 800;
    }
    .tsa-badge-e { background: #7cc833; color: #000; }
    .tsa-badge-n { background: #e34444; color: #fff; }
    .tsa-badge-h { background: #ffc107; color: #000; }
    .tsa-badge-d { background: #3b82f6; color: #fff; }

    /* ── Collapsible Sections ── */
    .tsa-collapsible {
      cursor: pointer;
      user-select: none;
    }
    .tsa-collapsible::after {
      content: '▾';
      float: right;
      font-size: 10px;
      color: ${C.text3};
      transition: transform 0.2s;
    }
    .tsa-collapsible.collapsed::after {
      transform: rotate(-90deg);
    }
    .tsa-collapse-body {
      overflow: hidden;
      transition: max-height 0.25s ease, opacity 0.2s ease;
      max-height: 2000px;
      opacity: 1;
    }
    .tsa-collapse-body.collapsed {
      max-height: 0;
      opacity: 0;
      margin: 0;
    }

    /* ── Animations ── */
    .tsa-stock {
      transition: transform 0.1s ease, box-shadow 0.15s ease;
    }
    .tsa-stock:hover {
      transform: translateX(2px);
    }
    .tsa-stock.featured:hover {
      box-shadow: 0 2px 8px rgba(124,200,51,0.15);
    }
    #tsa-panel {
      transition: right 0.25s cubic-bezier(0.4,0,0.2,1);
    }

    /* ── Compact Mode ── */
    .tsa-compact .tsa-stock {
      padding: 5px 10px !important;
    }
    .tsa-compact .tsa-section {
      font-size: 9px !important;
      margin: 8px 0 3px !important;
    }
    .tsa-compact .tsa-stock-name {
      font-size: 11px !important;
    }

    /* ── Layout Setting Toggles ── */
    .tsa-toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 0;
      border-bottom: 1px solid ${C.border};
    }
    .tsa-toggle-row:last-child { border-bottom: none; }
    .tsa-toggle {
      position: relative;
      width: 36px;
      height: 20px;
      background: ${C.bg};
      border-radius: 10px;
      cursor: pointer;
      transition: background 0.2s;
      border: 1px solid ${C.border};
    }
    .tsa-toggle.on {
      background: ${C.green};
      border-color: ${C.green};
    }
    .tsa-toggle::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      background: #fff;
      border-radius: 50%;
      transition: left 0.2s;
    }
    .tsa-toggle.on::after {
      left: 18px;
    }
  `;

  // ── Helpers ──
  const $ = (s, p) => (p || document).querySelector(s);
  const $$ = (s, p) => [...(p || document).querySelectorAll(s)];
  const fmt = (n) => {
    if (n === undefined || n === null) return '$0';
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + '$' + (abs / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return sign + '$' + (abs / 1e6).toFixed(2) + 'M';
    if (abs >= 1e3) return sign + '$' + (abs / 1e3).toFixed(1) + 'K';
    return sign + '$' + abs.toLocaleString();
  };
  const pct = (n) => Math.min(n * 100, 100).toFixed(1) + '%';
  const tierBadge = (id) => {
    const bv = BENEFIT_VALUES[id];
    if (!bv) return '';
    const c = TIER_COLORS[bv.tier] || '#888';
    return `<span class="tsa-tier" style="background:${c}18;color:${c};">${bv.tier}</span>`;
  };

  // ── API (v1 — stable, well-documented) ──
  async function apiCall(section, selections) {
    const key = GM_getValue('tsa_apikey', '');
    if (!key) throw new Error('NO_KEY');
    const url = `https://api.torn.com/${section}/?selections=${selections}&key=${key}`;
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        onload(r) {
          try {
            const d = JSON.parse(r.responseText);
            if (d.error) reject(new Error(d.error.error || JSON.stringify(d.error)));
            else resolve(d);
          } catch (e) { reject(e); }
        },
        onerror: reject,
      });
    });
  }

  async function fetchAllData() {
    // Combine into just 2 API calls instead of 11 to stay well under 100/min limit
    // Main call: 2 API requests with proven selections
    const [userData, tornData] = await Promise.all([
      apiCall('user', 'stocks,money,workstats,bars,networth,education,cooldowns,profile,battlestats'),
      apiCall('torn', 'stocks,education'),
    ]);

    // Optional extras — fetch separately so a failure doesn't break everything
    let extraData = {};
    try {
      extraData = await apiCall('user', 'attacks,events,merits,honors');
    } catch(e) {}

    // The combined response has all fields merged into one object
    // points is already in userData from the money selection
    return {
      stocksData: tornData,
      userStocks: userData,
      userMoney: userData,
      userWorkStats: userData,
      userBars: userData,
      userNetworth: userData,
      userEducation: userData,
      userCooldowns: userData,
      userProfile: userData,
      userBattleStats: userData,
      tornEducation: tornData,
      userAttacks: extraData,
      userEvents: extraData,
      userMerits: extraData,
      userHonors: extraData,
    };
  }

  // ── Analysis ──
  function analyzeStocks(data) {
    const { stocksData, userStocks, userMoney, userWorkStats, userBars, userNetworth, userEducation, userCooldowns, userProfile, userBattleStats, tornEducation, userAttacks, userEvents, userMerits, userHonors } = data;

    // Cache work stats for Jobs tab
    if (userWorkStats) {
      cachedWorkStats = {
        man: userWorkStats.manual_labor || 0,
        int: userWorkStats.intelligence || 0,
        end: userWorkStats.endurance || 0,
      };
    }

    // Cache extra data for Dashboard
    cachedBars = userBars;
    cachedNetworth = userNetworth;
    cachedEducation = userEducation;
    cachedTornEducation = tornEducation; // course name lookup
    cachedCooldowns = userCooldowns;
    cachedProfile = userProfile;
    cachedBattleStats = userBattleStats;
    cachedAttacks = userAttacks;
    cachedEvents = userAttacks;  // events come from the same extra call
    cachedMerits = userAttacks;
    cachedHonors = userAttacks;
    cachedPoints = userMoney;    // points field comes from money selection

    // Log networth history
    if (userNetworth && userNetworth.networth) {
      logNetworthHistory(userNetworth.networth);
    }

    // v1 torn/stocks returns { stocks: { "1": {...}, "2": {...} } }
    const stocksObj = stocksData.stocks || {};
    const stocks = Object.values(stocksObj);

    // v1 user/stocks returns { stocks: { "1": { stock_id, total_shares, transactions: {...} } } }
    const owned = {};
    if (userStocks && userStocks.stocks) {
      const userStocksObj = userStocks.stocks;
      for (const [sid, stockData] of Object.entries(userStocksObj)) {
        const id = parseInt(sid);
        let totalShares = 0;
        let totalCost = 0;
        if (stockData.transactions) {
          for (const tx of Object.values(stockData.transactions)) {
            totalShares += tx.shares || 0;
            totalCost += (tx.shares || 0) * (tx.bought_price || 0);
          }
        } else {
          totalShares = stockData.total_shares || 0;
        }
        if (totalShares > 0) {
          owned[id] = { shares: totalShares, cost: totalCost };
        }
      }
    }

    const opportunities = [];
    for (const stock of stocks) {
      const sid = stock.stock_id;
      if (!stock.benefit || !stock.benefit.requirement) continue;

      const price = stock.current_price;
      const required = stock.benefit.requirement;
      const have = owned[sid] ? owned[sid].shares : 0;
      const need = Math.max(0, required - have);
      const costToReach = need * price;
      const totalCost = required * price;
      const progress = Math.min(have / required, 1);
      const hasBlock = have >= required;

      const benefitVal = BENEFIT_VALUES[sid];
      const monthlyValue = benefitVal ? benefitVal.monthly : 1000000;
      const roi = costToReach > 0 ? (monthlyValue * 12) / costToReach : (hasBlock ? Infinity : 0);
      const paybackMonths = costToReach > 0 ? costToReach / monthlyValue : 0;

      opportunities.push({
        id: sid,
        name: stock.name,
        acronym: stock.acronym,
        price, required, have, need,
        costToReach, totalCost, progress, hasBlock,
        benefit: stock.benefit.description,
        forecast: stock.forecast,
        demand: stock.demand,
        monthlyValue, roi, paybackMonths,
        currentValue: have * price,
        profitLoss: owned[sid] ? (have * price) - owned[sid].cost : 0,
        tier: benefitVal ? benefitVal.tier : 'D',
        cat: benefitVal ? benefitVal.cat : 'Other',
      });
    }

    const ownedBlocks = opportunities.filter(o => o.hasBlock).sort((a, b) => b.monthlyValue - a.monthlyValue);
    const unowned = opportunities.filter(o => !o.hasBlock).sort((a, b) => a.costToReach - b.costToReach);

    // Log stock prices for sparklines
    logStockPrices(opportunities);

    // Check price alerts
    checkStockAlerts(opportunities);

    // v1 user/money returns: money_onhand, city_bank: {amount}, cayman_bank, vault_amount, points
    const balance = {
      wallet: userMoney.money_onhand || 0,
      bank: (userMoney.city_bank && userMoney.city_bank.amount) || 0,
      cayman: userMoney.cayman_bank || 0,
      vault: userMoney.vault_amount || 0,
      points: userMoney.points || 0,
    };
    balance.total = balance.wallet + balance.bank + balance.cayman;

    const monthlyIncome = ownedBlocks.reduce((sum, o) => sum + o.monthlyValue, 0);
    const portfolioValue = opportunities.reduce((sum, o) => sum + o.currentValue, 0);
    const totalPL = opportunities.reduce((sum, o) => sum + o.profitLoss, 0);

    return { opportunities, ownedBlocks, unowned, balance, monthlyIncome, portfolioValue, totalPL };
  }

  // ── Render Helpers ──
  function stockCard(s, opts = {}) {
    const canAfford = s.costToReach > 0 && cachedAnalysis && cachedAnalysis.balance.wallet >= s.costToReach;
    const statusClass = s.hasBlock ? 'owned' : (s.have > 0 ? 'partial' : 'none');
    const statusLabel = s.hasBlock ? '✓ Active' : (s.have > 0 ? 'In Progress' : 'Not Started');

    let html = `<div class="tsa-stock${opts.featured ? ' featured' : ''}">`;
    html += `<div class="tsa-stock-head">`;
    html += `<div>
      <div class="tsa-stock-name">${tierBadge(s.id)} ${s.name}</div>
    </div>`;
    html += `<div style="display:flex;gap:6px;align-items:center;">
      <span class="tsa-status ${statusClass}">${statusLabel}</span>
      <span class="tsa-acro">${s.acronym}</span>
    </div>`;
    html += `</div>`;

    html += `<div class="tsa-benefit-text">${s.benefit}</div>`;

    html += `<div class="tsa-meta">`;
    const priceHistory = getStockPriceHistory(s.acronym);
    html += `<div class="tsa-meta-item"><span class="k">Price</span><span class="v" style="display:flex;align-items:center;gap:6px;">${priceHistory.length > 2 ? sparklineSVG(priceHistory, 50, 14) : ''}${fmt(s.price)}</span></div>`;
    html += `<div class="tsa-meta-item"><span class="k">Shares</span><span class="v">${s.have.toLocaleString()} / ${s.required.toLocaleString()}</span></div>`;

    if (s.hasBlock) {
      html += `<div class="tsa-meta-item"><span class="k">Value</span><span class="v">${fmt(s.currentValue)}</span></div>`;
      html += `<div class="tsa-meta-item"><span class="k">P/L</span><span class="v ${s.profitLoss >= 0 ? 'green' : 'red'}">${s.profitLoss >= 0 ? '+' : ''}${fmt(s.profitLoss)}</span></div>`;
      html += `<div class="tsa-meta-item"><span class="k">Monthly est.</span><span class="v green">${fmt(s.monthlyValue)}</span></div>`;
    } else {
      html += `<div class="tsa-meta-item"><span class="k">Cost left</span><span class="v ${canAfford ? 'green' : 'red'}">${fmt(s.costToReach)}</span></div>`;
      html += `<div class="tsa-meta-item"><span class="k">Payback</span><span class="v amber">${s.paybackMonths.toFixed(1)} mo</span></div>`;
      html += `<div class="tsa-meta-item"><span class="k">Annual ROI</span><span class="v purple">${s.roi === Infinity ? '∞' : pct(s.roi)}</span></div>`;
      html += `<div class="tsa-meta-item"><span class="k">Forecast</span><span class="v">${s.forecast || '—'}</span></div>`;
    }
    html += `</div>`;

    if (!s.hasBlock) {
      html += `<div class="tsa-prog-wrap">
        <div class="tsa-prog"><div class="tsa-prog-fill" style="width:${(s.progress * 100).toFixed(1)}%"></div></div>
        <span class="tsa-prog-pct">${pct(s.progress)}</span>
      </div>`;
    }

    if (opts.showCTA && !s.hasBlock) {
      if (canAfford) {
        html += `<div class="tsa-cta can-buy">✅ You can invest now — <a href="https://www.torn.com/page.php?sid=stocks">Go to Stocks →</a></div>`;
      } else if (cachedAnalysis) {
        const diff = s.costToReach - cachedAnalysis.balance.wallet;
        html += `<div class="tsa-cta need-more">Need <strong style="color:#f87171;">${fmt(diff)}</strong> more to complete this block</div>`;
      }
    }

    html += `</div>`;
    return html;
  }

  // ── UI Creation ──
  function createUI() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    // FAB
    const fab = document.createElement('button');
    fab.id = 'tsa-fab';
    fab.innerHTML = '📊<span class="fab-label">Torn</span><span id="tsa-fab-badge"></span>';
    fab.title = 'Tornkit';
    document.body.appendChild(fab);

    // Overlay
    const overlay = document.createElement('div');
    overlay.id = 'tsa-overlay';
    document.body.appendChild(overlay);

    // Panel
    const panel = document.createElement('div');
    panel.id = 'tsa-panel';
    panel.innerHTML = `
      <div class="tsa-header">
        <button class="tsa-back" id="tsa-back">← <span class="tsa-back-label">Torn</span></button>
        <h2>Tornkit</h2>
        <div style="display:flex;gap:6px;">
          <button class="tsa-refresh" id="tsa-refresh" title="Refresh data">↻</button>
          <button class="tsa-close" id="tsa-close">✕</button>
        </div>
      </div>
      <div class="tsa-tabs" id="tsa-primary-tabs">
        <button class="tsa-tab active" data-section="dashboard">Home</button>
        <button class="tsa-tab" data-section="stocks">Stocks</button>
        <button class="tsa-tab" data-section="jobs">Jobs</button>
        <button class="tsa-tab" data-section="travel">Travel</button>
        <button class="tsa-tab" data-section="targets">Targets</button>
        <button class="tsa-tab" data-section="market">Market</button>
        <button class="tsa-tab" data-section="friends">Friends</button>
        <button class="tsa-tab" data-section="settings">Settings</button>
      </div>
      <div class="tsa-subtabs" id="tsa-sub-tabs"></div>
      <div class="tsa-body" id="tsa-body"></div>
    `;
    document.body.appendChild(panel);

    // Events
    fab.addEventListener('click', () => { fab.style.display = 'none'; togglePanel(true); });
    overlay.addEventListener('click', () => { fab.style.display = ''; togglePanel(false); });
    $('#tsa-close').addEventListener('click', () => { fab.style.display = ''; togglePanel(false); });
    $('#tsa-back').addEventListener('click', () => { fab.style.display = ''; togglePanel(false); });

    // Swipe right to close on touch devices
    let touchStartX = 0;
    panel.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    panel.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (dx > 80) { fab.style.display = ''; togglePanel(false); }
    }, { passive: true });
    $('#tsa-refresh').addEventListener('click', () => {
      const btn = $('#tsa-refresh');
      btn.classList.add('spinning');
      loadData().finally(() => btn.classList.remove('spinning'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('#tsa-panel').classList.contains('active')) {
        fab.style.display = '';
        togglePanel(false);
      }
    });

    // Primary tab click → update sub-tabs and render
    $$('#tsa-primary-tabs .tsa-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        $$('#tsa-primary-tabs .tsa-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentSection = tab.dataset.section;
        updateSubTabs();
      });
    });

    updateSubTabs();
  }

  // ── Navigation State ──
  let cachedAnalysis = null;
  let cachedWorkStats = null;
  let cachedBars = null;
  let cachedNetworth = null;
  let cachedEducation = null;
  let cachedTornEducation = null; // course catalog from torn?selections=education
  let cachedCooldowns = null;
  let cachedProfile = null;
  let cachedBattleStats = null;
  let cachedAttacks = null;
  let cachedPoints = null;
  let cachedEvents = null;
  let cachedMerits = null;
  let cachedHonors = null;
  let cachedLevelProgress = null; // { percentage } estimated from HoF rank
  let lastUpdated = null;
  let currentSection = 'dashboard';
  let currentSubTab = { dashboard: 'overview', stocks: 'recommend', jobs: 'find', settings: null };

  // Networth history (stored in GM)
  function logNetworthHistory(nw) {
    try {
      const history = JSON.parse(GM_getValue('tsa_nw_history', '[]'));
      const today = new Date().toISOString().slice(0, 10);
      // One entry per day max
      if (history.length > 0 && history[history.length - 1].date === today) {
        history[history.length - 1].nw = nw;
      } else {
        history.push({ date: today, nw });
      }
      // Keep last 90 days
      while (history.length > 90) history.shift();
      GM_setValue('tsa_nw_history', JSON.stringify(history));
    } catch (e) {}
  }
  function getNetworthHistory() {
    try { return JSON.parse(GM_getValue('tsa_nw_history', '[]')); }
    catch { return []; }
  }

  // ── Stock Price History (sparklines) ──
  function logStockPrices(stocks) {
    try {
      const history = JSON.parse(GM_getValue('tsa_stock_prices', '{}'));
      const now = new Date().toISOString().slice(0, 13); // hourly granularity
      for (const s of stocks) {
        if (!s.price || !s.acronym) continue;
        if (!history[s.acronym]) history[s.acronym] = [];
        const arr = history[s.acronym];
        // One entry per hour
        if (arr.length > 0 && arr[arr.length - 1].t === now) {
          arr[arr.length - 1].p = s.price;
        } else {
          arr.push({ t: now, p: s.price });
        }
        // Keep last 168 entries (~7 days hourly)
        while (arr.length > 168) arr.shift();
      }
      GM_setValue('tsa_stock_prices', JSON.stringify(history));
    } catch(e) {}
  }
  function getStockPriceHistory(acronym) {
    try {
      const history = JSON.parse(GM_getValue('tsa_stock_prices', '{}'));
      return history[acronym] || [];
    } catch { return []; }
  }

  // ── Stock Price Alerts ──
  function getStockAlerts() {
    try { return JSON.parse(GM_getValue('tsa_stock_alerts', '[]')); }
    catch { return []; }
  }
  function saveStockAlerts(alerts) { GM_setValue('tsa_stock_alerts', JSON.stringify(alerts)); }

  function checkStockAlerts(opportunities) {
    const alerts = getStockAlerts();
    if (alerts.length === 0) return;

    for (const alert of alerts) {
      if (alert.fired) continue;
      const stock = opportunities.find(s => s.acronym === alert.acronym);
      if (!stock) continue;

      let triggered = false;
      if (alert.direction === 'below' && stock.price <= alert.target) triggered = true;
      if (alert.direction === 'above' && stock.price >= alert.target) triggered = true;

      if (triggered) {
        alert.fired = true;
        try {
          GM_notification({
            title: `Tornkit: ${stock.acronym} Alert`,
            text: `${stock.name} is now ${fmt(stock.price)} (target: ${alert.direction} ${fmt(alert.target)})`,
            timeout: 10000,
          });
        } catch(e) {
          // Fallback if GM_notification not available
          console.log(`[Tornkit] Alert: ${stock.acronym} hit ${fmt(stock.price)}`);
        }
      }
    }
    saveStockAlerts(alerts);
  }

  // ── Sparkline SVG generator ──
  function sparklineSVG(prices, width, height, color) {
    if (!prices || prices.length < 2) return '';
    const vals = prices.map(p => typeof p === 'object' ? p.p : p);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const range = max - min || 1;
    const step = width / (vals.length - 1);

    const points = vals.map((v, i) =>
      `${(i * step).toFixed(1)},${(height - ((v - min) / range) * (height - 2) - 1).toFixed(1)}`
    ).join(' ');

    const lastY = height - ((vals[vals.length - 1] - min) / range) * (height - 2) - 1;
    const isUp = vals[vals.length - 1] >= vals[0];
    const lineColor = color || (isUp ? '#7cc833' : '#d43333');

    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="display:block;">
      <polyline points="${points}" fill="none" stroke="${lineColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${((vals.length - 1) * step).toFixed(1)}" cy="${lastY.toFixed(1)}" r="2" fill="${lineColor}"/>
    </svg>`;
  }

  // ── Background auto-refresh for timer bar ──
  let bgRefreshInterval = null;

  function startBackgroundRefresh() {
    if (bgRefreshInterval) return;
    const key = GM_getValue('tsa_apikey', '');
    if (!key) return;

    // Refresh bars every 2 minutes (conserve API calls — limit is 100/min)
    bgRefreshInterval = setInterval(async () => {
      try {
        const bars = await apiCall('user', 'bars,cooldowns');
        if (bars) {
          cachedBars = bars;
          cachedCooldowns = bars;
          updateTimerBar();
        }
      } catch(e) {}
    }, 120000);
  }

  const SUB_TABS = {
    dashboard: [
      { id: 'overview',   label: 'Overview' },
      { id: 'checklist',  label: 'Daily' },
      { id: 'networth',   label: 'Networth' },
      { id: 'gym',        label: 'Gym' },
      { id: 'crimes',     label: 'Crimes' },
      { id: 'education',  label: 'Education' },
      { id: 'events',     label: 'Events' },
      { id: 'merits',     label: 'Merits' },
      { id: 'chain',      label: 'Chain' },
    ],
    stocks: [
      { id: 'recommend', label: 'Picks' },
      { id: 'portfolio', label: 'Portfolio' },
      { id: 'all',       label: 'All Stocks' },
      { id: 'alerts',    label: 'Alerts' },
    ],
    jobs: [
      { id: 'find',     label: 'Find Jobs' },
      { id: 'city',     label: 'City Jobs' },
      { id: 'tracked',  label: 'Tracked' },
    ],
    travel: [
      { id: 'planner',  label: 'Planner' },
      { id: 'items',    label: 'All Items' },
    ],
    targets: [
      { id: 'recommended', label: 'For You' },
      { id: 'browse',      label: 'Browse' },
      { id: 'spy',         label: 'Stat Spy' },
    ],
    market: [
      { id: 'search',   label: 'Search' },
      { id: 'popular',  label: 'Popular' },
      { id: 'bazaar',   label: 'My Bazaar' },
      { id: 'deals',    label: 'Deals' },
    ],
    friends: [],
    settings: [],
  };

  function updateSubTabs() {
    const container = $('#tsa-sub-tabs');
    if (!container) return;
    const subs = SUB_TABS[currentSection] || [];

    if (subs.length === 0) {
      container.style.display = 'none';
    } else {
      container.style.display = 'flex';
      const activeId = currentSubTab[currentSection] || subs[0].id;
      container.innerHTML = subs.map(s =>
        `<button class="tsa-subtab${s.id === activeId ? ' active' : ''}" data-subtab="${s.id}">${s.label}</button>`
      ).join('');

      $$('.tsa-subtab', container).forEach(btn => {
        btn.addEventListener('click', () => {
          currentSubTab[currentSection] = btn.dataset.subtab;
          updateSubTabs();
        });
      });
    }

    renderCurrentView();
  }

  function renderCurrentView() {
    const body = $('#tsa-body');
    if (!body) return;

    if (currentSection === 'settings') {
      renderSettings(body);
      return;
    }

    if (currentSection === 'market') {
      const sub = currentSubTab.market || 'search';
      switch (sub) {
        case 'search':  renderMarketSearch(body); break;
        case 'popular': renderMarketPopular(body); break;
        case 'bazaar':  renderMyBazaar(body); break;
        case 'deals':   renderBazaarDeals(body); break;
      }
      return;
    }

    if (currentSection === 'friends') {
      renderFriends(body);
      return;
    }

    if (currentSection === 'travel') {
      const sub = currentSubTab.travel || 'planner';
      switch (sub) {
        case 'planner': renderTravelPlanner(body); break;
        case 'items':   renderTravelItems(body);   break;
      }
      return;
    }

    if (currentSection === 'targets') {
      const sub = currentSubTab.targets || 'recommended';
      if (sub === 'recommended') renderTargetsRecommended(body);
      else if (sub === 'spy') renderStatSpy(body);
      else renderTargets(body);
      return;
    }

    if (currentSection === 'jobs') {
      const sub = currentSubTab.jobs || 'hiring';
      renderJobs(body, sub);
      return;
    }

    if (currentSection === 'dashboard') {
      if (!cachedAnalysis) {
        body.innerHTML = '<div class="tsa-loading"><div class="tsa-spinner"></div>Loading…</div>';
        return;
      }
      const sub = currentSubTab.dashboard || 'overview';
      switch (sub) {
        case 'overview':  renderDashboard(body); break;
        case 'networth':  renderNetworthChart(body); break;
        case 'gym':       renderGymAdvisor(body); break;
        case 'crimes':    renderCrimes(body); break;
        case 'education': renderEducation(body); break;
        case 'checklist': renderChecklist(body); break;
        case 'events':    renderEventLog(body); break;
        case 'merits':    renderMerits(body); break;
        case 'chain':     renderChainHelper(body); break;
      }
      return;
    }

    // Stocks section
    if (!cachedAnalysis) {
      body.innerHTML = '<div class="tsa-loading"><div class="tsa-spinner"></div>Loading…</div>';
      return;
    }
    const sub = currentSubTab.stocks || 'recommend';
    switch (sub) {
      case 'recommend': renderRecommend(body); break;
      case 'portfolio': renderPortfolio(body); break;
      case 'all':       renderAll(body);       break;
      case 'alerts':    renderAlerts(body);    break;
    }
  }

  function togglePanel(show) {
    const p = $('#tsa-panel');
    const o = $('#tsa-overlay');
    if (show) {
      p.classList.add('active');
      o.classList.add('active');
      // Only fetch if data is stale (>2 min old) or missing
      const stale = !lastUpdated || (Date.now() - lastUpdated > 120000);
      if (stale || !cachedAnalysis) loadData();
      else {
        updateSubTabs();
      }
    } else {
      p.classList.remove('active');
      o.classList.remove('active');
    }
  }

  function timeAgo(ts) {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 10) return 'just now';
    if (diff < 60) return diff + 's ago';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    return Math.floor(diff / 3600) + 'h ago';
  }

  async function loadData() {
    const body = $('#tsa-body');
    const key = GM_getValue('tsa_apikey', '');
    if (!key) {
      currentSection = 'settings';
      $$('#tsa-primary-tabs .tsa-tab').forEach(t => t.classList.remove('active'));
      $$('#tsa-primary-tabs .tsa-tab').forEach(t => { if (t.dataset.section === 'settings') t.classList.add('active'); });
      updateSubTabs();
      return;
    }
    body.innerHTML = '<div class="tsa-loading"><div class="tsa-spinner"></div>Fetching data…</div>';
    try {
      const data = await fetchAllData();
      cachedAnalysis = analyzeStocks(data);
      lastUpdated = Date.now();
      updateTimerBar();
      updateSubTabs();
    } catch (e) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">⚠️</div>
        <strong style="color:#f87171;">${e.message}</strong><br>
        Check your API key in Settings.<br>You need at least "Limited" access.</div>`;
    }
  }

  // ── Tab: Dashboard Overview ──
  function renderDashboard(body) {
    const a = cachedAnalysis;
    const p = cachedProfile || {};
    const nw = cachedNetworth || {};
    const bars = cachedBars || {};
    const cd = cachedCooldowns || {};
    const nwHistory = getNetworthHistory();

    // Color palette for networth categories
    const nwColors = ['#7cc833','#6cb5f9','#e8a62e','#d43333','#9b59b6','#1abc9c','#e67e22','#3498db','#e74c3c','#2ecc71','#f39c12','#8e44ad','#16a085'];

    let html = '';

    // ── Player Card + Bars (combined) ──
    html += `<div class="tsa-stock" style="border-left:3px solid ${C.green};padding:12px 14px;">`;

    // Level progress from HoF estimation (async, may already be cached)
    if (!cachedLevelProgress) estimateLevelProgress().then(() => { if (cachedLevelProgress) renderCurrentView(); });
    const lvlPct = cachedLevelProgress ? cachedLevelProgress.percentage : null;

    // Top row: name + networth
    const totalNW = nw.networth ? nw.networth.total || 0 : 0;
    html += `<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:${lvlPct !== null ? '6' : '10'}px;">
      <div>
        <div style="font-size:15px;font-weight:700;color:${C.text};">${p.name || 'Player'}</div>
        <div style="font-size:10px;color:${C.text3};margin-top:1px;">Level ${p.level || '?'} · ${p.rank || ''}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:9px;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;">Networth</div>
        <div style="font-size:16px;font-weight:700;color:${C.green};">${fmt(totalNW)}</div>
      </div>
    </div>`;

    // Level progress bar
    if (lvlPct !== null) {
      html += `<div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
          <span style="font-size:9px;font-weight:600;color:${C.text3};">Level ${p.level || '?'} → ${(p.level || 0) + 1}</span>
          <span style="font-size:9px;font-weight:700;color:${C.amber};">${lvlPct.toFixed(1)}%</span>
        </div>
        <div style="height:6px;background:${C.bg};border-radius:3px;overflow:hidden;">
          <div style="height:100%;width:${lvlPct.toFixed(1)}%;background:linear-gradient(90deg, ${C.amber}, ${C.green});border-radius:3px;transition:width 0.3s;"></div>
        </div>
      </div>`;
    }

    // Status bars - compact inline
    if (bars.energy || bars.nerve || bars.happy || bars.life) {
      const barData = [
        { label: 'E', full: 'Energy', data: bars.energy, color: C.green, link: '/gym.php' },
        { label: 'N', full: 'Nerve',  data: bars.nerve,  color: '#d43333', link: '/crimes.php' },
        { label: 'H', full: 'Happy',  data: bars.happy,  color: C.amber, link: '/item.php' },
        { label: 'L', full: 'Life',   data: bars.life,   color: C.link, link: '/hospitalview.php' },
      ];
      html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">`;
      for (const b of barData) {
        if (!b.data) continue;
        const cur = b.data.current || 0;
        const max = b.data.maximum || 1;
        const pctVal = Math.min((cur / max) * 100, 100);
        const isFull = cur >= max;
        const fullAt = b.data.fulltime;
        let timerStr = '';
        if (fullAt && cur < max) {
          const secsLeft = fullAt - Math.floor(Date.now() / 1000);
          if (secsLeft > 0) {
            const mins = Math.floor(secsLeft / 60);
            const hrs = Math.floor(mins / 60);
            timerStr = hrs > 0 ? `${hrs}h${mins % 60}m` : `${mins}m`;
          }
        }
        html += `
          <div style="background:${C.bg};border-radius:4px;padding:6px 8px;position:relative;overflow:hidden;">
            <div style="position:absolute;top:0;left:0;bottom:0;width:${pctVal}%;background:${b.color}15;"></div>
            <div style="position:relative;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:10px;font-weight:700;color:${b.color};">${b.full}</span>
              <span style="font-size:10px;font-weight:700;color:${isFull ? C.green : C.text};">${cur}/${max}${timerStr ? ` · ${timerStr}` : ''}</span>
            </div>
            <div style="position:relative;height:3px;background:${C.bg2};border-radius:2px;margin-top:4px;overflow:hidden;">
              <div style="height:100%;width:${pctVal}%;background:${b.color};border-radius:2px;"></div>
            </div>
          </div>
        `;
      }
      html += `</div>`;
    }

    // Cooldowns inline (only if active)
    if (cd.drug || cd.medical || cd.booster) {
      const cdList = [
        { label: 'Drug', secs: cd.drug || 0, icon: '💊' },
        { label: 'Medical', secs: cd.medical || 0, icon: '🏥' },
        { label: 'Booster', secs: cd.booster || 0, icon: '⚡' },
      ].filter(c => c.secs > 0);

      if (cdList.length > 0) {
        html += `<div style="display:flex;gap:6px;margin-top:6px;">`;
        for (const c of cdList) {
          const mins = Math.floor(c.secs / 60);
          const hrs = Math.floor(mins / 60);
          const str = hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`;
          html += `<div style="flex:1;background:${C.bg};border-radius:4px;padding:4px 8px;display:flex;align-items:center;gap:4px;">
            <span style="font-size:10px;">${c.icon}</span>
            <span style="font-size:9px;color:${C.text3};">${c.label}</span>
            <span style="font-size:10px;font-weight:600;color:${C.amber};margin-left:auto;">${str}</span>
          </div>`;
        }
        html += `</div>`;
      }
    }

    html += `</div>`; // End player card

    // ── Quick Actions ──
    html += `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:8px 0;">
      ${[
        { label: 'Gym',       icon: '🏋️', href: '/gym.php' },
        { label: 'Crimes',    icon: '🔪', href: '/crimes.php' },
        { label: 'Travel',    icon: '✈️', href: '/page.php?sid=travel' },
        { label: 'Casino',    icon: '🎰', href: '/casino.php' },
        { label: 'Education', icon: '📚', href: '/page.php?sid=education' },
        { label: 'Missions',  icon: '🎯', href: '/page.php?sid=missions' },
        { label: 'Faction',   icon: '⚔️', href: '/factions.php' },
        { label: 'Items',     icon: '🎒', href: '/item.php' },
      ].map(a => `<a href="${a.href}" target="_blank" style="text-decoration:none;background:${C.bg2};border:1px solid ${C.border};border-radius:6px;padding:8px 4px;text-align:center;transition:all 0.15s;">
        <div style="font-size:16px;line-height:1;">${a.icon}</div>
        <div style="font-size:9px;font-weight:600;color:${C.text3};margin-top:3px;">${a.label}</div>
      </a>`).join('')}
    </div>`;

    // ── Networth Breakdown ──
    if (nw.networth) {
      const total = nw.networth.total || 0;
      const parts = [
        { label: 'Points',        val: nw.networth.points || 0 },
        { label: 'Cash',          val: nw.networth.wallet || 0 },
        { label: 'Bank',          val: nw.networth.bank || 0 },
        { label: 'Stocks',        val: nw.networth.stockmarket || 0 },
        { label: 'Items',         val: nw.networth.itemmarket || 0 },
        { label: 'Display',       val: nw.networth.displaycase || 0 },
        { label: 'Bazaar',        val: nw.networth.bazaar || 0 },
        { label: 'Properties',    val: nw.networth.properties || 0 },
        { label: 'Company',       val: nw.networth.company || 0 },
        { label: 'Bookie',        val: nw.networth.bookie || 0 },
        { label: 'Piggy bank',    val: nw.networth.piggybank || 0 },
        { label: 'Vault',         val: nw.networth.vault || 0 },
        { label: 'Cayman',        val: nw.networth.cayman || 0 },
      ].filter(p => p.val > 0).sort((a, b) => b.val - a.val);

      html += `<div class="tsa-section">💰 Breakdown</div>`;

      // Stacked bar
      if (parts.length > 0 && total > 0) {
        html += `<div style="display:flex;height:8px;border-radius:4px;overflow:hidden;margin-bottom:8px;">`;
        parts.forEach((p, i) => {
          const w = (p.val / total) * 100;
          if (w < 0.3) return;
          html += `<div style="width:${w}%;background:${nwColors[i % nwColors.length]};min-width:2px;" title="${p.label}: ${fmt(p.val)}"></div>`;
        });
        html += `</div>`;
      }

      // List with coloured dots
      html += `<div class="tsa-stock" style="padding:10px 12px;">`;
      parts.forEach((p, i) => {
        const pctStr = total > 0 ? ((p.val / total) * 100).toFixed(1) : '0';
        html += `
          <div style="display:flex;align-items:center;gap:8px;padding:3px 0;${i > 0 ? 'border-top:1px solid ' + C.bg + ';' : ''}">
            <div style="width:8px;height:8px;border-radius:50%;background:${nwColors[i % nwColors.length]};flex-shrink:0;"></div>
            <span style="font-size:11px;color:${C.text2};flex:1;">${p.label}</span>
            <span style="font-size:11px;font-weight:600;color:${C.text};min-width:60px;text-align:right;">${fmt(p.val)}</span>
            <span style="font-size:9px;color:${C.text3};min-width:32px;text-align:right;">${pctStr}%</span>
          </div>
        `;
      });
      html += `</div>`;

      // History
      if (nwHistory.length > 1) {
        const totalVals = nwHistory.map(h => {
          const v = h.nw;
          return typeof v === 'object' ? (v.total || 0) : v;
        });
        const minV = Math.min(...totalVals);
        const maxV = Math.max(...totalVals);
        const range = maxV - minV || 1;
        const first = totalVals[0] || 0;
        const last = totalVals[totalVals.length - 1] || 0;
        const change = last - first;
        const changePct = first > 0 ? ((change / first) * 100).toFixed(1) : 0;

        html += `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
          <span style="font-size:10px;color:${C.text3};">${nwHistory.length}d history</span>
          <span style="font-size:11px;font-weight:600;color:${change >= 0 ? C.green : C.red};">${change >= 0 ? '▲' : '▼'} ${fmt(Math.abs(change))} (${Math.abs(changePct)}%)</span>
        </div>`;

        const barWidth = Math.max(3, Math.floor(360 / totalVals.length) - 1);
        html += `<div style="display:flex;align-items:end;gap:1px;height:36px;margin-top:4px;">`;
        for (let i = 0; i < totalVals.length; i++) {
          const h = Math.max(2, ((totalVals[i] - minV) / range) * 32 + 4);
          const isLast = i === totalVals.length - 1;
          html += `<div style="width:${barWidth}px;height:${h}px;background:${isLast ? C.green : C.green + '50'};border-radius:1px;" title="${nwHistory[i].date}: ${fmt(totalVals[i])}"></div>`;
        }
        html += `</div>`;
      }
    }

    // ── Battle Stats ──
    if (cachedBattleStats && (cachedBattleStats.strength || cachedBattleStats.defense)) {
      const bs = cachedBattleStats;
      const total = (bs.strength || 0) + (bs.defense || 0) + (bs.speed || 0) + (bs.dexterity || 0);
      html += `<div class="tsa-section">⚔️ Battle Stats</div>`;
      html += `<div class="tsa-stock" style="padding:10px 12px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;">Total</span>
          <span style="font-size:12px;font-weight:700;color:${C.text};">${total.toLocaleString()}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${[
            { label: 'STR', val: bs.strength || 0, color: C.red },
            { label: 'DEF', val: bs.defense || 0, color: C.link },
            { label: 'SPD', val: bs.speed || 0, color: C.green },
            { label: 'DEX', val: bs.dexterity || 0, color: C.amber },
          ].map(s => {
            const pct = total > 0 ? (s.val / total * 100).toFixed(0) : 0;
            return `<div style="background:${C.bg};border-radius:4px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:9px;font-weight:700;color:${s.color};">${s.label}</span>
              <span style="font-size:11px;font-weight:600;color:${C.text};">${s.val.toLocaleString()}</span>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    }

    // ── Stats Row: Work + Stocks combined ──
    html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">`;

    if (cachedWorkStats) {
      const ws = cachedWorkStats;
      html += `<div class="tsa-stock" style="padding:10px 12px;">
        <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Work Stats</div>
        <div style="display:flex;gap:4px;">
          ${[
            { label: 'MAN', val: ws.man, color: C.amber },
            { label: 'INT', val: ws.int, color: C.link },
            { label: 'END', val: ws.end, color: C.green },
          ].map(s => `<div style="flex:1;text-align:center;">
            <div style="font-size:13px;font-weight:700;color:${s.color};">${s.val.toLocaleString()}</div>
            <div style="font-size:8px;color:${C.text3};">${s.label}</div>
          </div>`).join(`<div style="width:1px;background:${C.border};"></div>`)}
        </div>
      </div>`;
    }

    if (a) {
      html += `<div class="tsa-stock" style="padding:10px 12px;">
        <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Stocks</div>
        <div style="display:flex;gap:4px;">
          <div style="flex:1;text-align:center;">
            <div style="font-size:13px;font-weight:700;color:${C.green};">${a.ownedBlocks.length}/${a.opportunities.length}</div>
            <div style="font-size:8px;color:${C.text3};">Benefits</div>
          </div>
          <div style="width:1px;background:${C.border};"></div>
          <div style="flex:1;text-align:center;">
            <div style="font-size:13px;font-weight:700;color:${C.text};">${fmt(a.portfolioValue)}</div>
            <div style="font-size:8px;color:${C.text3};">Value</div>
          </div>
        </div>
      </div>`;
    }

    html += `</div>`;

    // ── Faction Info ──
    if (p.faction && p.faction.faction_id) {
      html += `<div class="tsa-section tsa-collapsible" data-section="faction">🏴 Faction</div>`;
      html += `<div class="tsa-collapse-body" data-for="faction">
        <div class="tsa-stock" style="padding:8px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <a href="https://www.torn.com/factions.php?step=profile&ID=${p.faction.faction_id}" target="_blank" style="font-size:12px;font-weight:600;color:${C.link};text-decoration:none;">${p.faction.faction_name || 'Unknown'}</a>
            <span style="font-size:10px;color:${C.text3};">ID: ${p.faction.faction_id}</span>
          </div>
          ${p.faction.position ? `<div style="font-size:10px;color:${C.text3};margin-top:2px;">Position: <strong style="color:${C.text};">${p.faction.position}</strong></div>` : ''}
          <div style="margin-top:4px;">
            <a href="https://www.torn.com/factions.php" target="_blank" style="font-size:9px;color:${C.link};text-decoration:none;">Open Faction →</a>
          </div>
        </div>
      </div>`;
    }

    // ── Property Info (from profile) ──
    if (p.property) {
      html += `<div class="tsa-section tsa-collapsible" data-section="property">🏠 Property</div>`;
      html += `<div class="tsa-collapse-body" data-for="property">
        <div class="tsa-stock" style="padding:8px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;font-weight:600;color:${C.text};">${p.property}</span>
            <a href="https://www.torn.com/properties.php" target="_blank" style="font-size:9px;color:${C.link};text-decoration:none;">View →</a>
          </div>
        </div>
      </div>`;
    }

    // ── Points Value ──
    if (cachedPoints && cachedPoints.points) {
      const pts = cachedPoints.points;
      // Try to get points market price from cached data
      const pointsVal = pts * 45000; // Rough estimate ~$45k per point, updates vary
      html += `<div class="tsa-section tsa-collapsible" data-section="points">🎖️ Points</div>`;
      html += `<div class="tsa-collapse-body" data-for="points">
        <div class="tsa-stock" style="padding:8px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;font-weight:600;color:${C.text};">${pts.toLocaleString()} points</span>
            <span style="font-size:11px;color:${C.green};">~${fmt(pointsVal)}</span>
          </div>
          <div style="font-size:9px;color:${C.text3};margin-top:2px;">Estimated at ~$45k/point</div>
        </div>
      </div>`;
    }

    // ── Recent Attacks ──
    if (cachedAttacks && cachedAttacks.attacks) {
      const attacks = Object.values(cachedAttacks.attacks).sort((a, b) => (b.timestamp_ended || 0) - (a.timestamp_ended || 0)).slice(0, 5);
      if (attacks.length > 0) {
        html += `<div class="tsa-section tsa-collapsible" data-section="attacks">⚔️ Recent Attacks</div>`;
        html += `<div class="tsa-collapse-body" data-for="attacks">`;
        for (const atk of attacks) {
          const won = atk.result === 'Attacked' || atk.result === 'Mugged' || atk.result === 'Hospitalized' || atk.result === 'Special';
          const lost = atk.result === 'Lost';
          const fled = atk.result === 'Ran away' || atk.result === 'Stalemate';
          const resultColor = won ? C.green : lost ? C.red : C.amber;
          const defender = atk.defender_name || 'Unknown';
          const timeAgoStr = atk.timestamp_ended ? timeAgo(atk.timestamp_ended * 1000) : '';
          html += `<div class="tsa-stock" style="padding:6px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <span style="font-size:11px;font-weight:600;color:${C.text};">${defender}</span>
                <span style="font-size:9px;color:${C.text3};margin-left:4px;">${timeAgoStr}</span>
              </div>
              <span style="font-size:9px;font-weight:700;color:${resultColor};">${atk.result || '?'}</span>
            </div>
            ${atk.respect_gain ? `<div style="font-size:9px;color:${C.green};margin-top:1px;">+${atk.respect_gain.toFixed(2)} respect</div>` : ''}
          </div>`;
        }
        html += `</div>`;
      }
    }

    // ── Cooldown Timers ──
    if (cachedCooldowns) {
      const cd = cachedCooldowns;
      const cdItems = [
        { label: 'Drug',    secs: cd.drug || 0,     icon: '💊' },
        { label: 'Medical', secs: cd.medical || 0,   icon: '🏥' },
        { label: 'Booster', secs: cd.booster || 0,   icon: '⚡' },
      ].filter(c => c.secs > 0);

      if (cdItems.length > 0) {
        html += `<div class="tsa-section">⏳ Cooldowns</div>`;
        html += `<div style="display:flex;gap:4px;">`;
        for (const c of cdItems) {
          const hrs = Math.floor(c.secs / 3600);
          const mins = Math.floor((c.secs % 3600) / 60);
          const str = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
          html += `<div style="flex:1;background:${C.bg2};border:1px solid ${C.border};border-radius:6px;padding:8px;text-align:center;">
            <div style="font-size:14px;">${c.icon}</div>
            <div style="font-size:10px;font-weight:600;color:${C.amber};margin-top:2px;">${str}</div>
            <div style="font-size:8px;color:${C.text3};margin-top:1px;">${c.label}</div>
          </div>`;
        }
        html += `</div>`;
      }
    }

    // ── Revive Links (show when in hospital) ──
    if (cachedBars && cachedBars.hospital_timestamp && cachedBars.hospital_timestamp > Math.floor(Date.now() / 1000)) {
      const secsLeft = cachedBars.hospital_timestamp - Math.floor(Date.now() / 1000);
      const mins = Math.ceil(secsLeft / 60);
      html += `<div class="tsa-section">🏥 In Hospital (${mins}m left)</div>`;
      html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
        <a href="https://www.torn.com/forums.php#/p=forums&f=14" target="_blank" style="text-decoration:none;background:${C.bg2};border:1px solid ${C.border};border-radius:6px;padding:8px;text-align:center;">
          <div style="font-size:12px;">💉</div>
          <div style="font-size:9px;font-weight:600;color:${C.link};margin-top:2px;">Revive Forum</div>
        </a>
        <a href="https://www.torn.com/profiles.php?XID=4" target="_blank" style="text-decoration:none;background:${C.bg2};border:1px solid ${C.border};border-radius:6px;padding:8px;text-align:center;">
          <div style="font-size:12px;">🏨</div>
          <div style="font-size:9px;font-weight:600;color:${C.link};margin-top:2px;">Self-Revive</div>
        </a>
      </div>`;
    }

    if (lastUpdated) {
      html += `<div style="text-align:center;font-size:9px;color:${C.text3};margin-top:10px;">Updated ${timeAgo(lastUpdated)}</div>`;
    }

    body.innerHTML = html;
    restoreCollapsedStates();
    updateFabBadge();
  }

  // ── Tab: Networth Chart ──
  function renderNetworthChart(body) {
    const nwHistory = getNetworthHistory();

    let html = '';

    if (nwHistory.length < 2) {
      html += `<div class="tsa-empty"><div class="icon">📊</div>
        Not enough data yet. Networth is logged once per day.<br>
        <span style="font-size:10px;color:${C.text3};">Check back in a few days for a chart.</span>
      </div>`;
      body.innerHTML = html;
      return;
    }

    // Calculate total networth for each day
    const entries = nwHistory.map(h => {
      const nw = h.nw || {};
      const total = (nw.pending || 0) + (nw.wallet || 0) + (nw.bank || 0) + (nw.points || 0) +
        (nw.cayman || 0) + (nw.vault || 0) + (nw.piggybank || 0) + (nw.items || 0) +
        (nw.displaycase || 0) + (nw.bazaar || 0) + (nw.itemmarket || 0) + (nw.properties || 0) +
        (nw.stockmarket || 0) + (nw.auctionhouse || 0) + (nw.company || 0) +
        (nw.bookie || 0) + (nw.enlistedcars || 0) + (nw.loan || 0) + (nw.unpaidfees || 0);
      return { date: h.date, total, nw };
    });

    const totals = entries.map(e => e.total);
    const maxV = Math.max(...totals);
    const minV = Math.min(...totals);
    const latest = entries[entries.length - 1];
    const first = entries[0];
    const change = latest.total - first.total;
    const changePct = first.total > 0 ? ((change / first.total) * 100).toFixed(1) : 0;

    // Header stats
    html += `<div class="tsa-stock" style="border-left:3px solid ${change >= 0 ? C.green : C.red};padding:12px 14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;">Current Networth</div>
          <div style="font-size:20px;font-weight:700;color:${C.text};margin-top:2px;">${fmt(latest.total)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:12px;font-weight:700;color:${change >= 0 ? C.green : C.red};">${change >= 0 ? '▲' : '▼'} ${fmt(Math.abs(change))}</div>
          <div style="font-size:10px;color:${C.text3};">${Math.abs(changePct)}% over ${entries.length} days</div>
        </div>
      </div>
    </div>`;

    // SVG chart
    const chartW = 360;
    const chartH = 100;
    const range = maxV - minV || 1;
    const points = entries.map((e, i) => {
      const x = (i / (entries.length - 1)) * chartW;
      const y = chartH - ((e.total - minV) / range) * (chartH - 10) - 5;
      return `${x},${y}`;
    }).join(' ');

    html += `<div class="tsa-stock" style="padding:12px;">
      <svg width="100%" viewBox="0 0 ${chartW} ${chartH + 20}" style="display:block;">
        <defs>
          <linearGradient id="nw-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${C.green}" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="${C.green}" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <polygon points="0,${chartH + 5} ${points} ${chartW},${chartH + 5}" fill="url(#nw-grad)"/>
        <polyline points="${points}" fill="none" stroke="${C.green}" stroke-width="2" stroke-linejoin="round"/>
        <text x="0" y="${chartH + 16}" fill="${C.text3}" font-size="8">${entries[0].date}</text>
        <text x="${chartW}" y="${chartH + 16}" fill="${C.text3}" font-size="8" text-anchor="end">${entries[entries.length - 1].date}</text>
        <text x="0" y="8" fill="${C.text3}" font-size="8">${fmt(maxV)}</text>
        <text x="0" y="${chartH}" fill="${C.text3}" font-size="8">${fmt(minV)}</text>
      </svg>
    </div>`;

    // Breakdown of latest networth
    if (latest.nw) {
      const nw = latest.nw;
      const categories = [
        { label: 'Cash',       val: (nw.wallet || 0), color: C.green },
        { label: 'Bank',       val: (nw.bank || 0) + (nw.cayman || 0), color: C.link },
        { label: 'Stocks',     val: nw.stockmarket || 0, color: C.amber },
        { label: 'Items',      val: (nw.items || 0) + (nw.bazaar || 0) + (nw.displaycase || 0), color: C.text },
        { label: 'Properties', val: nw.properties || 0, color: '#a855f7' },
        { label: 'Company',    val: nw.company || 0, color: '#ec4899' },
        { label: 'Points',     val: nw.points || 0, color: '#06b6d4' },
        { label: 'Other',      val: (nw.vault || 0) + (nw.piggybank || 0) + (nw.auctionhouse || 0) + (nw.enlistedcars || 0) + (nw.bookie || 0), color: C.text3 },
      ].filter(c => c.val > 0).sort((a, b) => b.val - a.val);

      html += `<div class="tsa-section">📊 Breakdown</div>`;
      for (const cat of categories) {
        const pct = latest.total > 0 ? (cat.val / latest.total * 100).toFixed(1) : 0;
        html += `<div class="tsa-stock" style="padding:6px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:11px;font-weight:600;color:${cat.color};">${cat.label}</span>
            <div>
              <span style="font-size:11px;font-weight:600;color:${C.text};">${fmt(cat.val)}</span>
              <span style="font-size:9px;color:${C.text3};margin-left:4px;">${pct}%</span>
            </div>
          </div>
          <div style="height:3px;background:${C.bg};border-radius:2px;margin-top:3px;overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:${cat.color};border-radius:2px;"></div>
          </div>
        </div>`;
      }
    }

    // Daily changes (last 7 days)
    if (entries.length >= 2) {
      html += `<div class="tsa-section">📈 Daily Changes</div>`;
      const recent = entries.slice(-8);
      for (let i = 1; i < recent.length; i++) {
        const diff = recent[i].total - recent[i - 1].total;
        const pct = recent[i - 1].total > 0 ? ((diff / recent[i - 1].total) * 100).toFixed(2) : 0;
        html += `<div class="tsa-stock" style="padding:5px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:${C.text3};">${recent[i].date}</span>
            <span style="font-size:11px;font-weight:600;color:${diff >= 0 ? C.green : C.red};">${diff >= 0 ? '+' : ''}${fmt(diff)} (${pct}%)</span>
          </div>
        </div>`;
      }
    }

    body.innerHTML = html;
  }

  // ── Tab: Gym Advisor ──
  function renderGymAdvisor(body) {
    const bs = cachedBattleStats;
    if (!bs || (!bs.strength && !bs.defense)) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">🏋️</div>
        Battle stats not available. Make sure your API key has Limited access.
      </div>`;
      return;
    }

    const stats = [
      { key: 'strength',  label: 'Strength',  short: 'STR', val: bs.strength || 0,  color: C.red },
      { key: 'defense',   label: 'Defense',    short: 'DEF', val: bs.defense || 0,   color: C.link },
      { key: 'speed',     label: 'Speed',      short: 'SPD', val: bs.speed || 0,     color: C.green },
      { key: 'dexterity', label: 'Dexterity',  short: 'DEX', val: bs.dexterity || 0, color: C.amber },
    ];
    const total = stats.reduce((s, x) => s + x.val, 0);
    const avg = total / 4;
    const max = Math.max(...stats.map(s => s.val));
    const min = Math.min(...stats.map(s => s.val));
    const imbalanceRatio = min > 0 ? (max / min) : 999;

    let html = '';

    // Balance overview
    const balanceLevel = imbalanceRatio <= 1.5 ? 'Well Balanced' : imbalanceRatio <= 3 ? 'Slightly Unbalanced' : imbalanceRatio <= 5 ? 'Unbalanced' : 'Very Unbalanced';
    const balanceColor = imbalanceRatio <= 1.5 ? C.green : imbalanceRatio <= 3 ? C.amber : C.red;

    html += `<div class="tsa-stock" style="border-left:3px solid ${balanceColor};padding:12px 14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;">Total Battle Stats</div>
          <div style="font-size:20px;font-weight:700;color:${C.text};margin-top:2px;">${total.toLocaleString()}</div>
        </div>
        <span class="tsa-status" style="background:${balanceColor}18;color:${balanceColor};">${balanceLevel}</span>
      </div>
    </div>`;

    // Stat bars
    html += `<div class="tsa-section">📊 Stat Distribution</div>`;
    for (const s of stats) {
      const pct = max > 0 ? (s.val / max * 100).toFixed(0) : 0;
      const share = total > 0 ? (s.val / total * 100).toFixed(1) : 25;
      const deviation = avg > 0 ? (((s.val - avg) / avg) * 100).toFixed(0) : 0;

      html += `<div class="tsa-stock" style="padding:8px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <div>
            <span style="font-size:12px;font-weight:700;color:${s.color};">${s.short}</span>
            <span style="font-size:10px;color:${C.text3};margin-left:6px;">${s.label}</span>
          </div>
          <div>
            <span style="font-size:13px;font-weight:700;color:${C.text};">${s.val.toLocaleString()}</span>
            <span style="font-size:9px;color:${C.text3};margin-left:4px;">${share}%</span>
          </div>
        </div>
        <div style="height:6px;background:${C.bg};border-radius:3px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${s.color};border-radius:3px;transition:width 0.3s;"></div>
        </div>
        <div style="font-size:9px;color:${parseInt(deviation) >= 0 ? C.green : C.red};margin-top:2px;">${parseInt(deviation) >= 0 ? '+' : ''}${deviation}% from average</div>
      </div>`;
    }

    // Training recommendation
    const weakest = [...stats].sort((a, b) => a.val - b.val)[0];
    const strongest = [...stats].sort((a, b) => b.val - a.val)[0];

    html += `<div class="tsa-section">💡 Training Advice</div>`;
    html += `<div class="tsa-stock" style="padding:12px;">`;

    if (imbalanceRatio <= 1.5) {
      html += `<div style="font-size:12px;color:${C.green};font-weight:600;">✓ Your stats are well balanced!</div>
        <div style="font-size:11px;color:${C.text3};margin-top:4px;">Keep training evenly, or focus on the stat that benefits your play style most.</div>`;
    } else {
      html += `<div style="font-size:12px;color:${C.amber};font-weight:600;">Train ${weakest.label} to balance out</div>
        <div style="font-size:11px;color:${C.text3};margin-top:4px;">
          Your <strong style="color:${weakest.color};">${weakest.short}</strong> (${weakest.val.toLocaleString()}) is significantly lower than your
          <strong style="color:${strongest.color};">${strongest.short}</strong> (${strongest.val.toLocaleString()}).
          A ${(imbalanceRatio).toFixed(1)}x gap can hurt in fights — balanced stats perform better overall.
        </div>`;
    }

    // Stat roles explained
    html += `<div style="margin-top:10px;padding-top:8px;border-top:1px solid ${C.border};font-size:10px;color:${C.text3};line-height:1.6;">
      <strong style="color:${C.red};">STR</strong> → Damage dealt &nbsp;·&nbsp;
      <strong style="color:${C.link};">DEF</strong> → Damage taken &nbsp;·&nbsp;
      <strong style="color:${C.green};">SPD</strong> → Hit chance &nbsp;·&nbsp;
      <strong style="color:${C.amber};">DEX</strong> → Dodge chance
    </div>`;

    html += `</div>`;

    html += `<div style="text-align:center;margin-top:10px;">
      <a href="https://www.torn.com/gym.php" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Open Gym →</a>
    </div>`;

    body.innerHTML = html;
  }

  // ── Tab: Crimes ──
  function renderCrimes(body) {
    const bars = cachedBars || {};
    const nerve = bars.nerve ? bars.nerve.current || 0 : 0;
    const maxNerve = bars.nerve ? bars.nerve.maximum || 15 : 15;

    // Crime data: name, nerve cost, approximate cash reward, XP, notes
    const crimes = [
      { name: 'Search for Cash',     nerve: 1,  cash: 50,       xp: 1,   cat: 'Petty', notes: 'Quick nerve burn' },
      { name: 'Bootlegging',         nerve: 2,  cash: 300,      xp: 2,   cat: 'Petty', notes: 'Low risk' },
      { name: 'Graffiti',            nerve: 3,  cash: 200,      xp: 3,   cat: 'Petty', notes: 'Tags & spray cans' },
      { name: 'Shoplifting',         nerve: 3,  cash: 500,      xp: 3,   cat: 'Theft', notes: 'Can get items' },
      { name: 'Pickpocketing',       nerve: 3,  cash: 800,      xp: 4,   cat: 'Theft', notes: 'Medium risk' },
      { name: 'Larceny',             nerve: 4,  cash: 1500,     xp: 5,   cat: 'Theft', notes: 'Better item drops' },
      { name: 'Armed Robbery',       nerve: 5,  cash: 3000,     xp: 7,   cat: 'Theft', notes: 'Needs weapon equipped' },
      { name: 'Transport Drugs',     nerve: 5,  cash: 4000,     xp: 6,   cat: 'Drug', notes: 'Drug dealing' },
      { name: 'Arson',               nerve: 6,  cash: 5000,     xp: 8,   cat: 'Crime', notes: 'Fire-based' },
      { name: 'Kidnapping',          nerve: 7,  cash: 7500,     xp: 10,  cat: 'Crime', notes: 'Higher risk/reward' },
      { name: 'Bomb Threat',         nerve: 8,  cash: 8000,     xp: 12,  cat: 'Crime', notes: 'Needs supplies' },
      { name: 'Planned Robbery',     nerve: 9,  cash: 10000,    xp: 14,  cat: 'Crime', notes: 'Team optional' },
      { name: 'Gold Heist',          nerve: 10, cash: 15000,    xp: 16,  cat: 'Crime', notes: 'Big payout' },
      { name: 'Arms Trafficking',    nerve: 12, cash: 25000,    xp: 20,  cat: 'Major', notes: 'High level' },
      { name: 'Cyber Crime',         nerve: 14, cash: 50000,    xp: 25,  cat: 'Major', notes: 'Tech-based' },
      { name: 'Murder',              nerve: 15, cash: 75000,    xp: 30,  cat: 'Major', notes: 'Maximum nerve' },
    ];

    const affordable = crimes.filter(c => c.nerve <= nerve);
    const best = [...affordable].sort((a, b) => (b.cash / b.nerve) - (a.cash / a.nerve));

    let html = '';

    // Nerve display
    html += `<div class="tsa-stock" style="border-left:3px solid ${C.red};padding:10px 14px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <span style="font-size:12px;font-weight:700;color:${C.text};">Current Nerve</span>
          <span style="font-size:10px;color:${C.text3};margin-left:6px;">(refreshes when you open Tornkit)</span>
        </div>
        <span style="font-size:18px;font-weight:700;color:${C.red};">${nerve}/${maxNerve}</span>
      </div>
      <div style="height:4px;background:${C.bg};border-radius:2px;margin-top:6px;overflow:hidden;">
        <div style="height:100%;width:${(nerve/maxNerve*100).toFixed(0)}%;background:${C.red};border-radius:2px;"></div>
      </div>
    </div>`;

    // Best value recommendation
    if (best.length > 0) {
      const top = best[0];
      html += `<div class="tsa-section">🎯 Best Value Right Now</div>`;
      html += `<div class="tsa-stock featured">
        <div class="tsa-stock-head">
          <div class="tsa-stock-name">${top.name}</div>
          <span class="tsa-status" style="background:${C.green}18;color:${C.green};">Best $/nerve</span>
        </div>
        <div class="tsa-meta">
          <div class="tsa-meta-item"><span class="k">Nerve cost</span><span class="v">${top.nerve}</span></div>
          <div class="tsa-meta-item"><span class="k">Est. reward</span><span class="v green">${fmt(top.cash)}</span></div>
          <div class="tsa-meta-item"><span class="k">$/nerve</span><span class="v amber">${fmt(top.cash / top.nerve)}</span></div>
          <div class="tsa-meta-item"><span class="k">Times with ${nerve} nerve</span><span class="v">${Math.floor(nerve / top.nerve)}x = ~${fmt(Math.floor(nerve / top.nerve) * top.cash)}</span></div>
        </div>
        <div style="margin-top:6px;">
          <a href="https://www.torn.com/crimes.php" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Go to Crimes →</a>
        </div>
      </div>`;
    }

    // All crimes you can afford
    html += `<div class="tsa-section">📋 Available Crimes (${affordable.length})</div>`;
    if (affordable.length === 0) {
      html += `<div class="tsa-stock" style="text-align:center;padding:16px;color:${C.text3};">No nerve available. Wait for it to regenerate.</div>`;
    }
    for (const c of affordable.sort((a, b) => b.nerve - a.nerve)) {
      const perNerve = c.cash / c.nerve;
      const isBest = best.length > 0 && c.name === best[0].name;
      html += `<div class="tsa-stock${isBest ? ' featured' : ''}" style="padding:8px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span style="font-size:12px;font-weight:600;color:${C.text};">${c.name}</span>
            <span style="font-size:9px;color:${C.text3};margin-left:6px;">${c.cat}</span>
          </div>
          <div style="text-align:right;">
            <span style="font-size:11px;font-weight:600;color:${C.green};">${fmt(c.cash)}</span>
            <span style="font-size:9px;color:${C.text3};margin-left:4px;">${c.nerve}N</span>
          </div>
        </div>
      </div>`;
    }

    // Crimes you can't afford yet
    const locked = crimes.filter(c => c.nerve > nerve);
    if (locked.length > 0) {
      html += `<div class="tsa-section">🔒 Need More Nerve (${locked.length})</div>`;
      for (const c of locked.sort((a, b) => a.nerve - b.nerve)) {
        html += `<div class="tsa-stock" style="padding:6px 12px;opacity:0.5;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:11px;color:${C.text3};">🔒 ${c.name}</span>
            <span style="font-size:10px;color:${C.text3};">${fmt(c.cash)} · ${c.nerve}N</span>
          </div>
        </div>`;
      }
    }

    html += `<div style="font-size:10px;color:${C.text3};margin-top:10px;line-height:1.5;text-align:center;">
      Rewards are estimates and vary. Torn's crime system (Crimes 2.0) has dynamic payouts.
    </div>`;

    body.innerHTML = html;
  }

  // ── Tab: Education ──
  function renderEducation(body) {
    const edu = cachedEducation;
    if (!edu) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">📚</div>No education data. Check your API key has Limited access.</div>`;
      return;
    }

    // Build course name lookup from torn education catalog
    // torn?selections=education returns { education: { "1": { name, description, duration, ... }, ... } }
    const catalog = (cachedTornEducation && cachedTornEducation.education) ? cachedTornEducation.education : {};
    function courseName(id) {
      const c = catalog[String(id)];
      return c ? c.name : `Course #${id}`;
    }
    function courseInfo(id) {
      return catalog[String(id)] || null;
    }

    let html = '';

    // Current education — v1 returns education_current as a numeric ID (or 0 if not studying)
    const currentId = edu.education_current;
    if (currentId && currentId > 0) {
      const info = courseInfo(currentId);
      const name = info ? info.name : `Course #${currentId}`;
      const duration = info ? info.duration : 0; // seconds
      const timeLeft = edu.education_timeleft || 0; // seconds

      // Calculate progress
      let progress = 0;
      if (duration > 0 && timeLeft >= 0) {
        progress = Math.max(0, Math.min(1, 1 - (timeLeft / duration)));
      }

      const daysLeft = Math.ceil(timeLeft / 86400);
      const totalDays = duration > 0 ? Math.ceil(duration / 86400) : 0;

      html += `<div class="tsa-section">📖 Currently Studying</div>`;
      html += `<div class="tsa-stock featured">
        <div class="tsa-stock-name">${name}</div>
        ${info && info.description ? `<div class="tsa-benefit-text" style="font-size:10px;color:${C.text3};margin-top:3px;">${info.description}</div>` : ''}
        <div class="tsa-meta" style="margin-top:8px;">
          <div class="tsa-meta-item"><span class="k">Duration</span><span class="v">${totalDays > 0 ? totalDays + ' days' : '—'}</span></div>
          <div class="tsa-meta-item"><span class="k">Time left</span><span class="v amber">${daysLeft} day${daysLeft !== 1 ? 's' : ''}</span></div>
        </div>
        <div class="tsa-prog-wrap" style="margin-top:8px;">
          <div class="tsa-prog"><div class="tsa-prog-fill" style="width:${(progress * 100).toFixed(0)}%"></div></div>
          <span class="tsa-prog-pct">${(progress * 100).toFixed(0)}%</span>
        </div>
      </div>`;
    } else if (edu.education_timeleft && edu.education_timeleft > 0) {
      // Has timeleft but no current ID — still studying something
      const daysLeft = Math.ceil(edu.education_timeleft / 86400);
      html += `<div class="tsa-section">📖 Currently Studying</div>`;
      html += `<div class="tsa-stock featured">
        <div class="tsa-stock-name">Course in Progress</div>
        <div class="tsa-meta">
          <div class="tsa-meta-item"><span class="k">Time left</span><span class="v amber">${daysLeft} day${daysLeft !== 1 ? 's' : ''}</span></div>
        </div>
      </div>`;
    }

    // Completed courses
    const completed = edu.education_completed || [];
    if (completed.length > 0) {
      html += `<div class="tsa-section">✅ Completed (${completed.length})</div>`;
      for (const id of completed.slice().reverse().slice(0, 20)) {
        const info = courseInfo(id);
        html += `<div class="tsa-stock" style="padding:6px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:11px;font-weight:600;color:${C.text};">${courseName(id)}</span>
            ${info && info.duration ? `<span style="font-size:10px;color:${C.text3};">${Math.ceil(info.duration / 86400)}d</span>` : ''}
          </div>
        </div>`;
      }
      if (completed.length > 20) {
        html += `<div style="font-size:10px;color:${C.text3};margin-top:4px;padding-left:12px;">+ ${completed.length - 20} more</div>`;
      }
    }

    if ((!currentId || currentId === 0) && completed.length === 0 && (!edu.education_timeleft || edu.education_timeleft === 0)) {
      html += `<div class="tsa-empty"><div class="icon">📚</div>
        No education in progress.<br>
        <a href="https://www.torn.com/page.php?sid=education" target="_blank" style="color:${C.link};text-decoration:none;">Start a course →</a>
      </div>`;
    }

    html += `<div style="text-align:center;margin-top:12px;">
      <a href="https://www.torn.com/page.php?sid=education" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Open Education →</a>
    </div>`;

    body.innerHTML = html;
  }

  // ── Tab: Recommend ──
  function renderRecommend(body) {
    const a = cachedAnalysis;
    const bestROI = [...a.unowned].sort((x, y) => y.roi - x.roi).slice(0, 3);

    let html = `
      ${lastUpdated ? `<div style="text-align:right;font-size:10px;color:#445;margin-bottom:8px;">Updated ${timeAgo(lastUpdated)}</div>` : ''}
      <div class="tsa-stats">
        <div class="tsa-stat"><div class="label">Cash on hand</div><div class="num purple">${fmt(a.balance.wallet)}</div></div>
        <div class="tsa-stat"><div class="label">Total liquid</div><div class="num blue">${fmt(a.balance.total)}</div></div>
        <div class="tsa-stat"><div class="label">Benefits owned</div><div class="num green">${a.ownedBlocks.length} / ${a.opportunities.length}</div></div>
        <div class="tsa-stat"><div class="label">Est. monthly</div><div class="num amber">${fmt(a.monthlyIncome)}</div></div>
      </div>
    `;

    // Top pick
    if (a.unowned.length > 0) {
      html += `<div class="tsa-section">🎯 Top pick</div>`;
      html += stockCard(a.unowned[0], { featured: true, showCTA: true });
    }

    // Best ROI
    if (bestROI.length > 0) {
      html += `<div class="tsa-section">📈 Best ROI</div>`;
      for (const s of bestROI) html += stockCard(s, { showCTA: false });
    }

    // Next cheapest
    const cheap = a.unowned.slice(0, 5);
    if (cheap.length > 1) {
      html += `<div class="tsa-section">💰 Cheapest to reach</div>`;
      for (const s of cheap.slice(1)) html += stockCard(s, { showCTA: false });
    }

    body.innerHTML = html;
  }

  // ── Tab: Portfolio ──
  function renderPortfolio(body) {
    const a = cachedAnalysis;
    let html = `
      <div class="tsa-stats">
        <div class="tsa-stat"><div class="label">Portfolio value</div><div class="num purple">${fmt(a.portfolioValue)}</div></div>
        <div class="tsa-stat"><div class="label">Total P/L</div><div class="num ${a.totalPL >= 0 ? 'green' : 'red'}">${a.totalPL >= 0 ? '+' : ''}${fmt(a.totalPL)}</div></div>
        <div class="tsa-stat"><div class="label">Wallet</div><div class="num blue">${fmt(a.balance.wallet)}</div></div>
        <div class="tsa-stat"><div class="label">Banks</div><div class="num amber">${fmt(a.balance.bank + a.balance.cayman)}</div></div>
      </div>
    `;

    if (a.ownedBlocks.length > 0) {
      html += `<div class="tsa-section">✅ Active benefits (${a.ownedBlocks.length})</div>`;
      for (const s of a.ownedBlocks) html += stockCard(s);
    }

    const partial = a.unowned.filter(o => o.have > 0);
    if (partial.length > 0) {
      html += `<div class="tsa-section">🔄 In progress (${partial.length})</div>`;
      for (const s of partial) html += stockCard(s, { showCTA: true });
    }

    if (a.ownedBlocks.length === 0 && partial.length === 0) {
      html += `<div class="tsa-empty"><div class="icon">📭</div>
        No stocks held yet.<br>Check the <strong>Picks</strong> tab for recommendations!</div>`;
    }

    body.innerHTML = html;
  }

  // ── Tab: All Stocks ──
  function renderAll(body) {
    const a = cachedAnalysis;
    const sortBy = GM_getValue('tsa_sort', 'cost');

    let sorted = [...a.opportunities];
    switch (sortBy) {
      case 'cost':  sorted.sort((a, b) => a.costToReach - b.costToReach); break;
      case 'roi':   sorted.sort((a, b) => b.roi - a.roi); break;
      case 'price': sorted.sort((a, b) => a.price - b.price); break;
      case 'name':  sorted.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'tier':  sorted.sort((a, b) => { const o = 'SABCD'; return o.indexOf(a.tier) - o.indexOf(b.tier); }); break;
    }

    let html = `<div class="tsa-pills" id="tsa-sort-pills">
      ${['cost', 'roi', 'price', 'tier', 'name'].map(s =>
        `<button class="tsa-pill${sortBy === s ? ' active' : ''}" data-sort="${s}">${
          { cost: '💰 Cost', roi: '📈 ROI', price: '💲 Price', tier: '🏅 Tier', name: 'A-Z' }[s]
        }</button>`
      ).join('')}
    </div>`;

    for (const s of sorted) html += stockCard(s);
    body.innerHTML = html;

    // Sort pill clicks
    $$('#tsa-sort-pills .tsa-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        GM_setValue('tsa_sort', pill.dataset.sort);
        renderAll(body);
      });
    });
  }

  // ── Tab: Stock Alerts ──
  function renderAlerts(body) {
    const alerts = getStockAlerts();
    const a = cachedAnalysis;

    let html = '';

    // Active alerts
    html += `<div class="tsa-section">🔔 Active Alerts (${alerts.filter(x => !x.fired).length})</div>`;

    if (alerts.length === 0) {
      html += `<div class="tsa-stock" style="text-align:center;padding:20px;color:${C.text3};font-size:12px;">
        No alerts set. Add one below to get notified when a stock hits your target price.
      </div>`;
    }

    for (let i = 0; i < alerts.length; i++) {
      const al = alerts[i];
      const stock = a ? a.opportunities.find(s => s.acronym === al.acronym) : null;
      const currentPrice = stock ? stock.price : null;
      html += `<div class="tsa-stock" style="${al.fired ? 'opacity:0.5;' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span style="font-size:13px;font-weight:700;color:${C.text};">${al.acronym}</span>
            <span style="font-size:10px;color:${C.text3};margin-left:4px;">— ${al.direction} ${fmt(al.target)}</span>
          </div>
          <div style="display:flex;gap:4px;align-items:center;">
            <span class="tsa-status ${al.fired ? 'owned' : 'partial'}">${al.fired ? 'Fired' : 'Active'}</span>
            <button class="tsa-pill" data-del-alert="${i}" style="font-size:9px;padding:2px 6px;color:${C.red};">✕</button>
          </div>
        </div>
        ${currentPrice ? `<div style="font-size:10px;color:${C.text3};margin-top:3px;">Current: ${fmt(currentPrice)}</div>` : ''}
      </div>`;
    }

    // Add alert form
    html += `<div class="tsa-section">➕ New Alert</div>`;
    html += `<div class="tsa-stock">
      <div style="display:grid;gap:6px;">
        <select class="tsa-input" id="tsa-alert-stock" style="padding:8px 10px;font-size:12px;appearance:auto;">
          <option value="">Select stock...</option>
          ${a ? a.opportunities.map(s => `<option value="${s.acronym}" data-price="${s.price}">${s.acronym} — ${s.name} (${fmt(s.price)})</option>`).join('') : ''}
        </select>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <select class="tsa-input" id="tsa-alert-dir" style="padding:8px 10px;font-size:12px;appearance:auto;">
            <option value="below">Drops below</option>
            <option value="above">Rises above</option>
          </select>
          <input type="number" class="tsa-input" id="tsa-alert-price" placeholder="Target price" style="padding:8px 10px;font-size:12px;" />
        </div>
        <button class="tsa-btn" id="tsa-alert-add" style="justify-self:start;">+ Add Alert</button>
      </div>
    </div>`;

    body.innerHTML = html;

    // Events
    $('#tsa-alert-add')?.addEventListener('click', () => {
      const acronym = ($('#tsa-alert-stock') || {}).value;
      const direction = ($('#tsa-alert-dir') || {}).value;
      const target = parseFloat(($('#tsa-alert-price') || {}).value);
      if (!acronym || !target || isNaN(target)) return;
      const alerts = getStockAlerts();
      alerts.push({ acronym, direction, target, fired: false, created: Date.now() });
      saveStockAlerts(alerts);
      renderAlerts(body);
    });

    $$('[data-del-alert]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.delAlert);
        const alerts = getStockAlerts();
        alerts.splice(idx, 1);
        saveStockAlerts(alerts);
        renderAlerts(body);
      });
    });
  }

  // ── Tab: Jobs ──
  function renderJobs(body, jobView) {
    const apps = getApplications();
    const cache = getHiringCache();
    const hiringCompanies = cache.companies || [];
    const scanAge = cache.scannedAt ? timeAgo(cache.scannedAt) : 'never';
    jobView = jobView || 'hiring';

    let html = '';

    // ── Active applications ──
    if (apps.length > 0) {
      html += `<div class="tsa-section">📋 Applications (${apps.length})</div>`;
      for (let i = 0; i < apps.length; i++) {
        const a = apps[i];
        const statusColors = { Applied: C.amber, Messaged: C.link, Hired: C.green, Rejected: C.red, Waiting: C.text3 };
        const sc = statusColors[a.status] || C.text2;
        html += `
          <div class="tsa-stock">
            <div class="tsa-stock-head">
              <div>
                <div class="tsa-stock-name">${a.company}</div>
                <div style="font-size:10px;color:${C.text3};margin-top:2px;">${a.type || ''} ${a.date ? '· ' + a.date : ''}</div>
              </div>
              <span class="tsa-status" style="background:${sc}18;color:${sc};">${a.status}</span>
            </div>
            ${a.notes ? `<div style="font-size:11px;color:${C.text2};margin:6px 0 2px;">${a.notes}</div>` : ''}
            <div style="display:flex;gap:3px;margin-top:6px;flex-wrap:wrap;">
              ${['Messaged','Applied','Waiting','Hired','Rejected'].map(s =>
                `<button class="tsa-pill${a.status === s ? ' active' : ''}" data-app-idx="${i}" data-new-status="${s}" style="font-size:9px;padding:3px 7px;">${s}</button>`
              ).join('')}
              <button class="tsa-pill" data-app-del="${i}" style="font-size:9px;padding:3px 7px;color:${C.red};margin-left:auto;">✕</button>
            </div>
          </div>
        `;
      }
    }

    if (jobView === 'find') {
      // ── Find Jobs — browse company types with direct links ──
      html += `<div class="tsa-stock" style="border-left:3px solid ${C.link};padding:10px 14px;margin-bottom:10px;">
        <div style="font-size:12px;color:${C.text};line-height:1.5;">
          <strong>How to find a job:</strong> Click a company type below to open its listing on Torn.
          Look for companies with open slots, then message the director before applying.
          You can only have <strong style="color:${C.amber};">one active application</strong> at a time.
        </div>
      </div>`;

      // Show recommended companies first (ones with good specials), then the rest
      const recommended = COMPANY_TYPES.filter(c => c.special !== 'None known');
      const others = COMPANY_TYPES.filter(c => c.special === 'None known');

      html += `<div class="tsa-section">⭐ Recommended (Job Specials)</div>`;
      for (const c of recommended) {
        const pc = PAY_COLORS[c.pay] || C.text3;
        html += `
          <a href="https://www.torn.com/joblist.php#/p=corpinfo&type=${c.id}" target="_blank" style="text-decoration:none;display:block;">
            <div class="tsa-stock" style="cursor:pointer;">
              <div class="tsa-stock-head">
                <div>
                  <div class="tsa-stock-name">${c.name}</div>
                  <div style="font-size:10px;color:${C.green};margin-top:2px;">★ ${c.special}</div>
                </div>
                <div style="display:flex;gap:4px;align-items:center;">
                  <span class="tsa-status" style="background:${pc}18;color:${pc};">${c.pay}</span>
                  <span style="font-size:11px;color:${C.link};">→</span>
                </div>
              </div>
              <div style="font-size:10px;color:${C.text3};margin-top:2px;">Stats: ${c.statFocus}</div>
            </div>
          </a>
        `;
      }

      html += `<div class="tsa-section">🏢 Other Companies</div>`;
      for (const c of others) {
        html += `
          <a href="https://www.torn.com/joblist.php#/p=corpinfo&type=${c.id}" target="_blank" style="text-decoration:none;display:block;">
            <div class="tsa-stock" style="cursor:pointer;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:12px;color:${C.text2};">${c.name}</span>
                <div style="display:flex;gap:4px;align-items:center;">
                  <span style="font-size:10px;color:${C.text3};">${c.statFocus}</span>
                  <span style="font-size:11px;color:${C.link};">→</span>
                </div>
              </div>
            </div>
          </a>
        `;
      }

    } else if (jobView === 'tracked') {
      // ── Tracked applications ──
      if (apps.length === 0) {
        html += `
          <div class="tsa-stock" style="text-align:center;padding:24px 16px;">
            <div style="font-size:20px;margin-bottom:8px;">📋</div>
            <div style="font-size:13px;color:${C.text};font-weight:600;margin-bottom:6px;">No tracked applications</div>
            <div style="font-size:11px;color:${C.text3};line-height:1.5;">
              When you find a company you want to apply to, add it here to track your progress.
            </div>
          </div>
        `;
      }

      // Add application form
      html += `<div class="tsa-section">➕ Track Application</div>`;
      html += `
        <div class="tsa-stock">
          <div style="display:grid;gap:6px;">
            <input type="text" class="tsa-input" id="tsa-job-company" placeholder="Company name..." style="padding:8px 10px;font-size:12px;" />
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <select class="tsa-input" id="tsa-job-type" style="padding:8px 10px;font-size:12px;appearance:auto;">
                <option value="">Type (optional)</option>
                ${COMPANY_TYPES.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
              </select>
              <select class="tsa-input" id="tsa-job-status" style="padding:8px 10px;font-size:12px;appearance:auto;">
                <option value="Messaged">Messaged Director</option>
                <option value="Applied">Applied</option>
                <option value="Waiting">Waiting</option>
              </select>
            </div>
            <input type="text" class="tsa-input" id="tsa-job-notes" placeholder="Notes (optional)" style="padding:8px 10px;font-size:12px;" />
            <button class="tsa-btn" id="tsa-job-add" style="justify-self:start;">+ Add</button>
          </div>
        </div>
      `;

    } else if (jobView === 'city') {
      // ── City Jobs view ──
      const ws = cachedWorkStats;

      if (ws) {
        html += `
          <div class="tsa-stock" style="margin-bottom:12px;">
            <div style="font-size:11px;font-weight:700;color:${C.text};margin-bottom:6px;">Your Work Stats</div>
            <div style="display:flex;gap:12px;">
              <div style="flex:1;text-align:center;padding:6px;background:${C.bg};border-radius:4px;">
                <div style="font-size:9px;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;">MAN</div>
                <div style="font-size:15px;font-weight:700;color:${C.amber};">${ws.man.toLocaleString()}</div>
              </div>
              <div style="flex:1;text-align:center;padding:6px;background:${C.bg};border-radius:4px;">
                <div style="font-size:9px;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;">INT</div>
                <div style="font-size:15px;font-weight:700;color:${C.link};">${ws.int.toLocaleString()}</div>
              </div>
              <div style="flex:1;text-align:center;padding:6px;background:${C.bg};border-radius:4px;">
                <div style="font-size:9px;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;">END</div>
                <div style="font-size:15px;font-weight:700;color:${C.green};">${ws.end.toLocaleString()}</div>
              </div>
            </div>
          </div>
        `;
      } else {
        html += `<div class="tsa-stock" style="text-align:center;padding:12px;font-size:11px;color:${C.text3};">
          Open the Picks tab first to load your work stats, or check your API key.
        </div>`;
      }

      for (const job of CITY_JOBS) {
        // Find highest qualifying position
        let highestQualified = -1;
        if (ws) {
          for (let i = job.positions.length - 1; i >= 0; i--) {
            const p = job.positions[i];
            if (ws.man >= p.man && ws.int >= p.int && ws.end >= p.end) {
              highestQualified = i;
              break;
            }
          }
        }

        html += `<div class="tsa-stock">
          <div class="tsa-stock-head">
            <div class="tsa-stock-name">${job.name}</div>
            ${ws ? (highestQualified >= 0
              ? `<span class="tsa-status owned">Up to ${job.positions[highestQualified].rank}</span>`
              : `<span class="tsa-status none">Not qualified</span>`)
            : ''}
          </div>
          <div style="margin-top:4px;">`;

        for (let i = 0; i < job.positions.length; i++) {
          const p = job.positions[i];
          const meetsMan = !ws || ws.man >= p.man;
          const meetsInt = !ws || ws.int >= p.int;
          const meetsEnd = !ws || ws.end >= p.end;
          const meetsAll = meetsMan && meetsInt && meetsEnd;
          const isCurrent = ws && i === highestQualified;

          html += `
            <div style="display:flex;align-items:center;gap:6px;padding:4px 0;${i > 0 ? 'border-top:1px solid ' + C.bg + ';' : ''}${isCurrent ? 'background:' + C.green + '10;margin:0 -8px;padding:4px 8px;border-radius:4px;' : ''}">
              <span style="font-size:12px;width:14px;text-align:center;">${ws ? (meetsAll ? '✅' : '🔒') : '—'}</span>
              <span style="flex:1;font-size:11px;font-weight:${isCurrent ? '700' : '500'};color:${meetsAll ? C.text : C.text3};">${p.rank}</span>
              <span style="font-size:10px;font-weight:600;min-width:50px;text-align:right;color:${meetsMan ? C.green : C.red};">${p.man.toLocaleString()}</span>
              <span style="font-size:10px;font-weight:600;min-width:50px;text-align:right;color:${meetsInt ? C.green : C.red};">${p.int.toLocaleString()}</span>
              <span style="font-size:10px;font-weight:600;min-width:50px;text-align:right;color:${meetsEnd ? C.green : C.red};">${p.end.toLocaleString()}</span>
            </div>
          `;
        }

        // Column headers for the stat numbers
        html += `</div>
          <div style="display:flex;gap:6px;margin-top:4px;padding-top:4px;border-top:1px solid ${C.border};">
            <span style="flex:1;"></span>
            <span style="font-size:9px;color:${C.text3};min-width:50px;text-align:right;text-transform:uppercase;letter-spacing:0.5px;">MAN</span>
            <span style="font-size:9px;color:${C.text3};min-width:50px;text-align:right;text-transform:uppercase;letter-spacing:0.5px;">INT</span>
            <span style="font-size:9px;color:${C.text3};min-width:50px;text-align:right;text-transform:uppercase;letter-spacing:0.5px;">END</span>
          </div>
          <div style="margin-top:6px;">
            <a href="https://www.torn.com/jobs.php" target="_blank"
               class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Apply at City Hall →</a>
          </div>
        </div>`;
      }

    }

    body.innerHTML = html;

    // ── Events ──

    // Add application button
    const addBtn = $('#tsa-job-add');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const company = ($('#tsa-job-company') || {}).value?.trim();
        if (!company) return;
        const type = ($('#tsa-job-type') || {}).value || '';
        const status = ($('#tsa-job-status') || {}).value || 'Messaged';
        const notes = ($('#tsa-job-notes') || {}).value?.trim() || '';
        const now = new Date();
        const apps = getApplications();
        apps.unshift({
          company, type, status,
          date: now.toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' }),
          notes, ts: now.getTime()
        });
        saveApplications(apps);
        renderJobs(body, jobView);
      });
    }

    // Status change buttons
    $$('[data-app-idx][data-new-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.appIdx);
        const apps = getApplications();
        if (apps[idx]) { apps[idx].status = btn.dataset.newStatus; saveApplications(apps); renderJobs(body, jobView); }
      });
    });

    // Delete buttons
    $$('[data-app-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.appDel);
        const apps = getApplications();
        apps.splice(idx, 1);
        saveApplications(apps);
        renderJobs(body, jobView);
      });
    });

    // (view toggle now handled by sub-tabs)
  }

  // ── Job Scanner — intercepts Torn's own AJAX + direct API checks ──

  // Intercept XHR responses to capture company data from Torn's internal calls
  function setupXHRInterceptor() {
    const origOpen = XMLHttpRequest.prototype.open;
    const origSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method, url, ...args) {
      this._tsaUrl = url;
      return origOpen.apply(this, [method, url, ...args]);
    };

    XMLHttpRequest.prototype.send = function(...args) {
      this.addEventListener('load', function() {
        try {
          const url = this._tsaUrl || '';
          // Capture responses from job listing / company pages
          if (url.includes('joblist') || url.includes('corpinfo') || url.includes('company') || url.includes('job')) {
            parseAjaxResponse(this.responseText, url);
          }
        } catch(e) {}
      });
      return origSend.apply(this, args);
    };

    // Also intercept fetch
    const origFetch = window.fetch;
    window.fetch = function(input, init) {
      const url = typeof input === 'string' ? input : input.url;
      return origFetch.apply(this, arguments).then(response => {
        const cloned = response.clone();
        if (url && (url.includes('joblist') || url.includes('corpinfo') || url.includes('company'))) {
          cloned.text().then(text => {
            try { parseAjaxResponse(text, url); } catch(e) {}
          });
        }
        return response;
      });
    };
  }

  // ── Level Progress via HoF Estimation ──
  // Torn hides exact XP. We estimate progress by comparing the user's
  // Hall of Fame rank to the rank boundaries of their current level.
  async function estimateLevelProgress() {
    const key = GM_getValue('tsa_apikey', '');
    if (!key || !cachedProfile || !cachedProfile.level) return;

    // Check cache — only re-estimate every 6 hours
    try {
      const cached = JSON.parse(GM_getValue('tsa_level_progress', '{}'));
      if (cached.level === cachedProfile.level && cached.ts && (Date.now() - cached.ts < 6 * 3600000)) {
        cachedLevelProgress = { percentage: cached.pct };
        return;
      }
    } catch(e) {}

    try {
      // Step 1: Get user's HoF rank for the "level" category
      const hofData = await new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: 'GET',
          url: `https://api.torn.com/v2/user/hof?cat=level&key=${key}`,
          onload(r) {
            try { resolve(JSON.parse(r.responseText)); } catch(e) { reject(e); }
          },
          onerror: reject,
        });
      });

      const userRank = hofData && hofData.level ? hofData.level.rank : null;
      const userLevel = hofData && hofData.level ? hofData.level.value : cachedProfile.level;
      if (!userRank) return;

      // Step 2: Fetch a range of HoF entries around the user's rank to find level boundaries
      // We look 500 positions above and below to find where the level changes
      const searchStart = Math.max(1, userRank - 250);
      const hofList = await new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: 'GET',
          url: `https://api.torn.com/v2/torn/hof?cat=level&start=${searchStart}&limit=500&key=${key}`,
          onload(r) {
            try { resolve(JSON.parse(r.responseText)); } catch(e) { reject(e); }
          },
          onerror: reject,
        });
      });

      const entries = hofList && hofList.hof ? (Array.isArray(hofList.hof) ? hofList.hof : Object.values(hofList.hof)) : [];
      if (entries.length === 0) return;

      // Find boundaries: the first rank at this level (top) and the last rank at this level (bottom)
      let topOfLevel = userRank;   // highest rank (lowest number) at this level
      let bottomOfLevel = userRank; // lowest rank (highest number) at this level

      for (const e of entries) {
        const entryLevel = e.value || e.level;
        const entryRank = e.rank || e.position;
        if (entryLevel === userLevel) {
          if (entryRank < topOfLevel) topOfLevel = entryRank;
          if (entryRank > bottomOfLevel) bottomOfLevel = entryRank;
        }
      }

      // Calculate progress: user's position within their level band
      // Top of level = 100% (about to level up), bottom = 0% (just leveled)
      const levelRange = bottomOfLevel - topOfLevel;
      let pct = 0;
      if (levelRange > 0) {
        // Higher rank (lower number) = more XP = closer to leveling up
        pct = ((bottomOfLevel - userRank) / levelRange) * 100;
        pct = Math.max(0, Math.min(100, pct));
      }

      cachedLevelProgress = { percentage: parseFloat(pct.toFixed(1)) };

      // Cache result
      GM_setValue('tsa_level_progress', JSON.stringify({
        level: userLevel,
        pct: cachedLevelProgress.percentage,
        rank: userRank,
        ts: Date.now(),
      }));
    } catch(e) {
      // Silent fail — level progress is nice-to-have
    }
  }

  function parseAjaxResponse(text, url) {
    if (!text || text.length < 50) return;
    const found = [];

    // Try JSON first (Torn sometimes returns JSON for AJAX)
    try {
      const json = JSON.parse(text);
      if (json && typeof json === 'object') {
        // Look for company data in various JSON structures
        const companies = json.companies || json.list || json.data || [];
        const arr = Array.isArray(companies) ? companies : Object.values(companies);
        for (const c of arr) {
          if (c && c.name && (c.employees_hired !== undefined || c.employees !== undefined)) {
            const hired = c.employees_hired || c.employees_current || 0;
            const max = c.employees_capacity || c.employees_max || c.max_employees || 0;
            if (max > 0 && hired < max) {
              found.push({
                id: String(c.ID || c.id || c.company_id || ''),
                name: c.name,
                type: c.company_type || c.type || '',
                stars: c.rating || c.stars || '',
                employees: `${hired}/${max}`,
                slots: max - hired,
              });
            }
          }
        }
      }
    } catch(e) {
      // Not JSON — parse as HTML
    }

    // Parse HTML for company listings
    const idPattern = /(?:ID|id|company_id)=(\d+)/g;
    const namePattern = /class="[^"]*company[^"]*name[^"]*"[^>]*>([^<]+)/gi;

    // Look for employee count patterns: "7/10" near company IDs
    const compBlocks = text.split(/(?=ID=\d+)/);
    for (const block of compBlocks) {
      const idMatch = block.match(/ID=(\d+)/);
      if (!idMatch) continue;

      const id = idMatch[1];
      // Extract name — look for text in links or strong tags after the ID
      const nameMatch = block.match(/>([^<]{3,50})</);
      if (!nameMatch) continue;
      const name = nameMatch[1].trim();

      // Look for employee counts
      const empMatch = block.match(/(\d+)\s*\/\s*(\d+)/);
      if (empMatch) {
        const hired = parseInt(empMatch[1]);
        const max = parseInt(empMatch[2]);
        if (max > 0 && hired < max && max <= 30) { // Company max employees is usually 10-30
          found.push({ id, name, type: '', stars: '', employees: `${hired}/${max}`, slots: max - hired });
        }
      }

      // Also catch "hiring" in name or surrounding text
      if (/hiring|recruit/i.test(block.substring(0, 500)) && !found.some(f => f.id === id)) {
        found.push({ id, name: name.replace(/\s*[\[(]?hiring[\])]?\s*/i, '').trim(), type: '', stars: '', employees: '', slots: null });
      }
    }

    if (found.length > 0) {
      mergeHiringCache(found);
    }
  }

  function mergeHiringCache(newCompanies) {
    const cache = getHiringCache();
    const existing = cache.companies || [];
    const existingIds = new Set(existing.map(c => c.id));

    let added = 0;
    for (const c of newCompanies) {
      if (!c.id) continue;
      if (!existingIds.has(c.id)) {
        existing.push(c);
        existingIds.add(c.id);
        added++;
      } else {
        const idx = existing.findIndex(e => e.id === c.id);
        if (idx >= 0) existing[idx] = { ...existing[idx], ...c };
      }
    }

    if (added > 0 || newCompanies.length > 0) {
      saveHiringCache({ companies: existing, scannedAt: Date.now() });
    }
  }

  // Active scan: use the Torn API to check specific company types
  async function scanForHiringCompanies() {
    const key = GM_getValue('tsa_apikey', '');
    if (!key) return [];

    const found = [];

    // Method 1: Try fetching the joblist page content (HTML)
    // Torn's job listing pages may contain embedded company data
    for (const compType of COMPANY_TYPES.slice(0, 39)) {
      try {
        const resp = await fetch(`/joblist.php`, {
          credentials: 'same-origin',
          headers: { 'X-Requested-With': 'XMLHttpRequest' }
        });
        const html = await resp.text();

        // Look for embedded JSON data in the page
        const jsonMatch = html.match(/compan(?:y|ies)\s*[:=]\s*(\[[\s\S]*?\])/i);
        if (jsonMatch) {
          try {
            const data = JSON.parse(jsonMatch[1]);
            for (const c of data) {
              if (c.employees_hired < c.employees_capacity) {
                found.push({
                  id: String(c.ID || c.id),
                  name: c.name,
                  type: compType.name,
                  stars: c.rating || '',
                  employees: `${c.employees_hired}/${c.employees_capacity}`,
                  slots: c.employees_capacity - c.employees_hired,
                });
              }
            }
          } catch(e) {}
        }

        // Parse HTML for company entries
        parseAjaxResponse(html, '/joblist.php');
        break; // Only need to fetch once, the page has all types
      } catch(e) {}
    }

    // Method 2: Check the user's current company and recently viewed companies
    // via the API
    try {
      const compData = await apiCall('user', 'profile');
      if (compData && compData.job) {
        // We know at least this company type exists
      }
    } catch(e) {}

    // Return whatever we found
    return getHiringCache().companies || [];
  }

  // Setup passive scanner on job-related pages
  function setupJobPageScanner() {
    const url = location.href;
    if (!url.includes('joblist') && !url.includes('job') && !url.includes('company')) return;

    // Scan the page DOM periodically for company data
    let scanCount = 0;
    const scanInterval = setInterval(() => {
      scanCount++;
      if (scanCount > 20) { clearInterval(scanInterval); return; }

      const found = [];
      // Look for ANY company listing elements on the page
      document.querySelectorAll('[class*="company"], [class*="job"], li, tr').forEach(el => {
        const text = el.textContent || '';
        const empMatch = text.match(/(\d+)\s*\/\s*(\d+)/);
        if (!empMatch) return;

        const hired = parseInt(empMatch[1]);
        const max = parseInt(empMatch[2]);
        if (max <= 0 || max > 30 || hired >= max) return; // Not a hiring company

        // Find the company link/name
        const link = el.querySelector('a[href*="ID="], a[href*="company"]');
        if (!link) return;
        const href = link.href || '';
        const idMatch = href.match(/ID=(\d+)/);
        const name = link.textContent.trim();
        if (!idMatch || !name || name.length < 2) return;

        found.push({
          id: idMatch[1],
          name,
          type: '',
          stars: '',
          employees: `${hired}/${max}`,
          slots: max - hired,
        });
      });

      if (found.length > 0) mergeHiringCache(found);
    }, 3000);
  }

  // ── Auto-detect applications on company pages ──
  function setupApplicationWatcher() {
    if (!location.href.includes('torn.com')) return;

    // Monitor DOM for application-related changes
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          const text = node.textContent || '';
          if (/application\s+(has been\s+)?sent|successfully applied|application submitted/i.test(text)) {
            const titleEl = document.querySelector('.company-name, [class*="company"] h1, [class*="corp"] h2, .title-black');
            const companyName = titleEl ? titleEl.textContent.trim() : '';
            if (companyName) {
              const apps = getApplications();
              if (!apps.some(a => a.company.toLowerCase() === companyName.toLowerCase() && Date.now() - a.ts < 86400000)) {
                apps.unshift({
                  company: companyName,
                  type: '',
                  status: 'Applied',
                  date: new Date().toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' }),
                  notes: 'Auto-detected',
                  ts: Date.now()
                });
                saveApplications(apps);
              }
            }
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ── Tab: Settings ──
  // ── Tab: Targets (Baldr's Levelling List) ──
  let cachedTargets = null;
  let targetsLoading = false;
  const TARGETS_URLS = [
    'https://raw.githubusercontent.com/OranWeb/tc-baldrs-levelling-list/master/data.json',
    'https://oran.pw/baldrstargets/data.json',
  ];

  async function fetchTargets() {
    if (cachedTargets) return cachedTargets;
    if (targetsLoading) return null;
    targetsLoading = true;
    for (const url of TARGETS_URLS) {
      try {
        const data = await new Promise((resolve, reject) => {
          GM_xmlhttpRequest({
            method: 'GET',
            url,
            headers: { 'Accept': 'application/json' },
            onload: r => {
              if (r.status === 200) {
                try {
                  const parsed = typeof r.response === 'object' && r.response !== null
                    ? r.response
                    : JSON.parse(r.responseText);
                  resolve(parsed);
                } catch (e) { reject('parse error'); }
              } else { reject(r.status); }
            },
            onerror: e => reject(e),
          });
        });
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          cachedTargets = data;
          targetsLoading = false;
          return data;
        }
      } catch (_) { /* try next URL */ }
    }
    targetsLoading = false;
    return null;
  }

  function parseStatNum(s) {
    if (typeof s === 'number') return s;
    return parseInt(String(s).replace(/,/g, ''), 10) || 0;
  }

  function flattenTargets(data) {
    const all = [];
    for (const [listName, entries] of Object.entries(data)) {
      for (const e of entries) {
        all.push({
          name: e.name,
          id: e.id,
          level: parseStatNum(e.lvl),
          total: parseStatNum(e.total),
          str: parseStatNum(e.str),
          def: parseStatNum(e.def),
          spd: parseStatNum(e.spd),
          dex: parseStatNum(e.dex),
          list: listName,
        });
      }
    }
    return all;
  }

  // ── Target Last Action Cache ──
  function getTargetStatusCache() {
    try { return JSON.parse(GM_getValue('tsa_target_status', '{}')); } catch { return {}; }
  }
  function saveTargetStatusCache(cache) {
    GM_setValue('tsa_target_status', JSON.stringify(cache));
  }

  let targetScanRunning = false;

  async function scanTargetStatus(ids, onProgress, onDone) {
    if (targetScanRunning) return;
    targetScanRunning = true;
    const cache = getTargetStatusCache();
    const key = GM_getValue('tsa_apikey', '');
    if (!key) { targetScanRunning = false; onDone(); return; }

    let done = 0;
    for (const id of ids) {
      try {
        const data = await new Promise((resolve, reject) => {
          GM_xmlhttpRequest({
            method: 'GET',
            url: `https://api.torn.com/user/${id}?selections=profile&key=${key}`,
            onload: r => {
              try { resolve(JSON.parse(r.responseText)); }
              catch { reject('parse'); }
            },
            onerror: reject,
          });
        });
        if (data && !data.error) {
          cache[id] = {
            lastAction: data.last_action ? data.last_action.timestamp : null,
            status: data.status ? (data.status[0] || data.status.state || '') : '',
            scanned: Date.now(),
          };
        } else if (data && data.error) {
          // Rate limited or key error — stop scanning
          if (data.error.code === 5) { break; }
        }
      } catch (_) {}
      done++;
      onProgress(done, ids.length);
      // Rate limit: ~2 per second = max 120/min, leave room for other calls
      await new Promise(r => setTimeout(r, 600));
    }
    saveTargetStatusCache(cache);
    targetScanRunning = false;
    onDone();
  }

  function getLastActionDays(id) {
    const cache = getTargetStatusCache();
    const entry = cache[id];
    if (!entry || !entry.lastAction) return null;
    const days = (Date.now() / 1000 - entry.lastAction) / 86400;
    return Math.floor(days);
  }

  function lastActionLabel(days) {
    if (days === null) return null;
    if (days >= 365) return `${Math.floor(days / 365)}y+ ago`;
    if (days >= 30) return `${Math.floor(days / 30)}mo ago`;
    if (days >= 7) return `${Math.floor(days / 7)}w ago`;
    if (days >= 1) return `${days}d ago`;
    return 'Today';
  }

  // Saved filter state
  let targetFilters = {
    minLevel: 0,
    maxLevel: 100,
    maxStats: 0,       // 0 = no limit
    sort: 'level-desc',
    list: 'all',
    difficulty: 'all', // all, easy, safe, beatable, risky
    search: '',
    lastAction: 'all', // all, 7, 30, 90, 180, 365
  };

  async function renderTargetsRecommended(body) {
    body.innerHTML = `<div class="tsa-loading"><div class="tsa-spinner"></div>Loading targets…</div>`;

    const data = await fetchTargets();
    if (!data) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">🎯</div>Could not load target list.</div>`;
      return;
    }

    const all = flattenTargets(data);
    const myTotal = cachedBattleStats
      ? (cachedBattleStats.strength || 0) + (cachedBattleStats.defense || 0) + (cachedBattleStats.speed || 0) + (cachedBattleStats.dexterity || 0)
      : 0;

    let html = '';

    // Stats banner
    html += `<div class="tsa-stock" style="border-left:3px solid ${C.link};padding:10px 14px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <span style="font-size:12px;font-weight:700;color:${C.text};">Your Battle Stats</span>
          <span style="font-size:10px;color:${C.text3};margin-left:6px;">(2x safety ratio)</span>
        </div>
        <span style="font-size:16px;font-weight:700;color:${C.link};">${myTotal > 0 ? myTotal.toLocaleString() : 'Unknown'}</span>
      </div>
      ${myTotal === 0 ? `<div style="font-size:10px;color:${C.amber};margin-top:4px;">⚠️ Battle stats not loaded. Use a Limited+ API key, then refresh.</div>` : ''}
    </div>`;

    const safetyRatio = 2.0;
    const beatable = myTotal > 0
      ? all.filter(t => myTotal >= t.total * safetyRatio).sort((a, b) => b.level - a.level)
      : all.sort((a, b) => b.level - a.level);

    if (myTotal > 0 && beatable.length === 0) {
      html += `<div class="tsa-empty"><div class="icon">💪</div>
        No easy targets found for your stats yet.<br>
        <span style="font-size:10px;color:${C.text3};">Keep training! You need ~2x a target's total stats to safely beat them.</span>
      </div>`;
    } else {
      const highXP = beatable.filter(t => t.level >= 25);
      const medXP = beatable.filter(t => t.level >= 15 && t.level < 25);
      const lowXP = beatable.filter(t => t.level < 15);

      if (highXP.length > 0) {
        html += `<div class="tsa-section">⭐ High XP (Level 25+) — ${highXP.length} targets</div>`;
        for (const t of highXP.slice(0, 25)) html += targetCard(t, myTotal);
        if (highXP.length > 25) html += `<div style="font-size:10px;color:${C.text3};padding:4px 12px;">+ ${highXP.length - 25} more — use Browse tab</div>`;
      }
      if (medXP.length > 0) {
        html += `<div class="tsa-section">🎯 Medium XP (Level 15-24) — ${medXP.length} targets</div>`;
        for (const t of medXP.slice(0, 20)) html += targetCard(t, myTotal);
        if (medXP.length > 20) html += `<div style="font-size:10px;color:${C.text3};padding:4px 12px;">+ ${medXP.length - 20} more</div>`;
      }
      if (lowXP.length > 0) {
        html += `<div class="tsa-section">📋 Low XP (Under 15) — ${lowXP.length} targets</div>`;
        for (const t of lowXP.slice(0, 10)) html += targetCard(t, myTotal);
        if (lowXP.length > 10) html += `<div style="font-size:10px;color:${C.text3};padding:4px 12px;">+ ${lowXP.length - 10} more</div>`;
      }

      html += `<div style="font-size:11px;color:${C.text};text-align:center;margin-top:12px;font-weight:600;">${beatable.length} targets${myTotal > 0 ? ' you can beat' : ' total'}</div>`;
    }

    html += `<div style="font-size:9px;color:${C.text3};margin-top:12px;line-height:1.5;text-align:center;">
      Data from <a href="https://oran.pw/baldrstargets/" target="_blank" style="color:${C.link};">Baldr's Levelling List</a>.
      Attack & leave in street for max XP.
    </div>`;

    body.innerHTML = html;
  }

  async function renderTargets(body) {
    body.innerHTML = `<div class="tsa-loading"><div class="tsa-spinner"></div>Loading targets…</div>`;

    const data = await fetchTargets();
    if (!data) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">🎯</div>
        Could not load Baldr's target list.<br>
        <span style="font-size:10px;color:${C.text3};">Check your connection and try again.</span>
      </div>`;
      return;
    }

    const all = flattenTargets(data);
    const listNames = Object.keys(data);
    const myTotal = cachedBattleStats
      ? (cachedBattleStats.strength || 0) + (cachedBattleStats.defense || 0) + (cachedBattleStats.speed || 0) + (cachedBattleStats.dexterity || 0)
      : 0;
    const f = targetFilters;

    let html = '';

    // ── Your Stats Banner ──
    html += `<div class="tsa-stock" style="border-left:3px solid ${C.link};padding:10px 14px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <span style="font-size:12px;font-weight:700;color:${C.text};">Your Battle Stats</span>
        </div>
        <span style="font-size:16px;font-weight:700;color:${C.link};">${myTotal > 0 ? myTotal.toLocaleString() : 'Unknown'}</span>
      </div>
      ${myTotal === 0 ? `<div style="font-size:10px;color:${C.amber};margin-top:4px;">⚠️ Stats not loaded — difficulty labels won't show. Use a Limited+ API key.</div>` : ''}
    </div>`;

    // ── Filter Controls ──
    html += `<div class="tsa-stock" style="padding:10px 12px;margin-bottom:6px;">
      <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;">Filters</div>

      <div style="margin-bottom:6px;">
        <input type="text" class="tsa-input" id="tsa-tgt-search" placeholder="Search by name…" value="${f.search}" style="padding:6px 8px;font-size:11px;width:100%;box-sizing:border-box;" />
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
        <div>
          <label style="font-size:8px;color:${C.text3};text-transform:uppercase;">Min Level</label>
          <input type="number" class="tsa-input" id="tsa-tgt-minlvl" value="${f.minLevel}" min="0" max="100" style="padding:5px 8px;font-size:11px;width:100%;box-sizing:border-box;" />
        </div>
        <div>
          <label style="font-size:8px;color:${C.text3};text-transform:uppercase;">Max Level</label>
          <input type="number" class="tsa-input" id="tsa-tgt-maxlvl" value="${f.maxLevel}" min="0" max="100" style="padding:5px 8px;font-size:11px;width:100%;box-sizing:border-box;" />
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
        <div>
          <label style="font-size:8px;color:${C.text3};text-transform:uppercase;">Max Total Stats</label>
          <input type="number" class="tsa-input" id="tsa-tgt-maxstats" value="${f.maxStats || ''}" min="0" placeholder="No limit" style="padding:5px 8px;font-size:11px;width:100%;box-sizing:border-box;" />
        </div>
        <div>
          <label style="font-size:8px;color:${C.text3};text-transform:uppercase;">Difficulty</label>
          <select class="tsa-input" id="tsa-tgt-diff" style="padding:5px 8px;font-size:11px;appearance:auto;width:100%;box-sizing:border-box;">
            <option value="all" ${f.difficulty === 'all' ? 'selected' : ''}>All</option>
            <option value="easy" ${f.difficulty === 'easy' ? 'selected' : ''}>Easy (10x+)</option>
            <option value="safe" ${f.difficulty === 'safe' ? 'selected' : ''}>Safe (5x+)</option>
            <option value="beatable" ${f.difficulty === 'beatable' ? 'selected' : ''}>Beatable (2x+)</option>
            <option value="risky" ${f.difficulty === 'risky' ? 'selected' : ''}>Risky (under 2x)</option>
          </select>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <div>
          <label style="font-size:8px;color:${C.text3};text-transform:uppercase;">Sort By</label>
          <select class="tsa-input" id="tsa-tgt-sort" style="padding:5px 8px;font-size:11px;appearance:auto;width:100%;box-sizing:border-box;">
            <option value="level-desc" ${f.sort === 'level-desc' ? 'selected' : ''}>Level (high → low)</option>
            <option value="level-asc" ${f.sort === 'level-asc' ? 'selected' : ''}>Level (low → high)</option>
            <option value="stats-asc" ${f.sort === 'stats-asc' ? 'selected' : ''}>Stats (low → high)</option>
            <option value="stats-desc" ${f.sort === 'stats-desc' ? 'selected' : ''}>Stats (high → low)</option>
            <option value="ratio-desc" ${f.sort === 'ratio-desc' ? 'selected' : ''}>Easiest first</option>
            <option value="inactive-desc" ${f.sort === 'inactive-desc' ? 'selected' : ''}>Most inactive</option>
          </select>
        </div>
        <div>
          <label style="font-size:8px;color:${C.text3};text-transform:uppercase;">List</label>
          <select class="tsa-input" id="tsa-tgt-list" style="padding:5px 8px;font-size:11px;appearance:auto;width:100%;box-sizing:border-box;">
            <option value="all" ${f.list === 'all' ? 'selected' : ''}>All Lists</option>
            ${listNames.map(n => `<option value="${n}" ${f.list === n ? 'selected' : ''}>${n}</option>`).join('')}
          </select>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
        <div>
          <label style="font-size:8px;color:${C.text3};text-transform:uppercase;">Last Active</label>
          <select class="tsa-input" id="tsa-tgt-lastaction" style="padding:5px 8px;font-size:11px;appearance:auto;width:100%;box-sizing:border-box;">
            <option value="all" ${f.lastAction === 'all' ? 'selected' : ''}>Any / Not Scanned</option>
            <option value="7" ${f.lastAction === '7' ? 'selected' : ''}>1 week+ inactive</option>
            <option value="30" ${f.lastAction === '30' ? 'selected' : ''}>1 month+ inactive</option>
            <option value="90" ${f.lastAction === '90' ? 'selected' : ''}>3 months+ inactive</option>
            <option value="180" ${f.lastAction === '180' ? 'selected' : ''}>6 months+ inactive</option>
            <option value="365" ${f.lastAction === '365' ? 'selected' : ''}>1 year+ inactive</option>
          </select>
        </div>
        <div style="display:flex;align-items:end;">
          <button class="tsa-btn" id="tsa-tgt-scan" style="width:100%;font-size:10px;padding:6px 8px;">
            ${targetScanRunning ? '⏳ Scanning…' : '🔍 Scan Status'}
          </button>
        </div>
      </div>
      <div id="tsa-scan-progress" style="font-size:9px;color:${C.text3};margin-top:4px;"></div>
    </div>`;

    // ── Apply Filters ──
    let filtered = [...all];

    // Name search
    if (f.search.trim()) {
      const q = f.search.trim().toLowerCase();
      filtered = filtered.filter(t => t.name.toLowerCase().includes(q));
    }

    // Level range
    filtered = filtered.filter(t => t.level >= f.minLevel && t.level <= f.maxLevel);

    // Max stats
    if (f.maxStats > 0) {
      filtered = filtered.filter(t => t.total <= f.maxStats);
    }

    // List filter
    if (f.list !== 'all') {
      filtered = filtered.filter(t => t.list === f.list);
    }

    // Difficulty filter (requires myTotal)
    if (f.difficulty !== 'all' && myTotal > 0) {
      filtered = filtered.filter(t => {
        const ratio = t.total > 0 ? myTotal / t.total : 999;
        switch (f.difficulty) {
          case 'easy':     return ratio >= 10;
          case 'safe':     return ratio >= 5 && ratio < 10;
          case 'beatable': return ratio >= 2 && ratio < 5;
          case 'risky':    return ratio < 2;
          default: return true;
        }
      });
    }

    // Last action filter
    if (f.lastAction !== 'all') {
      const minDays = parseInt(f.lastAction);
      filtered = filtered.filter(t => {
        const days = getLastActionDays(t.id);
        return days !== null && days >= minDays;
      });
    }

    // Sort
    switch (f.sort) {
      case 'level-desc': filtered.sort((a, b) => b.level - a.level); break;
      case 'level-asc':  filtered.sort((a, b) => a.level - b.level); break;
      case 'stats-asc':  filtered.sort((a, b) => a.total - b.total); break;
      case 'stats-desc': filtered.sort((a, b) => b.total - a.total); break;
      case 'ratio-desc':
        if (myTotal > 0) filtered.sort((a, b) => {
          const ra = a.total > 0 ? myTotal / a.total : 999;
          const rb = b.total > 0 ? myTotal / b.total : 999;
          return rb - ra;
        });
        break;
      case 'inactive-desc':
        filtered.sort((a, b) => {
          const da = getLastActionDays(a.id);
          const db = getLastActionDays(b.id);
          if (da === null && db === null) return 0;
          if (da === null) return 1;
          if (db === null) return -1;
          return db - da;
        });
        break;
    }

    // ── Results ──
    html += `<div class="tsa-section">🎯 Results — ${filtered.length} target${filtered.length !== 1 ? 's' : ''}</div>`;

    if (filtered.length === 0) {
      html += `<div class="tsa-stock" style="text-align:center;padding:16px;color:${C.text3};">
        No targets match your filters. Try widening the level range or changing difficulty.
      </div>`;
    } else {
      const maxShow = 50;
      for (const t of filtered.slice(0, maxShow)) {
        html += targetCard(t, myTotal);
      }
      if (filtered.length > maxShow) {
        html += `<div style="font-size:10px;color:${C.text3};text-align:center;margin-top:6px;">Showing ${maxShow} of ${filtered.length}. Use filters to narrow results.</div>`;
      }
    }

    html += `<div style="font-size:9px;color:${C.text3};margin-top:12px;line-height:1.5;text-align:center;">
      Target data from <a href="https://oran.pw/baldrstargets/" target="_blank" style="color:${C.link};">Baldr's Levelling List</a>.
      Maintained by Baldr [1847600] & Oran [1778676]. Attack & leave for max XP.
    </div>`;

    body.innerHTML = html;

    // ── Filter Events ──
    const rebind = () => {
      targetFilters.search = ($('#tsa-tgt-search') || {}).value || '';
      targetFilters.minLevel = parseInt(($('#tsa-tgt-minlvl') || {}).value) || 0;
      targetFilters.maxLevel = parseInt(($('#tsa-tgt-maxlvl') || {}).value) || 100;
      targetFilters.maxStats = parseInt(($('#tsa-tgt-maxstats') || {}).value) || 0;
      targetFilters.sort = ($('#tsa-tgt-sort') || {}).value || 'level-desc';
      targetFilters.list = ($('#tsa-tgt-list') || {}).value || 'all';
      targetFilters.difficulty = ($('#tsa-tgt-diff') || {}).value || 'all';
      targetFilters.lastAction = ($('#tsa-tgt-lastaction') || {}).value || 'all';
      renderTargets(body);
    };

    ['tsa-tgt-sort', 'tsa-tgt-list', 'tsa-tgt-diff', 'tsa-tgt-lastaction'].forEach(id => {
      $(`#${id}`)?.addEventListener('change', rebind);
    });
    ['tsa-tgt-minlvl', 'tsa-tgt-maxlvl', 'tsa-tgt-maxstats'].forEach(id => {
      $(`#${id}`)?.addEventListener('change', rebind);
    });
    // Debounce search input
    let searchTimer = null;
    $('#tsa-tgt-search')?.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(rebind, 400);
    });

    // Scan button
    $('#tsa-tgt-scan')?.addEventListener('click', () => {
      if (targetScanRunning) return;
      const idsToScan = filtered.slice(0, 50).map(t => t.id);
      const cache = getTargetStatusCache();
      // Skip targets scanned in the last 24 hours
      const fresh = idsToScan.filter(id => {
        const entry = cache[id];
        return !entry || !entry.scanned || (Date.now() - entry.scanned > 86400000);
      });
      if (fresh.length === 0) {
        const prog = $('#tsa-scan-progress');
        if (prog) prog.innerHTML = `<span style="color:${C.green};">✓ All ${idsToScan.length} targets already scanned in the last 24h.</span>`;
        return;
      }
      const prog = $('#tsa-scan-progress');
      if (prog) prog.textContent = `Scanning 0/${fresh.length}… (uses 1 API call per target)`;

      scanTargetStatus(fresh,
        (done, total) => {
          const p = $('#tsa-scan-progress');
          if (p) p.textContent = `Scanning ${done}/${total}…`;
        },
        () => {
          renderTargets(body);
        }
      );
    });
  }

  function targetCard(t, myTotal) {
    const ratio = myTotal > 0 && t.total > 0 ? (myTotal / t.total) : 0;
    let diffColor = C.text3;
    let diffLabel = '';
    if (ratio >= 10) { diffColor = C.green; diffLabel = 'Easy'; }
    else if (ratio >= 5) { diffColor = C.green; diffLabel = 'Safe'; }
    else if (ratio >= 2) { diffColor = C.amber; diffLabel = 'Beatable'; }
    else if (ratio > 0) { diffColor = C.red; diffLabel = 'Risky'; }

    const inactiveDays = getLastActionDays(t.id);
    const inactiveLabel = lastActionLabel(inactiveDays);
    const inactiveColor = inactiveDays === null ? C.text3 : inactiveDays >= 365 ? C.green : inactiveDays >= 90 ? '#7cc833' : inactiveDays >= 30 ? C.amber : C.red;

    return `<div class="tsa-stock" style="padding:8px 12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <a href="https://www.torn.com/profiles.php?XID=${t.id}" target="_blank" style="font-size:12px;font-weight:600;color:${C.link};text-decoration:none;">${t.name}</a>
          <span style="font-size:10px;color:${C.text3};margin-left:6px;">Lv ${t.level}</span>
        </div>
        <div style="display:flex;gap:4px;align-items:center;">
          ${inactiveLabel ? `<span style="font-size:8px;color:${inactiveColor};font-weight:600;">${inactiveLabel}</span>` : ''}
          ${diffLabel ? `<span class="tsa-status" style="background:${diffColor}18;color:${diffColor};font-size:9px;">${diffLabel}</span>` : ''}
          <a href="https://www.torn.com/loader.php?sid=attack&user2ID=${t.id}" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.red};font-size:9px;padding:2px 8px;">Attack</a>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:4px;font-size:10px;">
        <span style="color:${C.text3};">Total: <strong style="color:${C.text};">${t.total.toLocaleString()}</strong></span>
        <span style="color:${C.red};">S:${t.str.toLocaleString()}</span>
        <span style="color:${C.link};">D:${t.def.toLocaleString()}</span>
        <span style="color:${C.green};">Sp:${t.spd.toLocaleString()}</span>
        <span style="color:${C.amber};">Dx:${t.dex.toLocaleString()}</span>
      </div>
    </div>`;
  }

  // ── Travel Data ──
  const DESTINATIONS = [
    { name: 'Mexico',          city: 'Ciudad Juárez',  std: 24,  air: 17,  bct: 7,
      items: [
        { name: 'Jaguar Plushie', buy: 10000, sell: 14500 },
        { name: 'Dahlia Flower',  buy: 300,   sell: 2000 },
      ]},
    { name: 'Cayman Islands',  city: 'George Town',    std: 33,  air: 23,  bct: 10,
      items: [
        { name: 'Stingray Plushie', buy: 400,  sell: 6200 },
        { name: 'Banana Orchid',    buy: 4000, sell: 9600 },
      ]},
    { name: 'Canada',          city: 'Toronto',        std: 39,  air: 27,  bct: 12,
      items: [
        { name: 'Wolverine Plushie', buy: 30,  sell: 6400 },
        { name: 'Crocus Flower',     buy: 600, sell: 5500 },
      ]},
    { name: 'Hawaii',          city: 'Honolulu',       std: 127, air: 89,  bct: 38,
      items: [
        { name: 'Orchid Flower', buy: 700, sell: 13800 },
      ]},
    { name: 'United Kingdom',  city: 'London',         std: 151, air: 106, bct: 45,
      items: [
        { name: 'Red Fox Plushie', buy: 1000, sell: 30900 },
        { name: 'Nessie Plushie',  buy: 200,  sell: 29400 },
        { name: 'Heather Flower',  buy: 5000, sell: 33500 },
      ]},
    { name: 'Argentina',       city: 'Buenos Aires',   std: 158, air: 111, bct: 47,
      items: [
        { name: 'Tear Gas',        buy: 15000, sell: 48000 },
        { name: 'Monkey Plushie',  buy: 400,   sell: 31500 },
        { name: 'Ceibo Flower',    buy: 500,   sell: 29500 },
      ]},
    { name: 'Switzerland',     city: 'Zurich',         std: 166, air: 116, bct: 50,
      items: [
        { name: 'Chamois Plushie',  buy: 400,   sell: 8400 },
        { name: 'Flash Grenade',    buy: 12000, sell: 17200 },
        { name: 'Edelweiss Flower', buy: 900,   sell: 2500 },
      ]},
    { name: 'Japan',           city: 'Tokyo',          std: 213, air: 149, bct: 64,
      items: [
        { name: 'Cherry Blossom', buy: 500, sell: 44000 },
        { name: 'Glow Stick',     buy: 10,  sell: 28000 },
      ]},
    { name: 'China',           city: 'Beijing',        std: 229, air: 160, bct: 69,
      items: [
        { name: 'Panda Plushie', buy: 400,  sell: 47800 },
        { name: 'Peony Flower',  buy: 5000, sell: 53000 },
      ]},
    { name: 'UAE',             city: 'Dubai',          std: 257, air: 180, bct: 77,
      items: [
        { name: 'Camel Plushie',    buy: 14000, sell: 66500 },
        { name: 'Tribulus Omanese', buy: 6000,  sell: 51600 },
      ]},
    { name: 'South Africa',   city: 'Johannesburg',   std: 282, air: 197, bct: 85,
      items: [
        { name: 'Xanax',           buy: 750000, sell: 831000 },
        { name: 'Smoke Grenade',   buy: 20000,  sell: 75500 },
        { name: 'Lion Plushie',    buy: 400,    sell: 48100 },
        { name: 'African Violet',  buy: 2000,   sell: 44500 },
      ]},
  ];

  // ── Tab: Travel Planner ──
  function renderTravelPlanner(body) {
    const savedSlots = parseInt(GM_getValue('tsa_travel_slots', '5'));
    const savedMode = GM_getValue('tsa_travel_mode', 'standard');

    // Calculate best item per destination
    const results = DESTINATIONS.map(dest => {
      const travelMins = savedMode === 'bct' ? dest.bct : savedMode === 'airstrip' ? dest.air : dest.std;
      const roundTrip = travelMins * 2;

      // Best item = highest profit per slot
      const bestItem = dest.items.reduce((best, item) => {
        const profit = item.sell - item.buy;
        return profit > (best ? best.sell - best.buy : 0) ? item : best;
      }, null);

      const profitPerItem = bestItem ? bestItem.sell - bestItem.buy : 0;
      const totalProfit = profitPerItem * savedSlots;
      const totalCost = bestItem ? bestItem.buy * savedSlots : 0;
      const profitPerMin = roundTrip > 0 ? totalProfit / roundTrip : 0;
      const profitPerHour = profitPerMin * 60;

      return { dest, bestItem, profitPerItem, totalProfit, totalCost, roundTrip, profitPerHour };
    }).sort((a, b) => b.profitPerHour - a.profitPerHour);

    let html = '';

    // Settings bar
    html += `<div class="tsa-stock" style="padding:10px 12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div>
          <label style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;">Carry Slots</label>
          <select class="tsa-input" id="tsa-travel-slots" style="padding:6px 8px;font-size:12px;margin-top:3px;appearance:auto;">
            ${[5,7,8,9,10,15,19,25,29].map(n => `<option value="${n}" ${n === savedSlots ? 'selected' : ''}>${n} items</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;">Travel Mode</label>
          <select class="tsa-input" id="tsa-travel-mode" style="padding:6px 8px;font-size:12px;margin-top:3px;appearance:auto;">
            <option value="standard" ${savedMode === 'standard' ? 'selected' : ''}>Standard</option>
            <option value="airstrip" ${savedMode === 'airstrip' ? 'selected' : ''}>Airstrip</option>
            <option value="bct" ${savedMode === 'bct' ? 'selected' : ''}>Business Class</option>
          </select>
        </div>
      </div>
    </div>`;

    // Top pick
    if (results.length > 0) {
      const top = results[0];
      html += `<div class="tsa-section">🏆 Best Profit/Hour</div>`;
      html += `<div class="tsa-stock featured" style="border-left:3px solid ${C.green};">
        <div class="tsa-stock-head">
          <div>
            <div class="tsa-stock-name">${top.dest.name}</div>
            <div class="tsa-stock-sub">${top.dest.city} · ${top.bestItem.name}</div>
          </div>
          <span class="tsa-status" style="background:${C.green}18;color:${C.green};">Top Pick</span>
        </div>
        <div class="tsa-meta">
          <div class="tsa-meta-item"><span class="k">Round trip</span><span class="v">${Math.floor(top.roundTrip / 60)}h ${top.roundTrip % 60}m</span></div>
          <div class="tsa-meta-item"><span class="k">Profit/item</span><span class="v green">${fmt(top.profitPerItem)}</span></div>
          <div class="tsa-meta-item"><span class="k">Total profit (${savedSlots} slots)</span><span class="v green">${fmt(top.totalProfit)}</span></div>
          <div class="tsa-meta-item"><span class="k">Cash needed</span><span class="v amber">${fmt(top.totalCost)}</span></div>
          <div class="tsa-meta-item"><span class="k">Profit/hour</span><span class="v" style="color:${C.green};font-weight:700;">${fmt(Math.round(top.profitPerHour))}/hr</span></div>
        </div>
        <a href="https://www.torn.com/page.php?sid=travel" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;margin-top:6px;display:inline-block;">Go to Travel →</a>
      </div>`;
    }

    // All destinations ranked
    html += `<div class="tsa-section">📊 All Destinations (by $/hr)</div>`;
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (!r.bestItem) continue;
      const isTop = i === 0;
      html += `<div class="tsa-stock${isTop ? ' featured' : ''}" style="padding:8px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span style="font-size:12px;font-weight:600;color:${C.text};">${r.dest.name}</span>
            <span style="font-size:9px;color:${C.text3};margin-left:6px;">${r.bestItem.name}</span>
          </div>
          <span style="font-size:12px;font-weight:700;color:${C.green};">${fmt(Math.round(r.profitPerHour))}/hr</span>
        </div>
        <div style="display:flex;gap:12px;margin-top:3px;font-size:10px;color:${C.text3};">
          <span>🕐 ${Math.floor(r.roundTrip / 60)}h ${r.roundTrip % 60}m RT</span>
          <span>💰 ${fmt(r.totalProfit)} total</span>
          <span>💵 ${fmt(r.totalCost)} needed</span>
        </div>
      </div>`;
    }

    html += `<div style="font-size:10px;color:${C.text3};margin-top:10px;line-height:1.5;text-align:center;">
      Sell prices are market averages and fluctuate. Profit shown uses the best single item per destination.
    </div>`;

    body.innerHTML = html;

    // Events
    const updateTravel = () => {
      GM_setValue('tsa_travel_slots', $('#tsa-travel-slots')?.value || '5');
      GM_setValue('tsa_travel_mode', $('#tsa-travel-mode')?.value || 'standard');
      renderTravelPlanner(body);
    };
    $('#tsa-travel-slots')?.addEventListener('change', updateTravel);
    $('#tsa-travel-mode')?.addEventListener('change', updateTravel);
  }

  // ── Tab: Travel All Items ──
  function renderTravelItems(body) {
    const savedMode = GM_getValue('tsa_travel_mode', 'standard');

    // Flatten all items with destination info
    const allItems = [];
    for (const dest of DESTINATIONS) {
      const travelMins = savedMode === 'bct' ? dest.bct : savedMode === 'airstrip' ? dest.air : dest.std;
      for (const item of dest.items) {
        const profit = item.sell - item.buy;
        const profitPerMin = (travelMins * 2) > 0 ? profit / (travelMins * 2) : 0;
        allItems.push({ ...item, dest: dest.name, profit, profitPerMin, roundTrip: travelMins * 2 });
      }
    }
    allItems.sort((a, b) => b.profitPerMin - a.profitPerMin);

    let html = `<div class="tsa-section">📦 All Travel Items (${allItems.length}) — sorted by $/min</div>`;

    for (const item of allItems) {
      const pctProfit = item.buy > 0 ? ((item.profit / item.buy) * 100).toFixed(0) : '∞';
      html += `<div class="tsa-stock" style="padding:8px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span style="font-size:12px;font-weight:600;color:${C.text};">${item.name}</span>
            <span style="font-size:9px;color:${C.text3};margin-left:6px;">${item.dest}</span>
          </div>
          <span style="font-size:11px;font-weight:700;color:${C.green};">${fmt(item.profit)}</span>
        </div>
        <div style="display:flex;gap:12px;margin-top:3px;font-size:10px;color:${C.text3};">
          <span>Buy: ${fmt(item.buy)}</span>
          <span>Sell: ${fmt(item.sell)}</span>
          <span>+${pctProfit}%</span>
          <span>${fmt(Math.round(item.profitPerMin * 60))}/hr</span>
        </div>
      </div>`;
    }

    html += `<div style="font-size:10px;color:${C.text3};margin-top:10px;line-height:1.5;text-align:center;">
      Sell prices are item market averages and fluctuate daily. Travel mode: ${savedMode}.
    </div>`;

    body.innerHTML = html;
  }

  // ── Tab: Daily Checklist ──
  function renderChecklist(body) {
    const today = new Date().toISOString().slice(0, 10);
    let checklist = JSON.parse(GM_getValue('tsa_checklist_data', '{}'));
    if (checklist._date !== today) {
      // Reset daily items, keep custom items
      checklist = { _date: today, items: checklist.customItems || [] };
    }

    const defaultItems = [
      { id: 'energy',   label: 'Use all Energy',         icon: '⚡' },
      { id: 'nerve',    label: 'Use all Nerve',          icon: '🔪' },
      { id: 'train',    label: 'Train in Gym',           icon: '🏋️' },
      { id: 'crimes',   label: 'Do Crimes',              icon: '💰' },
      { id: 'travel',   label: 'Travel Run',             icon: '✈️' },
      { id: 'edu',      label: 'Check Education',        icon: '📚' },
      { id: 'chain',    label: 'Help with Chain',        icon: '🔗' },
      { id: 'daily',    label: 'Daily Challenge',        icon: '🎯' },
      { id: 'casino',   label: 'Spin Casino Wheel',      icon: '🎰' },
      { id: 'stocks',   label: 'Check Stock Prices',     icon: '📈' },
      { id: 'bazaar',   label: 'Check Bazaar Listings',  icon: '🏪' },
      { id: 'missions', label: 'Complete Missions',      icon: '📋' },
    ];

    const done = checklist.done || {};
    const doneCount = Object.values(done).filter(Boolean).length;
    const totalCount = defaultItems.length;

    let html = '';

    // Progress bar
    const pct = totalCount > 0 ? (doneCount / totalCount * 100).toFixed(0) : 0;
    html += `<div class="tsa-stock" style="border-left:3px solid ${C.green};padding:10px 14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;font-weight:700;color:${C.text};">Today's Progress</span>
        <span style="font-size:14px;font-weight:700;color:${doneCount === totalCount ? C.green : C.amber};">${doneCount}/${totalCount}</span>
      </div>
      <div style="height:6px;background:${C.bg};border-radius:3px;overflow:hidden;margin-top:6px;">
        <div style="height:100%;width:${pct}%;background:${C.green};border-radius:3px;transition:width 0.3s;"></div>
      </div>
    </div>`;

    // Checklist items
    html += `<div class="tsa-section">📋 Daily Tasks</div>`;
    for (const item of defaultItems) {
      const isDone = done[item.id] || false;
      html += `<div class="tsa-stock tsa-checklist-item" data-check-id="${item.id}" style="padding:8px 12px;cursor:pointer;${isDone ? 'opacity:0.5;' : ''}">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="font-size:16px;width:20px;text-align:center;">${isDone ? '✅' : '⬜'}</span>
          <span style="font-size:12px;color:${isDone ? C.text3 : C.text};${isDone ? 'text-decoration:line-through;' : ''}">${item.icon} ${item.label}</span>
        </div>
      </div>`;
    }

    html += `<div style="font-size:9px;color:${C.text3};text-align:center;margin-top:10px;">Resets daily at midnight Torn time (UTC)</div>`;

    body.innerHTML = html;

    // Toggle handlers via delegation
    body.querySelectorAll('.tsa-checklist-item').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.checkId;
        const cl = JSON.parse(GM_getValue('tsa_checklist_data', '{}'));
        if (cl._date !== today) cl._date = today;
        if (!cl.done) cl.done = {};
        cl.done[id] = !cl.done[id];
        GM_setValue('tsa_checklist_data', JSON.stringify(cl));
        renderChecklist(body);
      });
    });
  }

  // ── Tab: Event Log ──
  function renderEventLog(body) {
    if (!cachedEvents || !cachedEvents.events) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">📜</div>No events data. Check your API access level.</div>`;
      return;
    }

    const events = Object.values(cachedEvents.events)
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
      .slice(0, 50);

    let html = `<div class="tsa-section">📜 Recent Events (${events.length})</div>`;

    if (events.length === 0) {
      html += `<div class="tsa-stock" style="text-align:center;padding:16px;color:${C.text3};">No events to show.</div>`;
    }

    for (const ev of events) {
      const time = ev.timestamp ? timeAgo(ev.timestamp * 1000) : '';
      // Strip HTML tags from event text
      const text = (ev.event || '').replace(/<[^>]+>/g, '').trim();
      if (!text) continue;

      html += `<div class="tsa-stock" style="padding:6px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <span style="font-size:11px;color:${C.text};line-height:1.4;flex:1;">${text}</span>
          <span style="font-size:9px;color:${C.text3};white-space:nowrap;">${time}</span>
        </div>
      </div>`;
    }

    body.innerHTML = html;
  }

  // ── Tab: Merit/Honor Progress ──
  function renderMerits(body) {
    let html = '';

    // Merits
    if (cachedMerits && cachedMerits.merits) {
      const merits = cachedMerits.merits;
      html += `<div class="tsa-section">🏅 Merits</div>`;

      const meritCategories = [
        { key: 'AttacksMugDraw', label: 'Attacks: Mugging', maxes: [25, 100, 500, 1000, 2500, 5000, 10000] },
        { key: 'AttacksWon',     label: 'Attacks Won',       maxes: [100, 500, 1000, 2500, 5000, 10000, 25000] },
        { key: 'AttacksLost',    label: 'Attacks Lost',      maxes: [100, 500, 1000, 2500, 5000] },
        { key: 'AttacksStalemate', label: 'Stalemated',     maxes: [25, 100, 500] },
        { key: 'EnergyDrinkUsed', label: 'Energy Drinks',   maxes: [50, 250, 500, 1000, 2500] },
        { key: 'NerveRefills',    label: 'Nerve Refills',    maxes: [50, 250, 500, 1000] },
      ];

      for (const cat of meritCategories) {
        const val = merits[cat.key];
        if (val === undefined) continue;
        // Find the next milestone
        const nextMilestone = cat.maxes.find(m => val < m) || cat.maxes[cat.maxes.length - 1];
        const prevMilestone = cat.maxes.filter(m => val >= m);
        const pct = nextMilestone > 0 ? Math.min(100, (val / nextMilestone * 100)).toFixed(0) : 100;
        const completed = val >= cat.maxes[cat.maxes.length - 1];

        html += `<div class="tsa-stock" style="padding:8px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:11px;font-weight:600;color:${C.text};">${cat.label}</span>
            <span style="font-size:10px;color:${completed ? C.green : C.amber};font-weight:700;">${val.toLocaleString()} / ${nextMilestone.toLocaleString()}</span>
          </div>
          <div style="height:4px;background:${C.bg};border-radius:2px;overflow:hidden;margin-top:4px;">
            <div style="height:100%;width:${pct}%;background:${completed ? C.green : C.amber};border-radius:2px;"></div>
          </div>
          <div style="font-size:8px;color:${C.text3};margin-top:2px;">${prevMilestone.length} tier${prevMilestone.length !== 1 ? 's' : ''} completed</div>
        </div>`;
      }
    } else {
      html += `<div class="tsa-empty"><div class="icon">🏅</div>No merits data. API may need higher access.</div>`;
    }

    // Honors
    if (cachedHonors && cachedHonors.honors_awarded) {
      const count = cachedHonors.honors_awarded.length;
      html += `<div class="tsa-section">🎖️ Honors Earned (${count})</div>`;
      html += `<div class="tsa-stock" style="padding:10px 12px;text-align:center;">
        <div style="font-size:24px;font-weight:700;color:${C.amber};">${count}</div>
        <div style="font-size:10px;color:${C.text3};">honors unlocked</div>
        <a href="https://www.torn.com/page.php?sid=honors" target="_blank" style="font-size:10px;color:${C.link};text-decoration:none;margin-top:4px;display:inline-block;">View All Honors →</a>
      </div>`;
    }

    body.innerHTML = html;
  }

  // ── Tab: Chain Helper ──
  function renderChainHelper(body) {
    const p = cachedProfile || {};
    const faction = p.faction || {};

    let html = '';

    if (!faction.faction_id) {
      html += `<div class="tsa-empty"><div class="icon">🔗</div>You're not in a faction.<br>
        <a href="https://www.torn.com/factions.php" target="_blank" style="color:${C.link};text-decoration:none;">Find a Faction →</a>
      </div>`;
      body.innerHTML = html;
      return;
    }

    html += `<div class="tsa-stock" style="border-left:3px solid ${C.link};padding:10px 14px;">
      <div style="font-size:12px;font-weight:700;color:${C.text};">🔗 ${faction.faction_name || 'Your Faction'}</div>
      <div style="font-size:10px;color:${C.text3};margin-top:2px;">Chain helper — use energy on targets to build chain hits</div>
    </div>`;

    // Energy check
    const energy = cachedBars?.energy;
    if (energy) {
      const full = energy.current >= energy.maximum;
      html += `<div class="tsa-stock" style="padding:8px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;color:${C.text};">⚡ Energy</span>
          <span style="font-size:12px;font-weight:700;color:${full ? C.green : C.amber};">${energy.current}/${energy.maximum}</span>
        </div>
        ${full ? `<div style="font-size:10px;color:${C.green};margin-top:2px;">✓ Full! Use it on chain targets.</div>` : ''}
      </div>`;
    }

    // Quick chain targets — show beatable targets sorted by level
    const myTotal = cachedBattleStats
      ? (cachedBattleStats.strength || 0) + (cachedBattleStats.defense || 0) + (cachedBattleStats.speed || 0) + (cachedBattleStats.dexterity || 0)
      : 0;

    if (cachedTargets && myTotal > 0) {
      const all = flattenTargets(cachedTargets);
      const beatable = all.filter(t => myTotal >= t.total * 2).sort((a, b) => b.level - a.level).slice(0, 10);

      html += `<div class="tsa-section">🎯 Quick Chain Targets (${beatable.length})</div>`;
      if (beatable.length > 0) {
        html += `<div style="font-size:9px;color:${C.text3};margin-bottom:4px;">Attack and leave — keep the chain going!</div>`;
        for (const t of beatable) {
          html += `<div class="tsa-stock" style="padding:6px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <a href="https://www.torn.com/profiles.php?XID=${t.id}" target="_blank" style="font-size:11px;font-weight:600;color:${C.link};text-decoration:none;">${t.name}</a>
                <span style="font-size:9px;color:${C.text3};margin-left:4px;">Lv ${t.level}</span>
              </div>
              <a href="https://www.torn.com/loader.php?sid=attack&user2ID=${t.id}" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.red};font-size:9px;padding:2px 8px;">Attack</a>
            </div>
          </div>`;
        }
      } else {
        html += `<div class="tsa-stock" style="text-align:center;padding:12px;color:${C.text3};">Load targets in the Targets tab first.</div>`;
      }
    } else {
      html += `<div class="tsa-section">🎯 Chain Targets</div>`;
      html += `<div class="tsa-stock" style="text-align:center;padding:12px;color:${C.text3};">Open the Targets tab first to load Baldr's list, then come back here.</div>`;
    }

    html += `<div style="text-align:center;margin-top:10px;">
      <a href="https://www.torn.com/factions.php?step=your#/tab=main" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Open Faction →</a>
    </div>`;

    body.innerHTML = html;
  }

  // ── Tab: Stat Spy Estimator ──
  function renderStatSpy(body) {
    let html = '';

    html += `<div class="tsa-stock" style="padding:12px;">
      <div style="font-size:12px;font-weight:700;color:${C.text};margin-bottom:6px;">🔍 Stat Spy Estimator</div>
      <div style="font-size:10px;color:${C.text3};line-height:1.5;">
        Estimate an opponent's stats from your attack results.<br>
        Enter your stats and the attack outcome below.
      </div>
    </div>`;

    const bs = cachedBattleStats || {};
    const myStr = bs.strength || 0;
    const myDef = bs.defense || 0;
    const mySpd = bs.speed || 0;
    const myDex = bs.dexterity || 0;

    html += `<div class="tsa-stock" style="padding:12px;">
      <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;margin-bottom:6px;">Your Stats</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:10px;">
        <div style="color:${C.red};">STR: <strong>${myStr.toLocaleString()}</strong></div>
        <div style="color:${C.link};">DEF: <strong>${myDef.toLocaleString()}</strong></div>
        <div style="color:${C.green};">SPD: <strong>${mySpd.toLocaleString()}</strong></div>
        <div style="color:${C.amber};">DEX: <strong>${myDex.toLocaleString()}</strong></div>
      </div>
    </div>`;

    html += `<div class="tsa-section">📊 Estimate Opponent</div>`;
    html += `<div class="tsa-stock" style="padding:12px;">
      <div style="display:grid;gap:6px;">
        <div>
          <label style="font-size:9px;color:${C.text3};text-transform:uppercase;">Attack Result</label>
          <select class="tsa-input" id="tsa-spy-result" style="padding:6px 8px;font-size:11px;appearance:auto;">
            <option value="">Select...</option>
            <option value="easy_win">Easy Win (dominated)</option>
            <option value="win">Normal Win</option>
            <option value="close_win">Close Win (barely)</option>
            <option value="stalemate">Stalemate</option>
            <option value="close_loss">Close Loss</option>
            <option value="loss">Normal Loss</option>
            <option value="destroyed">Destroyed (crushed)</option>
          </select>
        </div>
        <button class="tsa-btn" id="tsa-spy-calc">Estimate Stats</button>
        <div id="tsa-spy-output"></div>
      </div>
    </div>`;

    body.innerHTML = html;

    $('#tsa-spy-calc')?.addEventListener('click', () => {
      const result = ($('#tsa-spy-result') || {}).value;
      const output = $('#tsa-spy-output');
      if (!output || !result) return;

      const myTotal = myStr + myDef + mySpd + myDex;
      const multipliers = {
        easy_win: { min: 0.1, max: 0.4 },
        win: { min: 0.3, max: 0.7 },
        close_win: { min: 0.6, max: 1.0 },
        stalemate: { min: 0.8, max: 1.2 },
        close_loss: { min: 1.0, max: 1.5 },
        loss: { min: 1.3, max: 2.0 },
        destroyed: { min: 2.0, max: 5.0 },
      };
      const mult = multipliers[result];
      const estLow = Math.round(myTotal * mult.min);
      const estHigh = Math.round(myTotal * mult.max);

      output.innerHTML = `
        <div style="margin-top:8px;padding:10px;background:${C.bg};border-radius:6px;">
          <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;margin-bottom:4px;">Estimated Opponent Stats</div>
          <div style="font-size:16px;font-weight:700;color:${C.amber};">${estLow.toLocaleString()} — ${estHigh.toLocaleString()}</div>
          <div style="font-size:9px;color:${C.text3};margin-top:4px;">
            Based on your total (${myTotal.toLocaleString()}) × ${mult.min}–${mult.max} multiplier.<br>
            This is a rough estimate — actual stats depend on many factors.
          </div>
        </div>
      `;
    });
  }

  // ── Tab: Friends List ──
  async function renderFriends(body) {
    body.innerHTML = `<div class="tsa-loading"><div class="tsa-spinner"></div>Loading friends…</div>`;

    let friendsData = null;
    try {
      friendsData = await apiCall('user', 'profile');
    } catch(e) {}

    if (!friendsData || !friendsData.friends) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">👥</div>Could not load friends list.</div>`;
      return;
    }

    const friendIds = Object.keys(friendsData.friends || {});

    let html = `<div class="tsa-section">👥 Friends (${friendIds.length})</div>`;

    if (friendIds.length === 0) {
      html += `<div class="tsa-stock" style="text-align:center;padding:16px;color:${C.text3};">No friends yet.</div>`;
    } else {
      // Show friend IDs with links — checking online status requires individual API calls
      html += `<div style="font-size:9px;color:${C.text3};margin-bottom:6px;">Tap a friend to view their profile.</div>`;
      for (const id of friendIds.slice(0, 50)) {
        const name = friendsData.friends[id] || `Player #${id}`;
        html += `<div class="tsa-stock" style="padding:6px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <a href="https://www.torn.com/profiles.php?XID=${id}" target="_blank" style="font-size:11px;font-weight:600;color:${C.link};text-decoration:none;">${name}</a>
            <div style="display:flex;gap:4px;">
              <a href="https://www.torn.com/messages.php#/p=compose&XID=${id}" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.amber};font-size:9px;padding:2px 6px;">✉️</a>
              <a href="https://www.torn.com/loader.php?sid=attack&user2ID=${id}" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.red};font-size:9px;padding:2px 6px;">⚔️</a>
            </div>
          </div>
        </div>`;
      }
      if (friendIds.length > 50) {
        html += `<div style="font-size:10px;color:${C.text3};text-align:center;margin-top:6px;">Showing 50 of ${friendIds.length}</div>`;
      }
    }

    html += `<div style="text-align:center;margin-top:10px;">
      <a href="https://www.torn.com/friendlist.php" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Open Friend List →</a>
    </div>`;

    body.innerHTML = html;
  }

  // ── Tab: Bazaar Deals Scanner ──
  async function renderBazaarDeals(body) {
    body.innerHTML = `<div class="tsa-stock" style="padding:12px;">
      <div style="font-size:12px;font-weight:700;color:${C.text};margin-bottom:6px;">🔍 Bazaar Deal Finder</div>
      <div style="font-size:10px;color:${C.text3};line-height:1.5;margin-bottom:8px;">
        Enter a player ID to scan their bazaar for items listed below market value.
      </div>
      <div style="display:flex;gap:6px;">
        <input type="text" class="tsa-input" id="tsa-deal-pid" placeholder="Player ID" style="padding:6px 8px;font-size:11px;flex:1;" />
        <button class="tsa-btn" id="tsa-deal-scan">Scan</button>
      </div>
      <div id="tsa-deal-results" style="margin-top:8px;"></div>
    </div>
    <div class="tsa-section">💡 Tips</div>
    <div class="tsa-stock" style="padding:10px 12px;font-size:10px;color:${C.text3};line-height:1.5;">
      • Visit bazaars from the <a href="https://www.torn.com/page.php?sid=ItemMarket#/market/view=bazaar" target="_blank" style="color:${C.link};">Bazaar Directory</a><br>
      • Look for items priced below their market value<br>
      • Common deals: travel items, drugs, temporary items<br>
      • Player IDs are in their profile URL
    </div>`;

    const catalog = await getShopItemCatalog();

    $('#tsa-deal-scan')?.addEventListener('click', async () => {
      const pid = ($('#tsa-deal-pid') || {}).value.trim();
      const results = $('#tsa-deal-results');
      if (!pid || !results) return;

      results.innerHTML = `<div style="font-size:10px;color:${C.text3};">⏳ Scanning bazaar...</div>`;

      try {
        const key = GM_getValue('tsa_apikey', '');
        const data = await new Promise((resolve, reject) => {
          GM_xmlhttpRequest({
            method: 'GET',
            url: `https://api.torn.com/user/${pid}?selections=bazaar&key=${key}`,
            onload(r) {
              try { resolve(JSON.parse(r.responseText)); } catch(e) { reject(e); }
            },
            onerror: reject,
          });
        });

        if (data.error) {
          results.innerHTML = `<div style="color:${C.red};font-size:10px;">API Error: ${data.error.error || JSON.stringify(data.error)}</div>`;
          return;
        }

        const bazaar = data.bazaar ? Object.values(data.bazaar) : [];
        if (bazaar.length === 0) {
          results.innerHTML = `<div style="font-size:10px;color:${C.text3};">No bazaar listings found for this player.</div>`;
          return;
        }

        // Find deals — items priced below market value
        const deals = [];
        for (const item of bazaar) {
          const catalogItem = catalog ? findItemByName(catalog, item.name) : null;
          const mv = catalogItem ? catalogItem.market_value : (item.market_price || 0);
          if (mv > 0 && item.price < mv) {
            const saving = mv - item.price;
            const savingPct = ((saving / mv) * 100).toFixed(0);
            deals.push({ ...item, mv, saving, savingPct });
          }
        }
        deals.sort((a, b) => b.saving - a.saving);

        let rhtml = `<div style="font-size:10px;font-weight:700;color:${C.text};margin-bottom:4px;">${bazaar.length} listings · ${deals.length} deals found</div>`;

        if (deals.length === 0) {
          rhtml += `<div style="font-size:10px;color:${C.text3};">No items below market value.</div>`;
        }

        for (const d of deals.slice(0, 20)) {
          rhtml += `<div class="tsa-stock" style="padding:6px 10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <span style="font-size:11px;font-weight:600;color:${C.text};">${d.name}</span>
                ${d.quantity > 1 ? `<span style="font-size:9px;color:${C.text3};"> x${d.quantity}</span>` : ''}
              </div>
              <span style="font-size:10px;font-weight:700;color:${C.green};">-${d.savingPct}%</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:10px;margin-top:2px;">
              <span style="color:${C.amber};">Listed: ${fmt(d.price)}</span>
              <span style="color:${C.text3};">Market: ${fmt(d.mv)}</span>
              <span style="color:${C.green};">Save: ${fmt(d.saving)}</span>
            </div>
          </div>`;
        }

        results.innerHTML = rhtml;
      } catch(e) {
        results.innerHTML = `<div style="color:${C.red};font-size:10px;">Error scanning bazaar.</div>`;
      }
    });
  }

  // ── Tab: Market ──
  let cachedItemCatalog = null;
  let itemCatalogLoading = false;

  async function fetchItemCatalog() {
    if (cachedItemCatalog) return cachedItemCatalog;
    if (itemCatalogLoading) return null;
    itemCatalogLoading = true;
    try {
      // torn?selections=items returns { items: { "1": { name, type, market_value, ... } } }
      // This is globally cached by Torn so it's light on rate limits
      const data = await apiCall('torn', 'items');
      if (data && data.items) {
        cachedItemCatalog = data.items;
        itemCatalogLoading = false;
        return data.items;
      }
    } catch(e) {}
    itemCatalogLoading = false;
    return null;
  }

  async function fetchMarketListings(itemId) {
    const key = GM_getValue('tsa_apikey', '');
    if (!key) return { _err: 'No API key set' };
    const url = `https://api.torn.com/market/${itemId}?selections=itemmarket&key=${key}`;
    try {
      return await new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: 'GET',
          url,
          onload(r) {
            try {
              const d = JSON.parse(r.responseText);
              // Return the data even if it has an error field — we'll handle it in the UI
              resolve(d);
            } catch(e) { resolve({ _err: 'Failed to parse response' }); }
          },
          onerror(e) { resolve({ _err: 'Network error' }); },
        });
      });
    } catch(e) { return { _err: String(e) }; }
  }

  async function fetchUserBazaar() {
    try {
      const data = await apiCall('user', 'bazaar');
      return data && data.bazaar ? data.bazaar : null;
    } catch(e) { return null; }
  }

  let marketSearchQuery = '';
  let marketSearchResults = [];

  async function renderMarketSearch(body) {
    const items = await fetchItemCatalog();
    if (!items) {
      body.innerHTML = `<div class="tsa-loading"><div class="tsa-spinner"></div>Loading item catalog…</div>`;
      // Retry after a moment
      setTimeout(() => renderMarketSearch(body), 2000);
      return;
    }

    let html = '';

    // Search bar
    html += `<div class="tsa-stock" style="padding:10px 12px;">
      <input type="text" class="tsa-input" id="tsa-market-search" placeholder="Search items by name…" value="${marketSearchQuery}" style="padding:8px 10px;font-size:12px;width:100%;box-sizing:border-box;" />
    </div>`;

    // Results
    if (marketSearchQuery.trim().length >= 2) {
      const q = marketSearchQuery.trim().toLowerCase();
      const results = [];
      for (const [id, item] of Object.entries(items)) {
        if (item.name && item.name.toLowerCase().includes(q)) {
          results.push({ id: parseInt(id), ...item });
        }
      }
      results.sort((a, b) => (b.market_value || 0) - (a.market_value || 0));

      html += `<div class="tsa-section">🔎 Results (${results.length})</div>`;
      if (results.length === 0) {
        html += `<div class="tsa-stock" style="text-align:center;padding:16px;color:${C.text3};">No items found.</div>`;
      }
      for (const item of results.slice(0, 30)) {
        html += marketItemCard(item);
      }
      if (results.length > 30) {
        html += `<div style="font-size:10px;color:${C.text3};text-align:center;margin-top:6px;">Showing 30 of ${results.length} — refine your search.</div>`;
      }
    } else {
      // Quick category links
      html += `<div class="tsa-section">📂 Quick Categories</div>`;
      const cats = [
        { label: 'Flowers',    icon: '🌸', types: ['Flower'] },
        { label: 'Plushies',   icon: '🧸', types: ['Plushie'] },
        { label: 'Drugs',      icon: '💊', types: ['Drug'] },
        { label: 'Boosters',   icon: '⚡', types: ['Booster'] },
        { label: 'Melee',      icon: '🗡️', types: ['Melee'] },
        { label: 'Primary',    icon: '🔫', types: ['Primary'] },
        { label: 'Temporary',  icon: '💣', types: ['Temporary'] },
        { label: 'Armor',      icon: '🛡️', types: ['Armor'] },
      ];
      html += `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">`;
      for (const cat of cats) {
        html += `<button class="tsa-cat-btn" data-cat="${cat.types[0]}" style="background:${C.bg2};border:1px solid ${C.border};border-radius:6px;padding:8px 4px;text-align:center;cursor:pointer;transition:all 0.15s;">
          <div style="font-size:14px;line-height:1;">${cat.icon}</div>
          <div style="font-size:9px;font-weight:600;color:${C.text3};margin-top:3px;">${cat.label}</div>
        </button>`;
      }
      html += `</div>`;

      html += `<div style="font-size:10px;color:${C.text3};margin-top:12px;text-align:center;">
        Type at least 2 characters to search, or tap a category.
      </div>`;
    }

    body.innerHTML = html;
    bindMarketCardEvents();

    // Events
    let timer = null;
    $('#tsa-market-search')?.addEventListener('input', (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        marketSearchQuery = e.target.value;
        renderMarketSearch(body);
      }, 400);
    });

    // Category buttons
    $$('.tsa-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat;
        // Find items of this type
        const catItems = [];
        for (const [id, item] of Object.entries(items)) {
          if (item.type === cat) {
            catItems.push({ id: parseInt(id), ...item });
          }
        }
        catItems.sort((a, b) => (b.market_value || 0) - (a.market_value || 0));

        let catHtml = `<div class="tsa-stock" style="padding:10px 12px;">
          <input type="text" class="tsa-input" id="tsa-market-search" placeholder="Search items by name…" value="" style="padding:8px 10px;font-size:12px;width:100%;box-sizing:border-box;" />
        </div>`;
        catHtml += `<div class="tsa-section">${cat} (${catItems.length})</div>`;
        for (const item of catItems) {
          catHtml += marketItemCard(item);
        }
        catHtml += `<div style="text-align:center;margin-top:8px;">
          <button class="tsa-btn-ghost" id="tsa-market-back">← Back to Search</button>
        </div>`;
        body.innerHTML = catHtml;
        bindMarketCardEvents();

        $('#tsa-market-back')?.addEventListener('click', () => {
          marketSearchQuery = '';
          renderMarketSearch(body);
        });
        let t2 = null;
        $('#tsa-market-search')?.addEventListener('input', (e) => {
          clearTimeout(t2);
          t2 = setTimeout(() => {
            marketSearchQuery = e.target.value;
            renderMarketSearch(body);
          }, 400);
        });
      });
    });
  }

  function marketItemCard(item) {
    const mv = item.market_value || 0;
    const buyPrice = item.buy_price || 0;
    const sellPrice = item.sell_price || 0;
    const typeColors = {
      Flower: '#e91e63', Plushie: '#9c27b0', Drug: '#f44336', Booster: '#ff9800',
      Melee: '#607d8b', Primary: '#455a64', Secondary: '#546e7a', Temporary: '#ff5722',
      Armor: '#3f51b5', Medical: '#4caf50', Alcohol: '#795548', Candy: '#e91e63',
      Supply: '#9e9e9e', Special: '#ffd700', Jewelry: '#ffc107', Virus: '#f44336',
    };
    const typeColor = typeColors[item.type] || C.text3;

    return `<div class="tsa-stock tsa-market-card" data-item-id="${item.id}" style="padding:8px 12px;cursor:pointer;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <span style="font-size:12px;font-weight:600;color:${C.text};">${item.name}</span>
          <span style="font-size:9px;color:${typeColor};margin-left:6px;font-weight:600;">${item.type || ''}</span>
        </div>
        <span style="font-size:12px;font-weight:700;color:${C.green};">${mv > 0 ? fmt(mv) : '—'}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px 10px;margin-top:3px;font-size:10px;">
        ${buyPrice > 0 ? `<span style="color:${C.text3};">🏪 Store: <strong style="color:${C.amber};">${fmt(buyPrice)}</strong></span>` : `<span style="color:${C.text3};">🏪 Not in stores</span>`}
        ${sellPrice > 0 ? `<span style="color:${C.text3};">Sells for: ${fmt(sellPrice)}</span>` : ''}
        ${(() => {
          // Check if available in a travel destination
          for (const dest of DESTINATIONS) {
            const travelItem = dest.items.find(i => i.name.toLowerCase() === item.name.toLowerCase());
            if (travelItem) return `<span style="color:${C.link};">✈️ ${dest.name}: <strong>${fmt(travelItem.buy)}</strong></span>`;
          }
          return '';
        })()}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
        <span style="font-size:9px;color:${C.text3};">▶ Tap for live market listings</span>
        <a href="https://www.torn.com/page.php?sid=ItemMarket#/market/view=search&itemID=${item.id}" target="_blank" class="tsa-pill tsa-market-link" style="text-decoration:none;color:${C.link};font-size:9px;padding:2px 8px;">Open Market</a>
      </div>
      <div class="tsa-listings-detail" data-listings-for="${item.id}" style="display:none;margin-top:6px;padding-top:6px;border-top:1px solid ${C.border};"></div>
    </div>`;
  }

  // Event delegation — bind once on document, works for any cards rendered at any time
  let marketDelegationBound = false;
  function bindMarketCardEvents() {
    if (marketDelegationBound) return;
    marketDelegationBound = true;

    document.addEventListener('click', async (e) => {
      // Ignore if clicking a link
      if (e.target.tagName === 'A' || e.target.closest('a')) return;

      const card = e.target.closest('.tsa-market-card');
      if (!card) return;

      const itemId = card.dataset.itemId;
      if (!itemId) return;

      const detail = card.querySelector('[data-listings-for="' + itemId + '"]');
      if (!detail) return;

      e.preventDefault();
      e.stopPropagation();

      // Toggle
      if (detail.style.display === 'block') {
        detail.style.display = 'none';
        return;
      }

      detail.style.display = 'block';
      detail.innerHTML = `<div style="font-size:10px;color:${C.text3};padding:4px 0;">⏳ Fetching live listings…</div>`;

      try {
        const data = await fetchMarketListings(itemId);
        if (!data || data._err) {
          detail.innerHTML = `<div style="font-size:10px;color:${C.red};padding:4px 0;">Error: ${data?._err || 'Unknown'}</div>`;
          return;
        }
        if (data.error) {
          detail.innerHTML = `<div style="font-size:10px;color:${C.red};padding:4px 0;">API: ${data.error.error || JSON.stringify(data.error)}</div>`;
          return;
        }

        let lhtml = '';

        // Item Market listings
        const imListings = data.itemmarket ? (Array.isArray(data.itemmarket) ? data.itemmarket : Object.values(data.itemmarket)) : [];
        if (imListings.length > 0) {
          imListings.sort((a, b) => (a.cost || 0) - (b.cost || 0));
          const cheapest = imListings[0].cost || 0;
          lhtml += `<div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;margin-bottom:4px;">
            📊 Item Market — ${imListings.length} listing${imListings.length !== 1 ? 's' : ''}
          </div>`;
          for (const l of imListings.slice(0, 5)) {
            const isCheapest = l.cost === cheapest;
            lhtml += `<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 0;${isCheapest ? 'font-weight:700;' : ''}">
              <span style="font-size:10px;color:${C.text3};">${l.quantity || 1}x</span>
              <span style="font-size:11px;color:${isCheapest ? C.green : C.text};">${fmt(l.cost || 0)}</span>
            </div>`;
          }
          if (imListings.length > 5) {
            lhtml += `<div style="font-size:9px;color:${C.text3};margin-top:2px;">+ ${imListings.length - 5} more on market</div>`;
          }
        } else {
          lhtml += `<div style="font-size:10px;color:${C.text3};padding:2px 0;">📊 No item market listings</div>`;
        }

        // Bazaar listings
        const bzListings = data.bazaar ? (Array.isArray(data.bazaar) ? data.bazaar : Object.values(data.bazaar)) : [];
        if (bzListings.length > 0) {
          bzListings.sort((a, b) => (a.cost || 0) - (b.cost || 0));
          lhtml += `<div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;margin:6px 0 4px;">
            🏪 Bazaar — ${bzListings.length} listing${bzListings.length !== 1 ? 's' : ''}
          </div>`;
          for (const l of bzListings.slice(0, 3)) {
            lhtml += `<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 0;">
              <span style="font-size:10px;color:${C.text3};">${l.quantity || 1}x</span>
              <span style="font-size:11px;color:${C.amber};">${fmt(l.cost || 0)}</span>
            </div>`;
          }
          if (bzListings.length > 3) {
            lhtml += `<div style="font-size:9px;color:${C.text3};margin-top:2px;">+ ${bzListings.length - 3} more in bazaars</div>`;
          }
        }

        if (imListings.length === 0 && bzListings.length === 0) {
          lhtml = `<div style="font-size:10px;color:${C.text3};padding:4px 0;">No listings found on market or bazaars.</div>`;
        }

        detail.innerHTML = lhtml;
      } catch (err) {
        detail.innerHTML = `<div style="font-size:10px;color:${C.red};padding:4px 0;">Error fetching listings.</div>`;
      }
    });
  }

  async function renderMarketPopular(body) {
    body.innerHTML = `<div class="tsa-loading"><div class="tsa-spinner"></div>Loading…</div>`;
    const items = await fetchItemCatalog();
    if (!items) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">📦</div>Could not load item catalog.</div>`;
      return;
    }

    // Build popular trading items list
    const popular = {
      'Travel Items': [],
      'Drugs': [],
      'Boosters': [],
      'Medical': [],
      'Temporary': [],
    };

    for (const [id, item] of Object.entries(items)) {
      const mv = item.market_value || 0;
      if (mv <= 0) continue;
      const entry = { id: parseInt(id), ...item };
      if (item.type === 'Drug') popular['Drugs'].push(entry);
      else if (item.type === 'Booster') popular['Boosters'].push(entry);
      else if (item.type === 'Medical') popular['Medical'].push(entry);
      else if (item.type === 'Temporary') popular['Temporary'].push(entry);
      else if (item.type === 'Flower' || item.type === 'Plushie') popular['Travel Items'].push(entry);
    }

    let html = '';

    for (const [cat, catItems] of Object.entries(popular)) {
      if (catItems.length === 0) continue;
      catItems.sort((a, b) => (b.market_value || 0) - (a.market_value || 0));
      html += `<div class="tsa-section">${cat} (${catItems.length})</div>`;
      for (const item of catItems.slice(0, 10)) {
        html += marketItemCard(item);
      }
    }

    html += `<div style="text-align:center;margin-top:10px;">
      <a href="https://www.torn.com/imarket.php" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Open Item Market →</a>
    </div>`;

    body.innerHTML = html;
    bindMarketCardEvents();
  }

  async function renderMyBazaar(body) {
    body.innerHTML = `<div class="tsa-loading"><div class="tsa-spinner"></div>Loading bazaar…</div>`;

    const bazaar = await fetchUserBazaar();
    if (!bazaar || Object.keys(bazaar).length === 0) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">🏪</div>
        No bazaar listings found.<br>
        <span style="font-size:10px;color:${C.text3};">You may not have a bazaar, or it's empty.</span><br>
        <a href="https://www.torn.com/bazaar.php" target="_blank" style="color:${C.link};font-size:11px;text-decoration:none;margin-top:8px;display:inline-block;">Open Bazaar →</a>
      </div>`;
      return;
    }

    // Also fetch item catalog for market value comparison
    const items = await fetchItemCatalog();

    // bazaar returns { "ID": { ID, UID, name, type, quantity, price, market_price } }
    const listings = Object.values(bazaar);
    listings.sort((a, b) => (b.price || 0) - (a.price || 0));

    let totalValue = 0;
    let totalItems = 0;

    let html = '';

    // Summary
    for (const l of listings) {
      totalValue += (l.price || 0) * (l.quantity || 1);
      totalItems += l.quantity || 1;
    }

    html += `<div class="tsa-stock" style="border-left:3px solid ${C.amber};padding:10px 14px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:9px;font-weight:700;color:${C.text3};text-transform:uppercase;">Bazaar Value</div>
          <div style="font-size:18px;font-weight:700;color:${C.amber};margin-top:2px;">${fmt(totalValue)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:14px;font-weight:700;color:${C.text};">${listings.length}</div>
          <div style="font-size:9px;color:${C.text3};">listings (${totalItems} items)</div>
        </div>
      </div>
    </div>`;

    // Listings
    html += `<div class="tsa-section">🏪 Your Listings</div>`;
    for (const l of listings) {
      const marketVal = l.market_price || (items && items[l.ID] ? items[l.ID].market_value : 0);
      const yourPrice = l.price || 0;
      const priceDiff = marketVal > 0 ? yourPrice - marketVal : 0;
      const pricePct = marketVal > 0 ? ((priceDiff / marketVal) * 100).toFixed(0) : 0;
      const priceColor = priceDiff > 0 ? C.red : priceDiff < 0 ? C.green : C.text3;
      const priceLabel = priceDiff > 0 ? `+${pricePct}% above` : priceDiff < 0 ? `${pricePct}% below` : 'at market';

      html += `<div class="tsa-stock" style="padding:8px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span style="font-size:12px;font-weight:600;color:${C.text};">${l.name || 'Item'}</span>
            ${l.quantity > 1 ? `<span style="font-size:10px;color:${C.text3};margin-left:4px;">x${l.quantity}</span>` : ''}
          </div>
          <span style="font-size:12px;font-weight:700;color:${C.amber};">${fmt(yourPrice)}</span>
        </div>
        ${marketVal > 0 ? `<div style="display:flex;justify-content:space-between;margin-top:3px;font-size:10px;">
          <span style="color:${C.text3};">Market: ${fmt(marketVal)}</span>
          <span style="color:${priceColor};font-weight:600;">${priceLabel}</span>
        </div>` : ''}
      </div>`;
    }

    html += `<div style="text-align:center;margin-top:10px;">
      <a href="https://www.torn.com/bazaar.php" target="_blank" class="tsa-pill" style="text-decoration:none;color:${C.link};font-size:10px;padding:4px 10px;">Open Bazaar →</a>
    </div>`;

    body.innerHTML = html;
  }

  function renderSettings(body) {
    const key = GM_getValue('tsa_apikey', '');
    body.innerHTML = `
      <div class="tsa-section">🔑 API Key</div>
      <div class="tsa-stock">
        <p style="color:#889;font-size:12px;margin:0 0 12px;line-height:1.5;">
          Enter your Torn API key below. You need at least <strong>Limited</strong> access level.
          Your key stays in your browser — it's never sent anywhere except the official Torn API.
        </p>
        <div class="tsa-field">
          <label>API Key</label>
          <input type="password" class="tsa-input" id="tsa-key-input" value="${key}" placeholder="Paste your key here…" />
        </div>
        <div style="display:flex;gap:8px;">
          <button class="tsa-btn" id="tsa-save-key">Save & Load</button>
          <button class="tsa-btn-ghost" id="tsa-show-key">👁 Show</button>
          <a class="tsa-btn-ghost" href="https://www.torn.com/preferences.php#tab=api" target="_blank" style="text-decoration:none;">Get key →</a>
        </div>
      </div>

      <div class="tsa-section">💾 Export / Import</div>
      <div class="tsa-stock">
        <p style="color:#889;font-size:12px;margin:0 0 10px;line-height:1.5;">
          Back up your settings, alerts, price history & tracked applications, or restore them on another browser.
        </p>
        <div style="display:flex;gap:8px;">
          <button class="tsa-btn" id="tsa-export">Export Settings</button>
          <button class="tsa-btn-ghost" id="tsa-import">Import Settings</button>
        </div>
        <input type="file" id="tsa-import-file" accept=".json" style="display:none;" />
        <div id="tsa-import-status" style="margin-top:8px;font-size:11px;color:${C.text3};"></div>
      </div>

      <div class="tsa-section">🎨 Layout</div>
      <div class="tsa-stock" style="padding:12px;">
        <div style="font-size:10px;color:${C.text3};margin-bottom:8px;">Toggle tabs and features on or off.</div>
        ${(() => {
          const layout = getLayout();
          const allTabs = [
            { id: 'dashboard', label: 'Home' },
            { id: 'stocks',    label: 'Stocks' },
            { id: 'jobs',      label: 'Jobs' },
            { id: 'travel',    label: 'Travel' },
            { id: 'targets',   label: 'Targets' },
            { id: 'market',    label: 'Market' },
          ];
          return allTabs.map(t => `
            <div class="tsa-toggle-row">
              <span style="font-size:11px;color:${C.text};">${t.label}</span>
              <div class="tsa-toggle ${layout.tabs.includes(t.id) ? 'on' : ''}" data-tab-toggle="${t.id}"></div>
            </div>
          `).join('');
        })()}
        <div class="tsa-toggle-row" style="margin-top:8px;padding-top:8px;border-top:1px solid ${C.border};">
          <span style="font-size:11px;color:${C.text};">Compact mode</span>
          <div class="tsa-toggle ${getLayout().compact ? 'on' : ''}" id="tsa-toggle-compact"></div>
        </div>
      </div>

      <div class="tsa-section">📜 API Key & Data Usage (ToS)</div>
      <div class="tsa-stock">
        <p style="color:#889;font-size:12px;margin:0;line-height:1.7;">
          <strong style="color:#ddd;">How your API key is used</strong><br>
          Your key is sent <strong>only</strong> to <code style="color:${C.green};font-size:11px;">api.torn.com</code> to fetch your player data
          (stocks, bars, networth, profile, work stats, education, attacks, events, merits, honors, friends, bazaar).
          <br><br>
          <strong style="color:#ddd;">Data storage</strong><br>
          Your API key and settings are stored <strong>locally in your browser</strong> using Tampermonkey/Userscripts storage (GM_getValue/GM_setValue).
          Nothing is stored on any external server.
          <br><br>
          <strong style="color:#ddd;">Data sharing</strong><br>
          Tornkit does <strong>not</strong> share, transmit, or send your API key or any personal data to any third party, server, or service.
          The only outbound requests are to <code style="color:${C.green};font-size:11px;">api.torn.com</code> (Torn's official API) and optionally
          <code style="color:${C.green};font-size:11px;">oran.pw</code> / <code style="color:${C.green};font-size:11px;">raw.githubusercontent.com</code> for the Baldr's targets list.
          <br><br>
          <strong style="color:#ddd;">Required access level</strong><br>
          Minimum: <strong>Limited</strong>. Full access unlocks all features (attacks, events, merits, honors).
          <br><br>
          <strong style="color:#ddd;">Read-only</strong><br>
          This script only <strong>reads</strong> data via the API. It never performs any in-game actions
          (no attacking, no buying, no selling, no trading, no travelling).
          <br><br>
          <em style="color:${C.text3};font-size:11px;">
            Compliant with <a href="https://www.torn.com/api.html" target="_blank" style="color:${C.link};">Torn API Terms of Service</a>.
            Open source under MIT license.
          </em>
        </p>
      </div>

      <div class="tsa-section">ℹ️ About</div>
      <div class="tsa-stock">
        <p style="color:#889;font-size:12px;margin:0;line-height:1.6;">
          <strong style="color:#ddd;">Tornkit</strong> v${typeof GM_info !== 'undefined' ? GM_info.script.version : '4.0.5'}<br>
          Free & open source. No paywall, no external servers.<br>
          <a href="https://github.com/BDeclan/Torn-Stock-Investment-Advisor-Claude" target="_blank" style="color:${C.link};">GitHub →</a>
        </p>
      </div>

      <div class="tsa-section">🏅 Benefit tiers</div>
      <div class="tsa-stock">
        <p style="color:#889;font-size:12px;margin:0 0 10px;line-height:1.5;">
          Stocks are ranked S → D by estimated monthly benefit value.
        </p>
        ${Object.entries(BENEFIT_VALUES).sort((a, b) => b[1].monthly - a[1].monthly).map(([id, v]) => {
          const c = TIER_COLORS[v.tier];
          const stock = cachedAnalysis ? cachedAnalysis.opportunities.find(o => o.id === parseInt(id)) : null;
          return `<div class="tsa-meta-item" style="padding:4px 0;">
            <span class="k" style="display:flex;align-items:center;gap:6px;">
              <span class="tsa-tier" style="background:${c}18;color:${c};">${v.tier}</span>
              ${stock ? stock.acronym : '???'}
            </span>
            <span class="v amber">${fmt(v.monthly)}/mo</span>
          </div>`;
        }).join('')}
      </div>
    `;

    $('#tsa-save-key').addEventListener('click', () => {
      const val = $('#tsa-key-input').value.trim();
      GM_setValue('tsa_apikey', val);
      if (val) {
        currentSection = 'stocks';
        $$('#tsa-primary-tabs .tsa-tab').forEach(t => t.classList.remove('active'));
        $$('#tsa-primary-tabs .tsa-tab').forEach(t => { if (t.dataset.section === 'stocks') t.classList.add('active'); });
        loadData();
      }
    });

    $('#tsa-show-key').addEventListener('click', () => {
      const inp = $('#tsa-key-input');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    // Export
    $('#tsa-export')?.addEventListener('click', () => {
      const exportKeys = ['tsa_apikey', 'tsa_stock_alerts', 'tsa_applications', 'tsa_stock_price_history', 'tsa_networth_history'];
      const data = {};
      for (const k of exportKeys) {
        const v = GM_getValue(k, null);
        if (v !== null) data[k] = v;
      }
      data._exported = new Date().toISOString();
      data._version = '2.1.0';
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tornkit-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      const status = $('#tsa-import-status');
      if (status) status.innerHTML = `<span style="color:${C.green};">✓ Exported successfully</span>`;
    });

    // Import
    const importBtn = $('#tsa-import');
    const importFile = $('#tsa-import-file');
    importBtn?.addEventListener('click', () => importFile?.click());
    importFile?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          const validKeys = ['tsa_apikey', 'tsa_stock_alerts', 'tsa_applications', 'tsa_stock_price_history', 'tsa_networth_history'];
          let count = 0;
          for (const k of validKeys) {
            if (data[k] !== undefined) {
              GM_setValue(k, data[k]);
              count++;
            }
          }
          const status = $('#tsa-import-status');
          if (status) status.innerHTML = `<span style="color:${C.green};">✓ Imported ${count} settings. Reloading data...</span>`;
          setTimeout(() => loadData(), 500);
        } catch (err) {
          const status = $('#tsa-import-status');
          if (status) status.innerHTML = `<span style="color:${C.red};">✗ Invalid file format</span>`;
        }
      };
      reader.readAsText(file);
    });

    // Layout toggles
    $$('[data-tab-toggle]').forEach(toggle => {
      toggle.addEventListener('click', () => {
        const tabId = toggle.dataset.tabToggle;
        const layout = getLayout();
        if (layout.tabs.includes(tabId)) {
          layout.tabs = layout.tabs.filter(t => t !== tabId);
          toggle.classList.remove('on');
        } else {
          layout.tabs.push(tabId);
          toggle.classList.add('on');
        }
        saveLayout(layout);
        applyLayout();
      });
    });

    // Compact mode toggle
    $('#tsa-toggle-compact')?.addEventListener('click', () => {
      const layout = getLayout();
      layout.compact = !layout.compact;
      saveLayout(layout);
      applyLayout();
      const el = $('#tsa-toggle-compact');
      if (el) el.classList.toggle('on');
    });
  }

  // ── Init ──
  // ── Floating Timer Bar ──
  function createTimerBar() {
    if (document.getElementById('tsa-timer-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'tsa-timer-bar';
    document.body.appendChild(bar);
  }

  function updateTimerBar() {
    const bar = document.getElementById('tsa-timer-bar');
    if (!bar || !cachedBars) return;

    const segments = [
      { label: 'E', data: cachedBars.energy, color: C.green },
      { label: 'N', data: cachedBars.nerve,  color: C.red },
      { label: 'H', data: cachedBars.happy,  color: C.amber },
      { label: 'L', data: cachedBars.life,   color: C.link },
    ];

    bar.innerHTML = segments.map(s => {
      if (!s.data) return '';
      const pct = Math.min((s.data.current / (s.data.maximum || 1)) * 100, 100);
      const full = s.data.current >= s.data.maximum;
      return `<div class="tsa-timer-seg" style="flex:1;background:${full ? s.color : s.color + '30'};">
        <div style="height:100%;width:${pct}%;background:${s.color};"></div>
        <span class="tsa-timer-label">${s.label}: ${s.data.current}/${s.data.maximum}</span>
      </div>`;
    }).join('');
  }

  // ── Shop Page Market Value Overlay ──
  // Injects market values on Torn's shop pages, item pages, and inventory
  let shopOverlayApplied = false;
  let shopItemCatalog = null;

  async function getShopItemCatalog() {
    if (shopItemCatalog) return shopItemCatalog;
    // Try the main cached catalog first
    if (cachedItemCatalog) { shopItemCatalog = cachedItemCatalog; return shopItemCatalog; }
    // Fetch it
    const key = GM_getValue('tsa_apikey', '');
    if (!key) return null;
    try {
      const data = await new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: 'GET',
          url: `https://api.torn.com/torn/?selections=items&key=${key}`,
          onload(r) {
            try { resolve(JSON.parse(r.responseText)); } catch(e) { reject(e); }
          },
          onerror: reject,
        });
      });
      if (data && data.items) {
        shopItemCatalog = data.items;
        cachedItemCatalog = data.items;
        return shopItemCatalog;
      }
    } catch(e) {}
    return null;
  }

  function findItemByName(catalog, name) {
    if (!catalog || !name) return null;
    const clean = name.trim().toLowerCase();
    for (const [id, item] of Object.entries(catalog)) {
      if (item.name && item.name.toLowerCase() === clean) {
        return { id, ...item };
      }
    }
    return null;
  }

  function hasBadge(el) {
    if (el.querySelector('.tsa-market-badge')) return true;
    let parent = el.parentElement;
    while (parent && parent !== document.body) {
      if (parent.querySelector('.tsa-market-badge')) return true;
      if (parent.dataset.tsaOverlay) return true;
      parent = parent.parentElement;
    }
    return false;
  }

  function addShopBadge(el, item, nameEl) {
    if (hasBadge(el)) return;
    el.dataset.tsaOverlay = '1';

    const priceMatch = el.textContent.match(/\$[\d,]+/);
    const buyPrice = priceMatch ? parseInt(priceMatch[0].replace(/[$,]/g, '')) : 0;
    const profit = buyPrice > 0 ? item.market_value - buyPrice : item.market_value;
    const isProfit = profit > 0;

    let profitHourStr = '';
    for (const dest of DESTINATIONS) {
      const tItem = dest.items.find(i => i.name.toLowerCase() === (item.name || '').toLowerCase());
      if (tItem) {
        const roundTrip = dest.air * 2;
        if (roundTrip > 0 && profit > 0) {
          const perHour = Math.round((profit * 5) / roundTrip * 60);
          profitHourStr = ` · ~${fmt(perHour)}/hr`;
        }
        break;
      }
    }

    const badge = document.createElement('span');
    badge.className = 'tsa-market-badge';
    badge.style.cssText = `display:inline-block;margin-left:6px;font-size:11px;font-weight:700;color:${isProfit ? '#7cc833' : '#d43333'};white-space:nowrap;`;
    badge.textContent = `(${fmt(item.market_value)})`;
    badge.title = `Market: ${fmt(item.market_value)} · Profit: ${isProfit ? '+' : ''}${fmt(profit)}${profitHourStr}`;

    const target = nameEl || el;
    target.appendChild(badge);
  }

  async function processShopItems() {
    const catalog = await getShopItemCatalog();
    if (!catalog) return;

    // Broad selectors — catch items across all Torn shop pages, inventory, item pages
    const selectors = [
      '.items-cont li',
      '[class*="itemsList"] li',
      '.buy-items-wrap li',
      '.buy-items li',
      '.shop-item',
      '[class*="shopItem"]',
      '[class*="item-wrap"]',
      '[class*="itemWrap"]',
      '.item-info-wrap',
      '.clearfix.item-cont',
      '[class*="stockItem"]',
    ];

    for (const sel of selectors) {
      document.querySelectorAll(sel).forEach(el => {
        if (el.dataset.tsaOverlay) return;
        if (hasBadge(el)) { el.dataset.tsaOverlay = '1'; return; }

        // Find the item name — try common Torn element patterns
        const nameEl = el.querySelector('[class*="name"]:not([class*="user"]):not([class*="Name"]), .t-overflow, .bold, b, strong, .title-wrap span:first-child');
        if (!nameEl) return;

        // Clean the name — remove quantity suffixes, prices, extra whitespace
        let name = nameEl.textContent.trim()
          .replace(/\s*x\d+$/i, '')     // "Bond Paper x3" → "Bond Paper"
          .replace(/\$[\d,]+/g, '')      // Remove prices
          .replace(/\(\$[\d,]+\)/g, '')  // Remove ($854)
          .trim();
        if (!name || name.length < 2 || name.length > 60) return;

        const item = findItemByName(catalog, name);
        if (!item || !item.market_value || item.market_value <= 0) return;

        addShopBadge(el, item, nameEl);
      });
    }
  }

  async function applyShopOverlay() {
    // Run immediately
    await processShopItems();

    if (!shopOverlayApplied) {
      shopOverlayApplied = true;

      // MutationObserver to catch dynamically loaded content (new items appearing)
      const observer = new MutationObserver(() => {
        processShopItems();
      });
      observer.observe(document.body, { childList: true, subtree: true });

      // Watch for Torn's AJAX page navigation (URL changes without full reload)
      let lastUrl = location.href;
      setInterval(() => {
        if (location.href !== lastUrl) {
          lastUrl = location.href;
          // Clear old badges on page change — new content will get fresh ones
          document.querySelectorAll('[data-tsa-overlay]').forEach(el => delete el.dataset.tsaOverlay);
          document.querySelectorAll('.tsa-market-badge').forEach(el => el.remove());
          setTimeout(processShopItems, 1500);
          setTimeout(processShopItems, 4000);
        }
      }, 1000);
    }
  }

  // ── Add Listing Price Guidance ──
  // Injects market value and price suggestions on the Item Market "Add Listing" page
  let listingOverlayApplied = false;

  async function applyListingOverlay() {
    const catalog = await getShopItemCatalog();
    if (!catalog) return;

    const processListings = () => {
      // Strategy: find every input on the page that could be a price field,
      // then walk up the DOM to find the item's row and name.
      // Strategy: scan the entire page for item rows on the Add Listing page.
      // Walk ALL elements looking for rows that have both a name and input fields.

      // Torn's Add Listing uses:
      //   Row: <div class="itemRow___...">
      //   Name: <span class="name___... t-overflow">
      //   Price: <input placeholder="Price" class="input-money">
      //   Qty: <input placeholder="Qty" class="input-money">

      // Strategy 1: Find price inputs by placeholder, then walk up to find the row and name
      document.querySelectorAll('input[placeholder="Price"]').forEach(priceInput => {
        if (priceInput.dataset.tsaPriceTagged) return;

        // Walk up to find the row container
        let row = priceInput.parentElement;
        for (let i = 0; i < 10 && row; i++) {
          if (row.querySelector('[class*="name"]')) break;
          row = row.parentElement;
        }
        if (!row || row.dataset.tsaListing) return;
        if (row.closest('#tsa-panel')) return;

        // Find the item name span
        const nameEl = row.querySelector('[class*="name___"], [class*="name "], span.t-overflow, b, strong');
        if (!nameEl) return;

        let name = nameEl.textContent.trim()
          .replace(/\s*x\s*\d+$/i, '')
          .replace(/\(\$[\d,]+\)/g, '')
          .trim();
        if (!name || name.length < 2 || name.length > 60) return;

        const item = findItemByName(catalog, name);
        if (!item || !item.market_value || item.market_value <= 0) return;

        row.dataset.tsaListing = '1';
        row.dataset.tsaMv = String(item.market_value);
        priceInput.dataset.tsaPriceTagged = '1';

        const mv = item.market_value;
        const afterTax = Math.floor(mv * 0.95);

        // Add clickable MV badge after the item name
        if (!nameEl.querySelector('.tsa-listing-guide')) {
          const badge = document.createElement('span');
          badge.className = 'tsa-listing-guide';
          badge.style.cssText = 'font-size:10px;color:#7cc833;font-weight:700;cursor:pointer;font-family:Arial,sans-serif;';
          badge.textContent = ` ($${mv.toLocaleString()})`;
          badge.title = `Market: $${mv.toLocaleString()} · Net: $${afterTax.toLocaleString()}\nClick to set price`;

          badge.addEventListener('click', ((pi, v) => (e) => {
            e.preventDefault();
            e.stopPropagation();
            setInputValue(pi, v);
          })(priceInput, mv));

          nameEl.appendChild(badge);
        }
      });
    };

    function setInputValue(input, value) {
      const val = String(value);

      // Flash green to confirm
      input.style.backgroundColor = '#7cc83330';
      setTimeout(() => { input.style.backgroundColor = ''; }, 1000);

      // This exact sequence works on Torn's React inputs (confirmed via Chrome DevTools):
      // 1. Reset React's internal value tracker
      const tracker = input._valueTracker;
      if (tracker) tracker.setValue('');
      // 2. Set via native HTMLInputElement setter
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      nativeSetter.call(input, val);
      // 3. Fire input event (React listens to this)
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Add bulk action bar at the top of the listing page
    function addBulkActions() {
      if (document.getElementById('tsa-bulk-actions')) return;
      // Find the listing container — Torn's Add Listing page uses various class names
      const container = document.querySelector(
        '[class*="addListing"], [class*="listing-wrap"], [class*="market-list"], ' +
        '.items-cont, [class*="itemMarket"], [class*="content-wrapper"], ' +
        '#mainContainer .content-title ~ ul, #mainContainer .msg-info-wrap'
      );
      if (!container) return;

      const bar = document.createElement('div');
      bar.id = 'tsa-bulk-actions';
      bar.style.cssText = `
        display:flex;gap:6px;padding:8px 12px;margin:8px 0;
        background:#2a2a2a;border:1px solid #3d3d3d;border-radius:6px;
        font-family:Arial,sans-serif;align-items:center;flex-wrap:wrap;
      `;
      const savedMarkup = GM_getValue('tsa_listing_markup', '0');
      bar.innerHTML = `
        <span style="font-size:10px;color:#889;font-weight:700;margin-right:4px;">TORNKIT</span>
        <button id="tsa-price-all-mv" style="background:#333;border:1px solid #555;color:#7cc833;border-radius:4px;padding:4px 10px;font-size:10px;cursor:pointer;font-weight:600;" title="Price all items at market value + your markup %">
          💰 Price All
        </button>
        <button id="tsa-price-all-undercut" style="background:#333;border:1px solid #555;color:#6cb5f9;border-radius:4px;padding:4px 10px;font-size:10px;cursor:pointer;font-weight:600;" title="Price all at market value minus $1">
          📉 Undercut
        </button>
        <button id="tsa-price-profitable" style="background:#333;border:1px solid #555;color:#e8a62e;border-radius:4px;padding:4px 10px;font-size:10px;cursor:pointer;font-weight:600;" title="Only price items profitable after 5% tax">
          ✅ Profitable
        </button>
        <div style="display:flex;align-items:center;gap:3px;margin-left:4px;">
          <label style="font-size:9px;color:#889;">Markup:</label>
          <input type="number" id="tsa-markup-pct" value="${savedMarkup}" min="-50" max="200" step="1" style="width:45px;background:#1e1e1e;border:1px solid #555;color:#ddd;border-radius:3px;padding:3px 4px;font-size:10px;text-align:center;" />
          <span style="font-size:9px;color:#889;">%</span>
        </div>
        <span id="tsa-bulk-status" style="font-size:9px;color:#889;margin-left:auto;"></span>
      `;
      container.insertBefore(bar, container.firstChild);

      // Save markup when changed
      document.getElementById('tsa-markup-pct')?.addEventListener('change', (e) => {
        GM_setValue('tsa_listing_markup', e.target.value);
      });

      // Wire up buttons
      document.getElementById('tsa-price-all-mv')?.addEventListener('click', () => bulkPrice('mv'));
      document.getElementById('tsa-price-all-undercut')?.addEventListener('click', () => bulkPrice('undercut'));
      document.getElementById('tsa-price-profitable')?.addEventListener('click', () => bulkPrice('profitable'));
    }

    function bulkPrice(mode) {
      const status = document.getElementById('tsa-bulk-status');
      const markupPct = parseFloat((document.getElementById('tsa-markup-pct') || {}).value) || 0;
      let priced = 0;
      let skipped = 0;

      // First make sure processListings has run
      processListings();

      // Find all rows we've tagged with market data
      document.querySelectorAll('[data-tsa-listing]').forEach(row => {
        const mv = parseInt(row.dataset.tsaMv);
        if (!mv || mv <= 0) { skipped++; return; }

        // Find the price input by placeholder
        const priceInput = row.querySelector('input[placeholder="Price"]');
        if (!priceInput) { skipped++; return; }

        // Skip equipped items
        if (row.textContent.includes('Equipped')) { skipped++; return; }

        const buyPrice = 0; // NPC buy price not easily available per-row
        const markedUp = Math.round(mv * (1 + markupPct / 100));
        const afterTax = Math.floor(markedUp * 0.95);

        if (mode === 'profitable') {
          if (mv <= 10) { skipped++; return; }
        }

        let price;
        if (mode === 'undercut') {
          price = Math.max(1, mv - 1);
        } else {
          price = Math.max(1, markedUp);
        }

        setInputValue(priceInput, price);
        priced++;
      });

      if (status) {
        const markupLabel = mode === 'undercut' ? 'undercut $1' : markupPct !== 0 ? `MV ${markupPct > 0 ? '+' : ''}${markupPct}%` : 'at MV';
        status.textContent = `✓ ${priced} priced (${markupLabel})${skipped > 0 ? ` · ${skipped} skipped` : ''}`;
        status.style.color = '#7cc833';
        setTimeout(() => { if (status) status.textContent = ''; }, 5000);
      }
    }

    processListings();
    listingOverlayApplied = true;

    // Watch for dynamic content on market pages
    if (location.href.includes('imarket') || location.href.includes('ItemMarket') || location.href.includes('bazaar') || location.href.includes('addListing')) {
      const obs = new MutationObserver(() => {
        processListings();
        addBulkActions();
      });
      obs.observe(document.body, { childList: true, subtree: true });
      // Also try adding bulk actions immediately
      setTimeout(addBulkActions, 2000);
    }
  }

  // ── FAB Badge: show notification count when bars are full ──
  function updateFabBadge() {
    const badge = document.getElementById('tsa-fab-badge');
    if (!badge) return;

    const alerts = [];

    // Full bars
    if (cachedBars) {
      if (cachedBars.energy && cachedBars.energy.current >= cachedBars.energy.maximum)
        alerts.push({ letter: 'E', cls: 'tsa-badge-e', tip: `Energy full (${cachedBars.energy.current}/${cachedBars.energy.maximum})` });
      if (cachedBars.nerve && cachedBars.nerve.current >= cachedBars.nerve.maximum)
        alerts.push({ letter: 'N', cls: 'tsa-badge-n', tip: `Nerve full (${cachedBars.nerve.current}/${cachedBars.nerve.maximum})` });
      if (cachedBars.happy && cachedBars.happy.current >= cachedBars.happy.maximum)
        alerts.push({ letter: 'H', cls: 'tsa-badge-h', tip: `Happy full (${cachedBars.happy.current}/${cachedBars.happy.maximum})` });
    }

    // Cooldowns ready (drug, medical, booster)
    if (cachedCooldowns) {
      if (cachedCooldowns.drug === 0)
        alerts.push({ letter: 'D', cls: 'tsa-badge-d', tip: 'Drug cooldown ready' });
    }

    if (alerts.length > 0) {
      badge.innerHTML = alerts.map(a =>
        `<span class="tsa-badge-letter ${a.cls}" title="${a.tip}">${a.letter}</span>`
      ).join('');
      badge.title = alerts.map(a => a.tip).join(' · ');
      badge.style.display = 'flex';
      // Pulse only when energy or nerve full (the important ones)
      const urgent = alerts.some(a => a.letter === 'E' || a.letter === 'N');
      badge.style.animationName = urgent ? 'tsa-badge-pulse' : 'none';
    } else {
      badge.style.display = 'none';
    }
  }

  // ── Collapsible Sections (event delegation) ──
  let collapsibleBound = false;
  function bindCollapsible() {
    if (collapsibleBound) return;
    collapsibleBound = true;
    document.addEventListener('click', (e) => {
      const header = e.target.closest('.tsa-collapsible');
      if (!header) return;
      const section = header.dataset.section;
      if (!section) return;
      header.classList.toggle('collapsed');
      // Find the matching body
      const body = header.nextElementSibling;
      if (body && body.dataset.for === section) {
        body.classList.toggle('collapsed');
      }
      // Save collapsed state
      const states = JSON.parse(GM_getValue('tsa_collapsed', '{}'));
      states[section] = header.classList.contains('collapsed');
      GM_setValue('tsa_collapsed', JSON.stringify(states));
    });
  }

  // Restore collapsed states after render
  function restoreCollapsedStates() {
    const states = JSON.parse(GM_getValue('tsa_collapsed', '{}'));
    for (const [section, isCollapsed] of Object.entries(states)) {
      if (!isCollapsed) continue;
      const header = document.querySelector(`.tsa-collapsible[data-section="${section}"]`);
      const body = document.querySelector(`.tsa-collapse-body[data-for="${section}"]`);
      if (header) header.classList.add('collapsed');
      if (body) body.classList.add('collapsed');
    }
  }

  // ── Layout Customization ──
  const DEFAULT_LAYOUT = {
    tabs: ['dashboard', 'stocks', 'jobs', 'travel', 'targets', 'market', 'friends', 'settings'],
    compact: false,
  };

  function getLayout() {
    try {
      const saved = JSON.parse(GM_getValue('tsa_layout', '{}'));
      return { ...DEFAULT_LAYOUT, ...saved };
    } catch { return { ...DEFAULT_LAYOUT }; }
  }

  function saveLayout(layout) {
    GM_setValue('tsa_layout', JSON.stringify(layout));
  }

  function applyLayout() {
    const layout = getLayout();
    // Hide/show tabs
    const tabContainer = document.getElementById('tsa-primary-tabs');
    if (tabContainer) {
      tabContainer.querySelectorAll('.tsa-tab').forEach(tab => {
        const section = tab.dataset.section;
        if (section === 'settings') { tab.style.display = ''; return; } // Always show settings
        tab.style.display = layout.tabs.includes(section) ? '' : 'none';
      });
    }
    // Compact mode
    const panel = document.getElementById('tsa-panel');
    if (panel) {
      if (layout.compact) panel.classList.add('tsa-compact');
      else panel.classList.remove('tsa-compact');
    }
  }

  function init() {
    try {
      // Guard: check essential GM_ APIs exist (Userscripts iOS may lack some)
      if (typeof GM_getValue === 'undefined' || typeof GM_setValue === 'undefined') {
        console.error('[Tornkit] GM_getValue/GM_setValue not available — script cannot run.');
        return;
      }
      if (document.getElementById('tsa-fab')) return;
      setupXHRInterceptor(); // Must be first — intercepts all AJAX from this point
      createUI();
      createTimerBar();
      bindMarketCardEvents(); // Event delegation — bind once, works for all future cards
      bindCollapsible(); // Collapsible sections delegation
      setupApplicationWatcher();
      setupJobPageScanner();
      applyLayout(); // Apply saved tab layout
      // Estimate level progress from HoF (after data loads)
      setTimeout(estimateLevelProgress, 5000);
      // Apply shop market value overlay after a short delay
      setTimeout(applyShopOverlay, 3000);
      // Apply listing price guidance on market/bazaar pages
      setTimeout(applyListingOverlay, 3000);
      // Update FAB badge periodically
      setInterval(updateFabBadge, 30000);
      setTimeout(updateFabBadge, 5000);
    } catch(e) {
      console.error('[Tornkit] Init failed:', e);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
