'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader, LoadingSkeleton } from './glass-card'
import { Plane, MapPin, ArrowUp, ArrowDown, Minus, RefreshCw, Clock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Flight {
  icao24: string
  callsign: string
  originCountry: string
  longitude: number | null
  latitude: number | null
  baroAltitude: number | null
  velocity: number | null
  heading: number | null
  verticalRate: number | null
  onGround: boolean
}

interface FlightData {
  time: number
  states: Flight[]
  total: number
  displayed: number
  mock?: boolean
}

export function FlightTracker({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<FlightData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'altitude' | 'speed' | 'country'>('altitude')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true)
    try {
      const res = await fetch('/api/flights')
      const json = await res.json()
      setData(json)
      setLastUpdated(new Date())
    } catch {
      // Keep existing data
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => fetchData(), 30000)
    return () => clearInterval(interval)
  }, [fetchData])

  const filteredFlights = data?.states?.filter(f => {
    if (!search) return true
    const s = search.toLowerCase()
    return f.callsign?.toLowerCase().includes(s) || f.originCountry?.toLowerCase().includes(s)
  }) || []

  const sortedFlights = [...filteredFlights].sort((a, b) => {
    if (sortBy === 'altitude') return (b.baroAltitude || 0) - (a.baroAltitude || 0)
    if (sortBy === 'speed') return (b.velocity || 0) - (a.velocity || 0)
    return a.originCountry?.localeCompare(b.originCountry || '') || 0
  })

  const displayFlights = expanded ? sortedFlights : sortedFlights.slice(0, 6)

  const getVerticalIndicator = (vr: number | null) => {
    if (!vr || Math.abs(vr) < 0.5) return <Minus className="w-3 h-3 text-muted-foreground" />
    if (vr > 0) return <ArrowUp className="w-3 h-3 text-emerald-accent" />
    return <ArrowDown className="w-3 h-3 text-terracotta" />
  }

  const formatAltitude = (alt: number | null) => {
    if (!alt) return '—'
    return `${Math.round(alt * 3.281).toLocaleString()} ft`
  }

  const formatSpeed = (vel: number | null) => {
    if (!vel) return '—'
    return `${Math.round(vel * 3.6)} km/h`
  }

  const formatLastUpdated = () => {
    if (!lastUpdated) return ''
    return lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  }

  return (
    <GlassCard>
      <SectionHeader
        icon={Plane}
        title="Flight Tracker"
        subtitle={data ? `${data.total.toLocaleString()} aircraft tracked globally` : 'Loading...'}
        badge="LIVE"
        action={
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-[10px] text-muted-foreground hidden sm:flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" />
                {formatLastUpdated()}
              </span>
            )}
            <button
              onClick={() => fetchData(true)}
              className={`btn-press p-1.5 rounded-lg hover:bg-accent/50 transition-all ${refreshing ? 'animate-spin' : ''}`}
              aria-label="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </div>
        }
      />

      {expanded && (
        <div className="flex items-center gap-2 mb-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search flights or countries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-accent/50 border border-border/50 text-sm focus:outline-none focus:ring-1 focus:ring-terracotta/30 placeholder:text-muted-foreground"
            />
            <Plane className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 rounded-lg bg-accent/50 border border-border/50 text-sm focus:outline-none"
          >
            <option value="altitude">Altitude</option>
            <option value="speed">Speed</option>
            <option value="country">Country</option>
          </select>
        </div>
      )}

      {data && displayFlights.length > 0 && (
        <div className="flex items-center gap-3 px-3 pb-2 text-[10px] font-medium text-muted-foreground uppercase tracking-wider border-b border-border/20 mb-1">
          <span className="w-10 shrink-0" />
          <span className="flex-1">Flight</span>
          <span className="text-right w-20 hidden sm:block">Altitude</span>
          <span className="text-right w-16 hidden sm:block">Speed</span>
          <span className="text-right w-12">V/S</span>
        </div>
      )}

      <div className="space-y-0.5 max-h-[400px] overflow-y-auto custom-scrollbar">
        {loading && !data ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <AnimatePresence>
            {displayFlights.map((flight, i) => (
              <motion.div
                key={flight.icao24 + i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-accent/30 transition-colors group"
              >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-terracotta/20 to-gold/10 flex items-center justify-center shrink-0 relative border border-terracotta/10">
                  <Plane
                    className="w-3.5 h-3.5 text-terracotta transition-transform"
                    style={{ transform: `rotate(${(flight.heading || 0) - 45}deg)` }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold font-mono tracking-tight">{flight.callsign}</span>
                    {flight.onGround && (
                      <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-muted/80 text-muted-foreground font-semibold uppercase">Ground</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <MapPin className="w-2.5 h-2.5" />
                    <span className="truncate">{flight.originCountry}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0">
                  <div className="text-right hidden sm:block w-20">
                    <div className="font-mono font-medium tabular-nums text-[12px]">{formatAltitude(flight.baroAltitude)}</div>
                  </div>
                  <div className="text-right hidden sm:block w-16">
                    <div className="font-mono font-medium tabular-nums text-[12px]">{formatSpeed(flight.velocity)}</div>
                  </div>
                  <div className="text-right w-12">
                    <div className="flex items-center justify-end gap-0.5">
                      {getVerticalIndicator(flight.verticalRate)}
                      <span className="font-mono text-[11px] tabular-nums">
                        {flight.verticalRate ? `${Math.abs(Math.round(flight.verticalRate * 196.85))}` : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {!expanded && data && (
        <div className="mt-3 pt-3 border-t border-border/30 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Showing {displayFlights.length} of {data.total.toLocaleString()} flights</span>
          {lastUpdated && (
            <span className="flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              Updated {formatLastUpdated()}
            </span>
          )}
        </div>
      )}
    </GlassCard>
  )
}
