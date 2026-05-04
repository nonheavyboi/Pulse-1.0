import { NextResponse } from 'next/server'

const CACHE_DURATION = 60
let cachedData: any = null
let lastFetch = 0

export async function GET() {
  try {
    const now = Date.now()
    if (cachedData && now - lastFetch < CACHE_DURATION * 1000) {
      return NextResponse.json(cachedData)
    }

    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=true&price_change_percentage=1h%2C24h%2C7d',
      {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 60 },
      }
    )

    if (!response.ok) throw new Error(`CoinGecko API returned ${response.status}`)

    const data = await response.json()

    const result = {
      coins: data.map((coin: any) => ({
        id: coin.id,
        symbol: coin.symbol?.toUpperCase(),
        name: coin.name,
        image: coin.image,
        currentPrice: coin.current_price,
        marketCap: coin.market_cap,
        marketCapRank: coin.market_cap_rank,
        totalVolume: coin.total_volume,
        priceChange1h: coin.price_change_percentage_1h_in_currency,
        priceChange24h: coin.price_change_percentage_24h_in_currency,
        priceChange7d: coin.price_change_percentage_7d_in_currency,
        sparkline: coin.sparkline_in_7d?.price?.slice(-24) || [],
        high24h: coin.high_24h,
        low24h: coin.low_24h,
      })),
      lastUpdated: new Date().toISOString(),
    }

    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({
      coins: generateMockCrypto(),
      lastUpdated: new Date().toISOString(),
      mock: true,
    })
  }
}

function generateMockCrypto() {
  const coins = [
    { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', price: 67432.50, marketCap: 1320000000000 },
    { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', price: 3521.80, marketCap: 423000000000 },
    { id: 'tether', symbol: 'USDT', name: 'Tether', price: 1.00, marketCap: 112000000000 },
    { id: 'bnb', symbol: 'BNB', name: 'BNB', price: 612.40, marketCap: 94000000000 },
    { id: 'solana', symbol: 'SOL', name: 'Solana', price: 178.90, marketCap: 82000000000 },
    { id: 'xrp', symbol: 'XRP', name: 'XRP', price: 0.62, marketCap: 34000000000 },
    { id: 'usdc', symbol: 'USDC', name: 'USD Coin', price: 1.00, marketCap: 33000000000 },
    { id: 'cardano', symbol: 'ADA', name: 'Cardano', price: 0.48, marketCap: 17000000000 },
    { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', price: 0.165, marketCap: 24000000000 },
    { id: 'avalanche', symbol: 'AVAX', name: 'Avalanche', price: 38.50, marketCap: 15000000000 },
    { id: 'polkadot', symbol: 'DOT', name: 'Polkadot', price: 7.82, marketCap: 11000000000 },
    { id: 'chainlink', symbol: 'LINK', name: 'Chainlink', price: 18.45, marketCap: 10800000000 },
    { id: 'tron', symbol: 'TRX', name: 'TRON', price: 0.128, marketCap: 11200000000 },
    { id: 'matic', symbol: 'MATIC', name: 'Polygon', price: 0.72, marketCap: 7100000000 },
    { id: 'shiba', symbol: 'SHIB', name: 'Shiba Inu', price: 0.0000265, marketCap: 15600000000 },
    { id: 'litecoin', symbol: 'LTC', name: 'Litecoin', price: 84.30, marketCap: 6300000000 },
    { id: 'uniswap', symbol: 'UNI', name: 'Uniswap', price: 12.45, marketCap: 7500000000 },
    { id: 'cosmos', symbol: 'ATOM', name: 'Cosmos', price: 9.12, marketCap: 3600000000 },
    { id: 'stellar', symbol: 'XLM', name: 'Stellar', price: 0.115, marketCap: 3300000000 },
    { id: 'near', symbol: 'NEAR', name: 'NEAR Protocol', price: 7.25, marketCap: 7800000000 },
  ]

  return coins.map((coin, i) => ({
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    image: '',
    currentPrice: coin.price,
    marketCap: coin.marketCap,
    marketCapRank: i + 1,
    totalVolume: coin.marketCap * 0.05,
    priceChange1h: +(Math.random() - 0.5).toFixed(2) * 2,
    priceChange24h: +(Math.random() - 0.5).toFixed(2) * 6,
    priceChange7d: +(Math.random() - 0.5).toFixed(2) * 15,
    sparkline: Array.from({ length: 24 }, () => coin.price * (0.95 + Math.random() * 0.1)),
    high24h: coin.price * 1.03,
    low24h: coin.price * 0.97,
  }))
}
