# Torn Stock Investment Advisor (Free)

A Tampermonkey userscript that recommends your next stock investment in [Torn City](https://www.torn.com) based on cost-to-benefit analysis.

**No paywall. No external servers. Your API key stays in your browser.**

## Features

- **Investment picks** — recommends the cheapest and highest-ROI stock benefit blocks to invest in next
- **Portfolio view** — shows your current holdings, profit/loss, and active benefit blocks
- **All stocks browser** — sortable by cost, ROI, price, tier, or name
- **Balance breakdown** — wallet, bank, and Cayman balances at a glance
- **S/A/B/C/D tier ratings** — stocks ranked by estimated monthly benefit value
- **Progress tracking** — see how close you are to completing each benefit block
- **Smart caching** — only re-fetches data when it's more than 2 minutes old

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) for your browser
2. [Click here to install the script](https://raw.githubusercontent.com/BDeclan/Torn-Stock-Investment-Advisor-Claude/main/torn-stock-advisor.user.js)
3. Open any Torn page and click the **Stocks** tab on the left edge
4. Enter your API key in Settings (Limited access is enough)

## Auto-updates

The script includes `@updateURL` and `@downloadURL` headers pointing to this repo. Tampermonkey will check for updates automatically.

## API key safety

- Your key is stored locally in your browser via Tampermonkey's storage
- It is only sent to the official Torn API (`api.torn.com`)
- It is never sent to any third-party server
- A **Limited** access key is all you need

## How it works

The script fetches stock data from the Torn API v2:
- `torn/stocks` — all stock prices, benefits, and requirements
- `user/stocks` — your current holdings
- `user/money` — your cash balances

It then calculates the cost to reach each benefit block from your current position and ranks stocks by cheapest cost and best ROI (estimated annual return / cost to complete).

Monthly benefit values are conservative estimates. Actual returns vary based on stock payouts, item market prices, and your usage.

**This script is read-only — it never buys or sells stocks.**

## License

MIT
