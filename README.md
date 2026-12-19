# Tornkit

All-in-one toolkit for [Torn City](https://www.torn.com). No paywall. No external servers. Your API key stays in your browser.

## Features

### Dashboard
- **Player card** — level, rank, networth, level progress bar (HoF estimation)
- **Status bars** — energy, nerve, happy, life with quick-click links
- **Battle stats** — STR/DEF/SPD/DEX with totals and distribution
- **Networth breakdown** — categorized with mini history chart
- **Faction info** — faction name, position, quick link
- **Property info** — property type, happiness bonus, upgrades
- **Points value** — point count with estimated dollar value
- **Recent attacks** — last 5 attacks with result and respect gained
- **Cooldown timers** — drug, medical, booster countdowns
- **Revive links** — appear when hospitalized
- **Quick actions** — 8 shortcut links (Gym, Crimes, Travel, Casino, Education, Missions, Faction, Items)

### Dashboard Sub-tabs
- **Networth** — full SVG chart (90-day history), breakdown by category, daily changes
- **Gym Advisor** — stat distribution bars, balance analysis, training recommendation
- **Crimes** — nerve tracker, best $/nerve crime recommendation, available vs locked crimes
- **Education** — current course with progress bar, completed courses list

### Stocks
- **Picks** — top investment recommendations by cost and ROI
- **Portfolio** — your holdings with profit/loss and active benefits
- **All Stocks** — browse all stocks with sparkline price history (7 days)
- **Alerts** — set price alerts (above/below) with browser notifications

### Jobs
- **Find Jobs** — links to Torn's job listings by company type with perks
- **City Jobs** — all city job positions with stat requirements and eligibility
- **Tracked** — manual application tracker

### Travel
- **Planner** — ranks all 11 destinations by profit/hour, configurable slots and travel mode
- **All Items** — every travel item sorted by profit/minute

### Targets (Baldr's List)
- **For You** — recommended targets grouped by XP value, filtered by your stats
- **Browse** — full filters: search, level range, max stats, difficulty, sort, list, last action
- **Scan Status** — check each target's last action (cached 24h)

### Market
- **Search** — search all items by name, shows NPC store price, market value, and travel source
- **Popular** — top items by value across categories
- **My Bazaar** — your listings with price comparison vs market value
- **Tap any item** — fetches live item market listings (cheapest 5)

### Shop Overlay
- **Auto-injects market values** on Torn's NPC shop pages
- Shows profit (▲ green) or loss (▼ red) next to each item
- **Profit/hour** shown for travel items (factoring round-trip time)
- Works on all shop pages including foreign country shops when traveling

### Settings
- **API key** management
- **Layout customization** — toggle tabs on/off, compact mode
- **Export/Import** — backup all settings, alerts, history as JSON
- **Collapsible sections** — tap any section header to collapse (state saved)

### Always-on Features
- **Floating timer bar** — energy/nerve/happy/life at bottom of every page
- **FAB notification badge** — shows count when bars are full
- **Auto-refresh** — timer bar updates every 2 minutes
- **API efficient** — only 2 API calls on load (combined selections), well under 100/min limit

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) for your browser
2. [Click here to install](https://raw.githubusercontent.com/BDeclan/Torn-Stock-Investment-Advisor-Claude/main/torn-stock-advisor.user.js)
3. Open any Torn page and click the **Tornkit** tab on the right edge
4. Enter your API key in Settings (Limited access recommended)

## Auto-updates

The script includes `@updateURL` and `@downloadURL` headers. Tampermonkey checks for updates automatically.

## API Key Safety

- Stored locally in your browser via Tampermonkey's storage
- Only sent to the official Torn API (`api.torn.com`) and Torn API v2
- Never sent to any third-party server
- **Limited** access key is recommended (some features work with Public/Minimal)

## API Usage

- **On load:** 2 API calls (all user selections combined + torn selections combined)
- **Background:** 1 call every 2 minutes (timer bar refresh)
- **On demand:** market listings, target scans, level progress (cached)
- Well within Torn's 100 requests/minute per-key limit

## License

MIT
