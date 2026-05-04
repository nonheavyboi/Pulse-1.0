'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader, LoadingSkeleton } from './glass-card'
import { Activity, Clock, RefreshCw, Waves } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Earthquake {
  id: string
  magnitude: number
  place: string
  time: number
  url: string
  tsunami: number
  significance: number
  type: string
  coordinates: number[]
  depth: number
}

interface EarthquakeData {
  earthquakes: Earthquake[]
  count: number
  lastUpdated: string
  mock?: boolean
}

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function getMagnitudeColor(mag: number): string {
  if (mag >= 7) return 'text-destructive bg-destructive/15'
  if (mag >= 5) return 'text-terracotta bg-terracotta/15'
  if (mag >= 4) return 'text-gold bg-gold/15'
  return 'text-emerald-accent bg-emerald-accent/15'
}

function getMagnitudeRing(mag: number): string {
  if (mag >= 7) return 'ring-destructive/30'
  if (mag >= 5) return 'ring-terracotta/30'
  if (mag >= 4) return 'ring-gold/30'
  return 'ring-emerald-accent/30'
}

export function EarthquakeMonitor({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<EarthquakeData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/earthquakes')
      const json = await res.json()
      setData(json)
    } catch {
      // Keep existing data
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 300000)
    return () => clearInterval(interval)
  }, [fetchData])

  const displayEarthquakes = expanded ? data?.earthquakes : data?.earthquakes?.slice(0, 6)
  const maxMag = Math.max(...(data?.earthquakes?.map(e => e.magnitude) || [1]))

  return (
    <GlassCard>
      <SectionHeader
        icon={Activity}
        title="Seismic Monitor"
        subtitle={`${data?.count || 0} earthquakes (2.5+M) today`}
        action={
          <button onClick={fetchData} className="btn-press p-1.5 rounded-lg hover:bg-accent/50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        }
      />

      <div className="flex items-center gap-2 mb-3 px-1">
        <span className="text-[10px] text-muted-foreground">2.5</span>
        <div className="flex-1 h-1.5 rounded-full bg-gradient-to-r from-emerald-accent/40 via-gold/40 via-terracotta/40 to-destructive/40" />
        <span className="text-[10px] text-muted-foreground">7.0+</span>
      </div>

      <div className={`space-y-1.5 ${!expanded ? 'max-h-[300px]' : 'max-h-[500px]'} overflow-y-auto custom-scrollbar`}>
        {loading && !data ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <AnimatePresence>
            {displayEarthquakes?.map((quake, i) => (
              <motion.div
                key={quake.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-accent/30 transition-colors"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ring-1 ${getMagnitudeColor(quake.magnitude)} ${getMagnitudeRing(quake.magnitude)}`}>
                  <span className="text-sm font-bold tabular-nums">{quake.magnitude.toFixed(1)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{quake.place}</div>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                    <span className="flex items-center gap-1">
                      <Waves className="w-3 h-3" />
                      {quake.depth.toFixed(1)} km deep
                    </span>
                    {quake.tsunami ? (
                      <span className="text-destructive font-medium">🌊 Tsunami</span>
                    ) : null}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeAgo(quake.time)}
                  </div>
                  <div className="w-12 h-1 rounded-full bg-accent mt-1.5 overflow-hidden">
                    <div className="h-full rounded-full bg-terracotta" style={{ width: `${(quake.magnitude / maxMag) * 100}%` }} />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </GlassCard>
  )
}
