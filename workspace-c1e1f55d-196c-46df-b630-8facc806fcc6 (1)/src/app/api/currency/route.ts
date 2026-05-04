import { NextResponse } from 'next/server'

const CACHE_DURATION = 300 // 5 minutes
const cachedData: Record<string, CurrencyResult> = {}
const lastFetch: Record<string, number> = {}

interface CurrencyResult {
  base: string
  rates: Record<string, number>
  lastUpdated: string
  mock?: boolean
}

const TOP_CURRENCIES = ['EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR']

const CURRENCY_NAMES: Record<string, string> = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  JPY: 'Japanese Yen',
  AUD: 'Australian Dollar',
  CAD: 'Canadian Dollar',
  CHF: 'Swiss Franc',
  CNY: 'Chinese Yuan',
  INR: 'Indian Rupee',
  MXN: 'Mexican Peso',
  BRL: 'Brazilian Real',
  KRW: 'South Korean Won',
  SGD: 'Singapore Dollar',
  HKD: 'Hong Kong Dollar',
  NOK: 'Norwegian Krone',
  SEK: 'Swedish Krona',
}

const MOCK_RATES: Record<string, Record<string, number>> = {
  USD: { EUR: 0.9234, GBP: 0.7891, JPY: 154.32, AUD: 1.5342, CAD: 1.3678, CHF: 0.8812, CNY: 7.2456, INR: 83.45 },
  EUR: { USD: 1.0830, GBP: 0.8546, JPY: 167.10, AUD: 1.6617, CAD: 1.4814, CHF: 0.9542, CNY: 7.8472, INR: 90.37 },
  GBP: { USD: 1.2673, EUR: 1.1701, JPY: 195.56, AUD: 1.9441, CAD: 1.7330, CHF: 1.1168, CNY: 9.1832, INR: 105.74 },
  JPY: { USD: 0.00648, EUR: 0.00599, GBP: 0.00511, AUD: 0.00994, CAD: 0.00886, CHF: 0.00571, CNY: 0.04695, INR: 0.5406 },
}

function generateMockRates(base: string): Record<string, number> {
  return MOCK_RATES[base] || MOCK_RATES.USD
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const base = (searchParams.get('base') || 'USD').toUpperCase()

  const now = Date.now()

  // Return cached data if still fresh
  if (cachedData[base] && now - (lastFetch[base] || 0) < CACHE_DURATION * 1000) {
    return NextResponse.json(cachedData[base])
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)

    // Try primary API first, then fallback
    let response: Response | null = null
    let data: { rates?: Record<string, number>; result?: string } | null = null

    try {
      response = await fetch(
        `https://open.er-api.com/v6/latest/${base}`,
        { signal: controller.signal }
      )
      if (response.ok) {
        data = await response.json()
      }
    } catch {
      // Primary API failed, try fallback
    }

    // If primary failed, try secondary API
    if (!data) {
      try {
        const fallbackController = new AbortController()
        const fallbackTimeout = setTimeout(() => fallbackController.abort(), 6000)

        response = await fetch(
          `https://api.exchangerate.host/latest?base=${base}`,
          { signal: fallbackController.signal }
        )
        clearTimeout(fallbackTimeout)

        if (response.ok) {
          data = await response.json()
        }
      } catch {
        // Fallback also failed
      }
    }

    clearTimeout(timeoutId)

    if (!data || !data.rates) throw new Error('No valid data from exchange rate APIs')

    // Filter to top currencies
    const rates: Record<string, number> = {}
    for (const currency of TOP_CURRENCIES) {
      if (data.rates[currency] !== undefined) {
        rates[currency] = data.rates[currency]
      }
    }

    const result: CurrencyResult = {
      base,
      rates,
      lastUpdated: new Date().toISOString(),
    }

    cachedData[base] = result
    lastFetch[base] = now
    return NextResponse.json(result)
  } catch {
    // Return mock data on error, use cached if available
    if (cachedData[base]) {
      return NextResponse.json({ ...cachedData[base], mock: true })
    }

    const mockResult: CurrencyResult = {
      base,
      rates: generateMockRates(base),
      lastUpdated: new Date().toISOString(),
      mock: true,
    }

    cachedData[base] = mockResult
    lastFetch[base] = now
    return NextResponse.json(mockResult)
  }
}

export { CURRENCY_NAMES, TOP_CURRENCIES }
