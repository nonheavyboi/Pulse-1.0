'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plane, TrendingUp, Activity, Satellite } from 'lucide-react'

interface OverviewStats {
  flightsTracked: number
  cryptoMarketCap: string
  earthquakes: number
  issAltitude: string
}

export function HeroOverview() {
  const [stats, setStats] = useState<OverviewStats>({
    flightsTracked: 0,
    cryptoMarketCap: '—',
    earthquakes: 0,
    issAltitude: '408 km',
  })

  useEffect(() => {
    let cancelled = false

    async function fetchOverview() {
      try {
        const [flights, crypto, earthquakes] = await Promise.allSettled([
          fetch('/api/flights').then(r => r.json()),
          fetch('/api/crypto').then(r => r.json()),
          fetch('/api/earthquakes').then(r => r.json()),
        ])

        if (cancelled) return

        setStats({
          flightsTracked: flights.status === 'fulfilled' ? flights.value.total || 0 : 0,
          cryptoMarketCap: crypto.status === 'fulfilled'
            ? `$${(crypto.value.coins.reduce((s: number, c: { marketCap: number }) => s + c.marketCap, 0) / 1e12).toFixed(2)}T`
            : '—',
          earthquakes: earthquakes.status === 'fulfilled' ? earthquakes.value.count || 0 : 0,
          issAltitude: '408 km',
        })
      } catch {
        // Keep existing stats
      }
    }

    fetchOverview()
    const interval = setInterval(fetchOverview, 30000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [])

  const statCards = [
    {
      icon: Plane,
      label: 'Flights Tracked',
      value: stats.flightsTracked.toLocaleString(),
      color: 'from-terracotta/20 to-terracotta/5',
      iconColor: 'text-terracotta',
      borderColor: 'border-terracotta/10',
    },
    {
      icon: TrendingUp,
      label: 'Crypto Market Cap',
      value: stats.cryptoMarketCap,
      color: 'from-emerald-accent/20 to-emerald-accent/5',
      iconColor: 'text-emerald-accent',
      borderColor: 'border-emerald-accent/10',
    },
    {
      icon: Activity,
      label: 'Earthquakes Today',
      value: stats.earthquakes.toString(),
      color: 'from-gold/20 to-gold/5',
      iconColor: 'text-gold',
      borderColor: 'border-gold/10',
    },
    {
      icon: Satellite,
      label: 'ISS Altitude',
      value: stats.issAltitude,
      color: 'from-chart-4/20 to-chart-4/5',
      iconColor: 'text-chart-4',
      borderColor: 'border-chart-4/10',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
      {statCards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
          className={`glass-card-static glass-highlight p-4 border ${card.borderColor} stat-card-hover`}
        >
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center mb-2.5`}>
            <card.icon className={`w-4 h-4 ${card.iconColor}`} />
          </div>
          <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-0.5">
            {card.label}
          </div>
          <div className="text-xl font-bold tabular-nums count-up">{card.value}</div>
        </motion.div>
      ))}
    </div>
  )
}
