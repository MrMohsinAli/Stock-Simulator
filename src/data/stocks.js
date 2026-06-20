
/**
 * Generates a seeded random walk of historical price data.
 * @param {number} basePrice - Starting price
 * @param {number} points - Number of data points
 * @param {number} volatility - Volatility factor (0–1)
 * @returns {Array<{time: string, price: number, volume: number}>}
 */
export function generateHistoricalData(basePrice, points, volatility = 0.015) {
  const data = []
  let price = basePrice
  const now = Date.now()

  for (let i = points; i >= 0; i--) {
    const change = price * volatility * (Math.random() - 0.48)
    price = Math.max(price + change, 1)
    const ts = new Date(now - i * 3600000)
    data.push({
      time: ts.toISOString(),
      price: parseFloat(price.toFixed(2)),
      volume: Math.floor(Math.random() * 5000000 + 500000),
    })
  }
  return data
}

/**
 * Returns data sliced by timeframe label.
 */
export function sliceByTimeframe(data, timeframe) {
  const len = data.length
  switch (timeframe) {
    case '1D': return data.slice(Math.max(0, len - 24))
    case '1W': return data.slice(Math.max(0, len - 168))
    case '1M': return data.slice(Math.max(0, len - 720))
    case '1Y': return data
    default: return data
  }
}

/** Core watchlist stocks with seeded histories */
export const STOCKS = {
  AAPL: {
    ticker: 'AAPL',
    name: 'Apple Inc.',
    sector: 'Technology',
    basePrice: 213.49,
    marketCap: '3.27T',
    pe: 33.2,
    dividendYield: '0.44%',
    history: generateHistoricalData(213.49, 8760, 0.012),
    description: 'Designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories.',
  },
  TSLA: {
    ticker: 'TSLA',
    name: 'Tesla, Inc.',
    sector: 'Automotive / EV',
    basePrice: 248.23,
    marketCap: '791B',
    pe: 61.5,
    dividendYield: 'N/A',
    history: generateHistoricalData(248.23, 8760, 0.028),
    description: 'Designs and manufactures electric vehicles, energy storage systems, and solar products.',
  },
  NVDA: {
    ticker: 'NVDA',
    name: 'NVIDIA Corp.',
    sector: 'Semiconductors',
    basePrice: 131.38,
    marketCap: '3.21T',
    pe: 48.9,
    dividendYield: '0.03%',
    history: generateHistoricalData(131.38, 8760, 0.022),
    description: 'Designs graphics processing units and system-on-chip units for gaming, professional visualization, and data centers.',
  },
  MSFT: {
    ticker: 'MSFT',
    name: 'Microsoft Corp.',
    sector: 'Technology',
    basePrice: 458.72,
    marketCap: '3.41T',
    pe: 36.8,
    dividendYield: '0.65%',
    history: generateHistoricalData(458.72, 8760, 0.011),
    description: 'Develops and supports software, services, devices, and solutions across cloud, productivity, and more.',
  },
  AMZN: {
    ticker: 'AMZN',
    name: 'Amazon.com Inc.',
    sector: 'E-commerce / Cloud',
    basePrice: 205.64,
    marketCap: '2.18T',
    pe: 44.2,
    dividendYield: 'N/A',
    history: generateHistoricalData(205.64, 8760, 0.016),
    description: 'Engages in e-commerce, cloud computing (AWS), digital streaming, and artificial intelligence.',
  },
  GOOGL: {
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    sector: 'Technology',
    basePrice: 178.95,
    marketCap: '2.21T',
    pe: 21.4,
    dividendYield: '0.48%',
    history: generateHistoricalData(178.95, 8760, 0.013),
    description: 'A global technology conglomerate operating through Google Search, YouTube, Cloud, and other ventures.',
  },
  META: {
    ticker: 'META',
    name: 'Meta Platforms',
    sector: 'Social Media',
    basePrice: 623.77,
    marketCap: '1.59T',
    pe: 27.3,
    dividendYield: '0.32%',
    history: generateHistoricalData(623.77, 8760, 0.019),
    description: 'Owns and operates Facebook, Instagram, WhatsApp, and is developing the metaverse platform.',
  },
  SPY: {
    ticker: 'SPY',
    name: 'SPDR S&P 500 ETF',
    sector: 'ETF',
    basePrice: 597.43,
    marketCap: '572B',
    pe: 22.1,
    dividendYield: '1.22%',
    history: generateHistoricalData(597.43, 8760, 0.009),
    description: 'Tracks the performance of the S&P 500 Index, providing broad exposure to US large-cap equities.',
  },
}

export const WATCHLIST_TICKERS = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'AMZN']
export const INITIAL_CASH = 100000

export const ALL_TICKERS = Object.keys(STOCKS)
