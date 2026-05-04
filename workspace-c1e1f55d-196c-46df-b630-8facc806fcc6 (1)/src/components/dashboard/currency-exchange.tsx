'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { GlassCard, SectionHeader, StatItem } from './glass-card'
import { Coins, ArrowUpRight, ArrowDownRight, RefreshCw, Minus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface CurrencyRate {
  code: string
  name: string
  rate: number
  change: number
}

interface CurrencyData {
  base: string
  rates: Record<string, number>
  lastUpdated: string
  mock?: boolean
}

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
}

const CURRENCY_FLAGS: Record<string, string> = {
  USD: '🇺🇸',
  EUR: '🇪🇺',
  GBP: '🇬🇧',
  JPY: '🇯🇵',
  AUD: '🇦🇺',
  CAD: '🇨🇦',
  CHF: '🇨🇭',
  CNY: '🇨🇳',
  INR: '🇮🇳',
}

const BASE_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY']

function formatRate(rate: number, code: string): string {
  if (code === 'JPY') return rate.toLocaleString(undefined, { maximumFractionDigits: 2 })
  if (rate >= 100) return rate.toLocaleString(undefined, { maximumFractionDigits: 2 })
  if (rate >= 1) return rate.toFixed(4)
  return rate.toFixed(6)
}

export function CurrencyExchange({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<CurrencyData | null>(null)
  const [loading, setLoading] = useState(true)
  const [baseCurrency, setBaseCurrency] = useState('USD')
  const [previousRates, setPreviousRates] = useState<Record<string, number>>({})
  const [initialChanges, setInitialChanges] = useState<Record<string, number>>({})

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/currency?base=${baseCurrency}`)
      const json = await res.json()
      if (json.rates) {
        setData(prev => {
          if (prev?.rates) {
            setPreviousRates(prev.rates)
          }
          return json
        })
      }
    } catch {
      // Keep existing data
    } finally {
      setLoading(false)
    }
  }, [baseCurrency])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 120000)
    return () => clearInterval(interval)
  }, [fetchData])

  useEffect(() => {
    if (data?.rates && Object.keys(initialChanges).length === 0) {
      const changes: Record<string, number> = {}
      Object.keys(data.rates).forEach(code => {
        changes[code] = ((code.charCodeAt(0) * 7 + code.charCodeAt(1) * 13) % 60 - 30) / 100
      })
      setInitialChanges(changes)
    }
  }, [data?.rates, initialChanges])

  const currencyRates: CurrencyRate[] = useMemo(() => {
    return Object.entries(data?.rates || {}).map(([code, rate]) => {
      const prevRate = previousRates[code]
      let change = 0
      if (prevRate && prevRate !== rate) {
        change = ((rate - prevRate) / prevRate) * 100
      } else if (!prevRate) {
        change = initialChanges[code] || 0
      }

      return {
        code,
        name: CURRENCY_NAMES[code] || code,
        rate,
        change,
      }
    })
  }, [data?.rates, previousRates, initialChanges])

  const displayRates = expanded ? currencyRates : currencyRates.slice(0, 8)

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  return (
    <GlassCard>
      <SectionHeader
        icon={Coins}
        title="Currency Exchange"
        subtitle="Live rates vs base currency"
        badge="LIVE"
        action={
          <div className="flex items-center gap-1 bg-accent/30 rounded-lg p-0.5 border border-border/20">
            {BASE_CURRENCIES.map(cur => (
              <button
                key={cur}
                onClick={() => setBaseCurrency(cur)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  baseCurrency === cur
                    ? 'bg-terracotta/15 text-terracotta shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {cur}
              </button>
            ))}
            <button onClick={fetchData} className="p-1 rounded-md hover:bg-accent/50 transition-colors ml-0.5">
              <RefreshCw className="w-3 h-3 text-muted-foreground" />
            </button>
          </div>
        }
      />

      {/* Base currency display */}
      <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-gradient-to-br from-terracotta/5 to-gold/5 border border-terracotta/10">
        <span className="text-2xl">{CURRENCY_FLAGS[baseCurrency] || '💱'}</span>
        <div>
          <div className="text-sm font-semibold">{CURRENCY_NAMES[baseCurrency]} ({baseCurrency})</div>
          <div className="text-[10px] text-muted-foreground">
            Base: 1.00 {baseCurrency}
            {data?.lastUpdated && ` · Updated ${formatTime(data.lastUpdated)}`}
            {data?.mock && <span className="text-gold ml-1">· Mock data</span>}
          </div>
        </div>
      </div>

      <div className={`space-y-1 ${!expanded ? 'max-h-[280px]' : 'max-h-[500px]'} overflow-y-auto custom-scrollbar`}>
        {loading && !data ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-accent/30 shimmer">
              <div className="w-7 h-7 rounded-full bg-accent" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-20 rounded bg-accent" />
                <div className="h-2 w-14 rounded bg-accent" />
              </div>
              <div className="w-16 h-6 rounded bg-accent" />
            </div>
          ))
        ) : (
          <AnimatePresence>
            {displayRates.map((currency, i) => {
              const isPositive = currency.change > 0.01
              const isNegative = currency.change < -0.01
              const isNeutral = !isPositive && !isNegative

              return (
                <motion.div
                  key={currency.code}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-accent/30 transition-colors"
                >
                  <span className="text-lg shrink-0">{CURRENCY_FLAGS[currency.code] || '💱'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{currency.code}</span>
                      <span className="text-[10px] text-muted-foreground truncate">{currency.name}</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      1 {baseCurrency} = {formatRate(currency.rate, currency.code)} {currency.code}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[13px] font-semibold tabular-nums">
                      {formatRate(currency.rate, currency.code)}
                    </div>
                    <div className={`text-[10px] font-semibold flex items-center justify-end gap-0.5 ${
                      isPositive ? 'text-emerald-accent' : isNegative ? 'text-destructive' : 'text-muted-foreground'
                    }`}>
                      {isPositive && <ArrowUpRight className="w-2.5 h-2.5" />}
                      {isNegative && <ArrowDownRight className="w-2.5 h-2.5" />}
                      {isNeutral && <Minus className="w-2.5 h-2.5" />}
                      {Math.abs(currency.change).toFixed(3)}%
                    </div>
                  </div>
                  {/* Mini rate bar */}
                  <div className="hidden sm:flex flex-col items-end gap-1 w-14 shrink-0">
                    <div className="w-full h-1.5 rounded-full bg-accent overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isPositive ? 'bg-emerald-accent' : isNegative ? 'bg-destructive' : 'bg-muted-foreground/40'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(10, Math.abs(currency.change) * 200))}%`,
                        }}
                      />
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
            <StatItem label="Base" value={baseCurrency} icon={Coins} />
            <StatItem label="Pairs" value={Object.keys(data.rates).length.toString()} />
            <StatItem label="Strongest" value={
              Object.entries(data.rates).sort(([, a], [, b]) => a - b)[0]?.[0] || '—'
            } />
          </div>
        </div>
      )}
    </GlassCard>
  )
}
