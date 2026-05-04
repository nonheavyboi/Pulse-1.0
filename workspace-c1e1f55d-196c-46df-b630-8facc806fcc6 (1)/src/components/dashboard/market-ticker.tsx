'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Plane, TrendingUp, Activity, Cloud, Newspaper,
  Satellite, Rocket, ArrowUpRight, ArrowDownRight, Radio, Coins
} from 'lucide-react'

interface TickerCoin {
  symbol: string
  price: number
  change24h: number | null
}

type ApiStatusValue = 'online' | 'offline' | 'loading'

const API_ICONS: Record<string, { icon: typeof Plane; label: string }> = {
  flights: { icon: Plane, label: 'Flights' },
  crypto: { icon: TrendingUp, label: 'Crypto' },
  football: { icon: Activity, label: 'Football' },
  weather: { icon: Cloud, label: 'Weather' },
  news: { icon: Newspaper, label: 'News' },
  earthquakes: { icon: Activity, label: 'Seismic' },
  iss: { icon: Satellite, label: 'ISS' },
  spacex: { icon: Rocket, label: 'SpaceX' },
  currency: { icon: Coins, label: 'Currency' },
}

const INITIAL_STATUS: Record<string, ApiStatusValue> = {
  flights: 'loading', crypto: 'loading', football: 'loading',
  weather: 'loading', news: 'loading', earthquakes: 'loading',
  iss: 'loading', spacex: 'loading', currency: 'loading',
}

export function MarketTicker() {
  const [coins, setCoins] = useState<TickerCoin[]>([])
  const [apiStatus, setApiStatus] = useState<Record<string, ApiStatusValue>>(INITIAL_STATUS)

  useEffect(() => {
    let cancelled = false

    async function loadTicker() {
      try {
        const res = await fetch('/api/crypto')
        const data = await res.json()
        if (!cancelled && data.coins) {
          setCoins(data.coins.slice(0, 8).map((c: { symbol: string; currentPrice: number; priceChange24h: number | null }) => ({
            symbol: c.symbol,
            price: c.currentPrice,
            change24h: c.priceChange24h,
          })))
          setApiStatus(prev => ({ ...prev, crypto: 'online' }))
        }
      } catch {
        if (!cancelled) setApiStatus(prev => ({ ...prev, crypto: 'offline' }))
      }
    }

    loadTicker()
    const interval = setInterval(loadTicker, 60000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function checkApis() {
      const endpoints = ['flights', 'football', 'weather', 'news', 'earthquakes', 'iss', 'spacex', 'currency'] as const
      const updates: Record<string, ApiStatusValue> = {}

      for (const endpoint of endpoints) {
        try {
          const url = endpoint === 'currency' ? '/api/currency?base=USD' : `/api/${endpoint}`
          const res = await fetch(url, { method: 'GET' })
          updates[endpoint] = res.ok ? 'online' : 'offline'
        } catch {
          updates[endpoint] = 'offline'
        }
      }

      if (!cancelled) setApiStatus(prev => ({ ...prev, ...updates }))
    }

    checkApis()
    const interval = setInterval(checkApis, 60000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [])

  const formatTickerPrice = (price: number) => {
    if (price >= 1) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
    return `$${price.toFixed(4)}`
  }

  const onlineCount = Object.values(apiStatus).filter(s => s === 'online').length
  const totalCount = Object.keys(apiStatus).length

  return (
    <div className="glass-card-static glass-highlight p-4 mb-5 ticker-entrance">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-3 h-3 text-emerald-accent live-pulse" />
            <span className="text-xs font-semibold text-emerald-accent">{onlineCount}/{totalCount} APIs Online</span>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            {Object.entries(API_ICONS).map(([key, { icon: Icon }]) => (
              <div key={key} className="flex items-center gap-1" title={API_ICONS[key].label}>
                <div className={`w-1.5 h-1.5 rounded-full ${
                  apiStatus[key] === 'online' ? 'bg-emerald-accent' :
                  apiStatus[key] === 'offline' ? 'bg-destructive' :
                  'bg-muted-foreground animate-pulse'
                }`} />
                <Icon className="w-2.5 h-2.5 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto custom-scrollbar pb-1">
          {coins.length === 0 ? (
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              {['BTC', 'ETH', 'SOL', 'XRP', 'ADA'].map(s => (
                <span key={s} className="flex items-center gap-1.5">
                  <span className="font-medium">{s}</span>
                  <span className="animate-pulse">···</span>
                </span>
              ))}
            </div>
          ) : (
            coins.map((coin) => {
              const isPositive = (coin.change24h || 0) >= 0
              return (
                <motion.div key={coin.symbol} className="flex items-center gap-2 shrink-0" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                  <span className="text-xs font-semibold text-foreground">{coin.symbol}</span>
                  <span className="text-xs font-mono tabular-nums text-foreground/80">{formatTickerPrice(coin.price)}</span>
                  <span className={`text-[10px] font-semibold flex items-center ${isPositive ? 'text-emerald-accent' : 'text-destructive'}`}>
                    {isPositive ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                    {Math.abs(coin.change24h || 0).toFixed(2)}%
                  </span>
                </motion.div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
