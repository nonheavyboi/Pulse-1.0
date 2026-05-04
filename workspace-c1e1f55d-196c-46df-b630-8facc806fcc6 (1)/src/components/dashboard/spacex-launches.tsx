'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader } from './glass-card'
import { Rocket, Clock, RefreshCw, CheckCircle, XCircle, Calendar } from 'lucide-react'

interface LaunchData {
  nextLaunch: {
    id: string
    name: string
    dateUtc: string
    dateLocal: string
    datePrecision: string
    upcoming: boolean
    details: string | null
    flightNumber: number
  } | null
  latestLaunch: {
    id: string
    name: string
    dateUtc: string
    success: boolean
    details: string | null
    flightNumber: number
  } | null
  lastUpdated: string
  mock?: boolean
}

function getTimeUntil(dateUtc: string): string {
  const now = Date.now()
  const target = new Date(dateUtc).getTime()
  const diff = target - now

  if (diff < 0) return 'Launched!'

  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)

  if (days > 0) return `${days}d ${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`
  return `${minutes}m ${seconds}s`
}

function formatDate(dateUtc: string): string {
  return new Date(dateUtc).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function SpaceXLaunches({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<LaunchData | null>(null)
  const [loading, setLoading] = useState(true)
  const [countdown, setCountdown] = useState('')

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/spacex')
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

  // Update countdown every second
  useEffect(() => {
    const timer = setInterval(() => {
      if (data?.nextLaunch?.dateUtc) {
        setCountdown(getTimeUntil(data.nextLaunch.dateUtc))
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [data?.nextLaunch?.dateUtc])

  return (
    <GlassCard hover={false}>
      <SectionHeader
        icon={Rocket}
        title="SpaceX Launches"
        subtitle="Next & latest mission info"
        badge={data?.nextLaunch ? "NEXT" : undefined}
        action={
          <button onClick={fetchData} className="btn-press p-1.5 rounded-lg hover:bg-accent/50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        }
      />

      {loading && !data ? (
        <div className="space-y-3">
          <div className="h-24 rounded-xl bg-accent/30 shimmer" />
          <div className="h-16 rounded-xl bg-accent/30 shimmer" />
        </div>
      ) : (
        <div className="space-y-3">
          {/* Next Launch */}
          {data?.nextLaunch && (
            <div className="p-4 rounded-xl bg-gradient-to-br from-terracotta/5 to-gold/5 border border-terracotta/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-terracotta">Next Launch</span>
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-accent/10 text-emerald-accent border border-emerald-accent/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent live-pulse" />
                  T-{countdown}
                </span>
              </div>
              <h3 className="font-semibold text-sm mb-1">{data.nextLaunch.name}</h3>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDate(data.nextLaunch.dateUtc)}
                </span>
                <span className="flex items-center gap-1">
                  <Rocket className="w-3 h-3" />
                  Flight #{data.nextLaunch.flightNumber}
                </span>
              </div>
              {expanded && data.nextLaunch.details && (
                <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{data.nextLaunch.details}</p>
              )}
            </div>
          )}

          {/* Latest Launch */}
          {data?.latestLaunch && (
            <div className="p-3 rounded-xl bg-accent/15 border border-border/20">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Latest Launch</span>
                {data.latestLaunch.success ? (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-accent">
                    <CheckCircle className="w-3 h-3" />
                    Success
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-destructive">
                    <XCircle className="w-3 h-3" />
                    Failed
                  </span>
                )}
              </div>
              <h4 className="text-sm font-medium">{data.latestLaunch.name}</h4>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-1">
                <Clock className="w-3 h-3" />
                {formatDate(data.latestLaunch.dateUtc)}
              </div>
            </div>
          )}
        </div>
      )}
    </GlassCard>
  )
}
