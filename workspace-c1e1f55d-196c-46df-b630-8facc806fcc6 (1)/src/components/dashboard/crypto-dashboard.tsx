'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader, StatItem, LoadingSkeleton } from './glass-card'
import { TrendingUp, ArrowUpRight, ArrowDownRight, RefreshCw, BarChart3 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'

interface Coin {
  id: string
  symbol: string
  name: string
  image: string
  currentPrice: number
  marketCap: number
  marketCapRank: number
  totalVolume: number
  priceChange1h: number | null
  priceChange24h: number | null
  priceChange7d: number | null
  sparkline: number[]
  high24h: number
  low24h: number
}

interface CryptoData {
  coins: Coin[]
  lastUpdated: string
  mock?: boolean
}

export function CryptoDashboard({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<CryptoData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null)
  const [timeframe, setTimeframe] = useState<'1h' | '24h' | '7d'>('24h')
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/crypto')
      const json = await res.json()
      setData(json)
      if (!selectedCoin && json.coins?.[0]) {
        setSelectedCoin(json.coins[0])
      }
    } catch {
      // Keep existing data
    } finally {
      setLoading(false)
    }
  }, [selectedCoin])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 60000)
    return () => clearInterval(interval)
  }, [fetchData])

  const displayCoins = expanded ? data?.coins : data?.coins?.slice(0, 8)

  const formatPrice = (price: number) => {
    if (price >= 1) return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    if (price >= 0.01) return `$${price.toFixed(4)}`
    return `$${price.toFixed(8)}`
  }

  const formatMarketCap = (cap: number) => {
    if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)}T`
    if (cap >= 1e9) return `$${(cap / 1e9).toFixed(2)}B`
    if (cap >= 1e6) return `$${(cap / 1e6).toFixed(2)}M`
    return `$${cap.toLocaleString()}`
  }

  const getChange = (coin: Coin) => {
    if (timeframe === '1h') return coin.priceChange1h
    if (timeframe === '24h') return coin.priceChange24h
    return coin.priceChange7d
  }

  const sparklineData = selectedCoin?.sparkline?.map((price, i) => ({ price, i })) || []

  return (
    <GlassCard>
      <SectionHeader
        icon={TrendingUp}
        title="Crypto Market"
        subtitle="Top cryptocurrencies by market cap"
        badge="LIVE"
        action={
          <div className="flex items-center gap-1 bg-accent/30 rounded-lg p-0.5 border border-border/20">
            {(['1h', '24h', '7d'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  timeframe === tf ? 'bg-terracotta/15 text-terracotta shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tf}
              </button>
            ))}
            <button onClick={fetchData} className="btn-press p-1 rounded-md hover:bg-accent/50 transition-colors ml-0.5">
              <RefreshCw className="w-3 h-3 text-muted-foreground" />
            </button>
          </div>
        }
      />

      {selectedCoin && expanded && (
        <div className="mb-5 p-4 rounded-xl bg-gradient-to-br from-terracotta/5 to-gold/5 border border-terracotta/10 glass-highlight">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              {selectedCoin.image && !data?.mock ? (
                <img src={selectedCoin.image} alt={selectedCoin.name} className="w-10 h-10 rounded-full ring-2 ring-border/20" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-terracotta/20 flex items-center justify-center text-sm font-bold text-terracotta border border-terracotta/10">
                  {selectedCoin.symbol.charAt(0)}
                </div>
              )}
              <div>
                <h3 className="font-semibold text-base">{selectedCoin.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{selectedCoin.symbol}</span>
                  <span className="text-[9px] font-medium text-muted-foreground bg-accent/40 px-1.5 py-0.5 rounded">#{selectedCoin.marketCapRank}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold tabular-nums">{formatPrice(selectedCoin.currentPrice)}</div>
              <div className={`text-xs font-semibold flex items-center justify-end gap-0.5 ${
                (getChange(selectedCoin) || 0) >= 0 ? 'text-emerald-accent' : 'text-destructive'
              }`}>
                {(getChange(selectedCoin) || 0) >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {Math.abs(getChange(selectedCoin) || 0).toFixed(2)}% <span className="text-muted-foreground font-normal">({timeframe})</span>
              </div>
            </div>
          </div>
          {sparklineData.length > 0 && mounted && (
            <div className="h-24 -mx-2" style={{ minWidth: 100, minHeight: 96 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineData}>
                  <defs>
                    <linearGradient id="sparkGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--terracotta)" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="var(--terracotta)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="price" stroke="var(--terracotta)" fill="url(#sparkGradient)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex items-center justify-between mt-2 text-[10px] text-muted-foreground">
            <span>24h Range:</span>
            <span className="font-mono tabular-nums">{formatPrice(selectedCoin.low24h)} — {formatPrice(selectedCoin.high24h)}</span>
          </div>
        </div>
      )}

      <div className={`space-y-0.5 ${!expanded ? 'max-h-[300px]' : 'max-h-[500px]'} overflow-y-auto custom-scrollbar`}>
        {loading && !data ? (
          <LoadingSkeleton rows={5} />
        ) : (
          <AnimatePresence>
            {displayCoins?.map((coin, i) => {
              const change = getChange(coin)
              const isPositive = (change || 0) >= 0
              return (
                <motion.div
                  key={coin.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => expanded && setSelectedCoin(coin)}
                  className={`flex items-center gap-2.5 p-2 rounded-xl transition-colors ${
                    expanded ? 'cursor-pointer hover:bg-accent/30' : 'hover:bg-accent/30'
                  } ${selectedCoin?.id === coin.id ? 'bg-accent/40 ring-1 ring-terracotta/10' : ''}`}
                >
                  <span className="text-[10px] font-mono text-muted-foreground/60 w-4 text-center shrink-0">{coin.marketCapRank}</span>
                  {coin.image && !data?.mock ? (
                    <img src={coin.image} alt={coin.symbol} className="w-6 h-6 rounded-full shrink-0" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-terracotta/15 flex items-center justify-center text-[9px] font-bold text-terracotta shrink-0">
                      {coin.symbol.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{coin.symbol}</div>
                    <div className="text-[10px] text-muted-foreground truncate">{coin.name}</div>
                  </div>
                  {coin.sparkline?.length > 4 && mounted && (
                    <div className="w-14 h-5 shrink-0 hidden sm:block">
                      <AreaChart width={56} height={20} data={coin.sparkline.map((p, idx) => ({ p, idx }))}>
                        <Area type="monotone" dataKey="p" stroke={isPositive ? 'var(--emerald-accent)' : 'var(--destructive)'} fill="transparent" strokeWidth={1.2} dot={false} />
                      </AreaChart>
                    </div>
                  )}
                  <div className="text-right shrink-0 min-w-[80px]">
                    <div className="text-[13px] font-semibold tabular-nums">{formatPrice(coin.currentPrice)}</div>
                    <div className={`text-[10px] font-semibold flex items-center justify-end gap-0.5 ${isPositive ? 'text-emerald-accent' : 'text-destructive'}`}>
                      {isPositive ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                      {Math.abs(change || 0).toFixed(2)}%
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>

      {!expanded && data && (
        <div className="mt-3 pt-3 border-t border-border/30">
          <div className="grid grid-cols-3 gap-3">
            <StatItem label="Market Cap" value={formatMarketCap(data.coins.reduce((s, c) => s + c.marketCap, 0))} icon={BarChart3} />
            <StatItem label="BTC Dom" value="52.4%" />
            <StatItem label="Volume 24h" value={formatMarketCap(data.coins.reduce((s, c) => s + c.totalVolume, 0))} />
          </div>
        </div>
      )}
    </GlassCard>
  )
}
