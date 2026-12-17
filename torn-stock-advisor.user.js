// ==UserScript==
// @name         Stock-Investment-Advisor-Claude
// @namespace    torn-stock-advisor-free
// @version      1.3.1
// @description  Calculates optimal next stock investment based on cost-to-benefit. No paywall, no external servers.
// @author       BDeclan
// @match        https://www.torn.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @connect      api.torn.com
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
      width: 420px;
      max-width: 92vw;
      height: 100vh;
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
    }
    .tsa-tab {
      flex: 1;
      padding: 10px 4px 8px;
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
    }
    .tsa-tab:hover { color: ${C.text2}; }
    .tsa-tab.active {
      color: ${C.green};
      border-bottom-color: ${C.green};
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
    }
    .tsa-stock.featured {
      border-color: ${C.green};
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
    const [stocksData, userStocks, userMoney] = await Promise.all([
      apiCall('torn', 'stocks'),
      apiCall('user', 'stocks'),
      apiCall('user', 'money'),
    ]);
    return { stocksData, userStocks, userMoney };
  }

  // ── Analysis ──
  function analyzeStocks(data) {
    const { stocksData, userStocks, userMoney } = data;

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
    html += `<div class="tsa-meta-item"><span class="k">Price</span><span class="v">${fmt(s.price)}</span></div>`;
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
    fab.innerHTML = '📊<span class="fab-label">Stocks</span>';
    fab.title = 'Stock Advisor';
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
        <h2>Stock Advisor</h2>
        <div style="display:flex;gap:6px;">
          <button class="tsa-refresh" id="tsa-refresh" title="Refresh data">↻</button>
          <button class="tsa-close" id="tsa-close">✕</button>
        </div>
      </div>
      <div class="tsa-tabs">
        <button class="tsa-tab active" data-tab="recommend">Picks</button>
        <button class="tsa-tab" data-tab="portfolio">Portfolio</button>
        <button class="tsa-tab" data-tab="all">All Stocks</button>
        <button class="tsa-tab" data-tab="settings">Settings</button>
      </div>
      <div class="tsa-body" id="tsa-body"></div>
    `;
    document.body.appendChild(panel);

    // Events
    fab.addEventListener('click', () => { fab.style.display = 'none'; togglePanel(true); });
    overlay.addEventListener('click', () => { fab.style.display = ''; togglePanel(false); });
    $('#tsa-close').addEventListener('click', () => { fab.style.display = ''; togglePanel(false); });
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

    $$('.tsa-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        $$('.tsa-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderTab(tab.dataset.tab);
      });
    });
  }

  let cachedAnalysis = null;
  let lastUpdated = null;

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
        const activeTab = $('.tsa-tab.active');
        renderTab(activeTab ? activeTab.dataset.tab : 'recommend');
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
      renderTab('settings');
      $$('.tsa-tab').forEach(t => t.classList.remove('active'));
      $$('.tsa-tab').forEach(t => { if (t.dataset.tab === 'settings') t.classList.add('active'); });
      return;
    }
    body.innerHTML = '<div class="tsa-loading"><div class="tsa-spinner"></div>Fetching data…</div>';
    try {
      const data = await fetchAllData();
      cachedAnalysis = analyzeStocks(data);
      lastUpdated = Date.now();
      const activeTab = $('.tsa-tab.active');
      renderTab(activeTab ? activeTab.dataset.tab : 'recommend');
    } catch (e) {
      body.innerHTML = `<div class="tsa-empty"><div class="icon">⚠️</div>
        <strong style="color:#f87171;">${e.message}</strong><br>
        Check your API key in Settings.<br>You need at least "Limited" access.</div>`;
    }
  }

  function renderTab(tab) {
    const body = $('#tsa-body');
    if (tab === 'settings') { renderSettings(body); return; }
    if (!cachedAnalysis) { body.innerHTML = '<div class="tsa-loading"><div class="tsa-spinner"></div>Loading…</div>'; return; }
    switch (tab) {
      case 'recommend': renderRecommend(body); break;
      case 'portfolio': renderPortfolio(body); break;
      case 'all':       renderAll(body);       break;
    }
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

  // ── Tab: Settings ──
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

      <div class="tsa-section">ℹ️ About</div>
      <div class="tsa-stock">
        <p style="color:#889;font-size:12px;margin:0;line-height:1.6;">
          <strong style="color:#ddd;">Stock Investment Advisor</strong> v1.3.1<br>
          Free & open source. No paywall, no external servers.<br><br>
          Fetches live data from the Torn API, calculates cost-to-benefit for every stock,
          and recommends where to invest next. Monthly values are conservative estimates —
          actual returns vary. This script reads data only and never makes trades.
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
        $$('.tsa-tab').forEach(t => t.classList.remove('active'));
        $$('.tsa-tab').forEach(t => { if (t.dataset.tab === 'recommend') t.classList.add('active'); });
        loadData();
      }
    });

    $('#tsa-show-key').addEventListener('click', () => {
      const inp = $('#tsa-key-input');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
  }

  // ── Init ──
  function init() {
    if (document.getElementById('tsa-fab')) return;
    createUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
