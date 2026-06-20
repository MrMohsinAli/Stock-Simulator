# 📈 StockSim: Paper Trading Simulator

A professional, fully responsive, and highly polished paper trading simulator built with extreme minimalism in mind. Drawing inspiration from modern web design titans like Linear, Stripe, and Vercel, this application provides users with $100,000 in virtual cash to learn the stock market entirely risk-free.

---

## 🛠️ Tech Stack

This project was built from scratch leveraging modern frontend tooling for maximum performance and pristine aesthetics:

- **Core Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vitejs.dev/) (Lightning-fast HMR and bundling)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (Utility-first CSS via `@tailwindcss/vite` plugin)
- **Data Visualization**: [Recharts](https://recharts.org/) (Smooth, interactive SVG-based charts)
- **Icons**: [Lucide React](https://lucide.dev/) (Clean, modern iconography)
- **Typography Engine**: 
  - **Prose & UI**: Inter Variable (`@fontsource-variable/inter`)
  - **Financial Metrics**: Inter with `tabular-nums`
  - **Charts & Tickers**: JetBrains Mono Variable (`@fontsource-variable/jetbrains-mono`)

---

## 🚀 How to Run the Application

Because this project uses a local simulated data engine instead of external APIs, it runs completely standalone with zero configuration required.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Setup & Execution
1. **Open your terminal** and navigate into the project directory:
   ```bash
   cd "Stock Market Simulator"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **View the app**:
   Open your browser and navigate to the URL provided in the terminal (usually `http://localhost:5173`).

---

## 🏗️ The Journey: How We Built This (Start to End)

This project was systematically built in 4 distinct phases to ensure clean architecture and beautiful design.

### Phase 1: Foundation & Theming
Instead of building components immediately, we started by defining the **Design System**. 
- We initialized a fresh Vite + React project and stripped out all the default boilerplate (`counter.ts`, default logos, etc.).
- We configured Tailwind CSS v4 and set up an ultra-clean dark theme in `index.css`. 
- We established our color palette: Pure dark background (`#09090b`), subtle zinc borders (`#27272a`), emerald green for gains (`#10b981`), and rose red for losses (`#f43f5e`).

### Phase 2: The Data Engine & State Architecture
A stock simulator needs a heartbeat. Since real financial APIs have rate limits and are closed on weekends, we built our own **Live Simulation Engine**.
- **Data Layer (`src/data/stocks.js`)**: We seeded 8 major tickers (AAPL, TSLA, NVDA, etc.) and wrote a `generateHistoricalData` function. This uses a seeded random walk algorithm to generate thousands of historical price points that look mathematically realistic.
- **State Management (`src/store/StoreContext.jsx`)**: We used React Context to create a single source of truth. We wrote a `useEffect` interval that acts as the "market tick"—firing every 4 seconds to randomly adjust prices, mimicking live market volatility. This Context manages cash balances, active positions, and calculates real-time PnL (Profit and Loss).

### Phase 3: Component Architecture
With data flowing, we built the UI modularly:
1. **Header**: Features global search (with a dropdown), navigation tabs, and a live-updating `$100,000` balance pill.
2. **Stock Chart**: We wired Recharts to our historical data arrays. We implemented timeframe toggles (1D, 1W, 1M, 1Y) and dynamically colored the chart's gradient fill green or red depending on the stock's performance against its open price.
3. **Trading Panel**: A smart input form allowing users to buy/sell via "Number of Shares" or "Dollar Amount". It instantly calculates the estimated cost against the live price and updates the portfolio.
4. **Watchlist**: A sidebar featuring miniature SVG "sparklines" to give users a quick glance at market trends over the last 48 hours.
5. **Positions Table**: A robust data grid showing current holdings, average buy prices, total value, and live-updating PnL metrics.
6. **Beginner's Guide**: A dedicated educational view explaining market basics, ensuring users understand *what* they are trading.

### Phase 4: Extreme UX/Typography Refinement
Once functionally complete, we obsessed over the details:
- **Spacing**: We expanded the `max-w` to `1400px` for a wider, more breathable dashboard. We audited padding and gaps so nothing felt cramped.
- **The Dual-Font System**: The biggest level-up was typography. 
  - We installed the **Inter** font for general reading. 
  - We applied `tabular-nums` CSS rules to all financial numbers so the UI wouldn't "jitter" or shift left/right as prices fluctuated.
  - We installed **JetBrains Mono** and applied it specifically to the chart X/Y axes and ticker badges for a highly precise, data-terminal aesthetic. 

### Result
The final product is a highly responsive, standalone React application that feels exactly like a modern Silicon Valley fintech product.
