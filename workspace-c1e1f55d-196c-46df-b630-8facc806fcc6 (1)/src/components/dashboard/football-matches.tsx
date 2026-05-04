'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader, LoadingSkeleton } from './glass-card'
import { Trophy, Clock, MapPin, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Match {
  id: string
  sport: string
  league: string
  homeTeam: string
  awayTeam: string
  homeScore: number | null
  awayScore: number | null
  status: string
  time: string
  date: string
  venue: string
  progress?: string | null
}

interface FootballData {
  events: Match[]
  recentResults: Match[]
  lastUpdated: string
  mock?: boolean
}

export function FootballMatches({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<FootballData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/football')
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

  const liveMatches = data?.events?.filter(m => m.status === 'Live') || []
  const upcomingMatches = data?.events?.filter(m => m.status === 'Upcoming') || []
  const finishedMatches = data?.events?.filter(m => m.status === 'Finished') || []

  const displayMatches = expanded
    ? [...liveMatches, ...upcomingMatches, ...finishedMatches]
    : (data?.events || []).slice(0, 5)

  const formatMatchTime = (time: string) => {
    if (!time) return ''
    const parts = time.split(':')
    if (parts.length >= 2) {
      const h = parseInt(parts[0])
      const m = parts[1]
      return `${h}:${m}`
    }
    return time
  }

  const getStatusBadge = (match: Match) => {
    if (match.status === 'Live') {
      return (
        <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-terracotta/15 text-terracotta border border-terracotta/10 live-ripple">
          <span className="w-1.5 h-1.5 rounded-full bg-terracotta live-pulse" />
          {match.progress || 'LIVE'}
        </span>
      )
    }
    if (match.status === 'Finished') {
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-muted/50 text-muted-foreground border border-border/20">FT</span>
    }
    return (
      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-accent/10 text-emerald-accent border border-emerald-accent/10">
        <Clock className="w-2.5 h-2.5" />
        {formatMatchTime(match.time)}
      </span>
    )
  }

  return (
    <GlassCard>
      <SectionHeader
        icon={Trophy}
        title="Football & Sports"
        subtitle="Live scores & upcoming matches"
        badge={liveMatches.length > 0 ? `${liveMatches.length} LIVE` : undefined}
        action={
          <button onClick={fetchData} className="btn-press p-1.5 rounded-lg hover:bg-accent/50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        }
      />

      <div className={`space-y-2 ${!expanded ? 'max-h-[350px]' : 'max-h-[500px]'} overflow-y-auto custom-scrollbar`}>
        {loading && !data ? (
          <LoadingSkeleton rows={4} variant="card" />
        ) : (
          <AnimatePresence>
            {displayMatches.map((match, i) => {
              const isLive = match.status === 'Live'
              const homeWinning = match.homeScore !== null && match.awayScore !== null && match.homeScore > match.awayScore
              const awayWinning = match.homeScore !== null && match.awayScore !== null && match.awayScore > match.homeScore

              return (
                <motion.div
                  key={match.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className={`p-3 rounded-xl transition-colors ${
                    isLive
                      ? 'bg-gradient-to-r from-terracotta/5 to-transparent border border-terracotta/10'
                      : 'bg-accent/15 hover:bg-accent/25 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{match.league}</span>
                    {getStatusBadge(match)}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${homeWinning ? 'font-semibold text-foreground' : 'font-medium text-foreground/80'}`}>{match.homeTeam}</span>
                      <span className={`text-sm font-mono tabular-nums min-w-[2rem] text-right ${match.homeScore !== null && homeWinning ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                        {match.homeScore !== null ? match.homeScore : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${awayWinning ? 'font-semibold text-foreground' : 'font-medium text-foreground/80'}`}>{match.awayTeam}</span>
                      <span className={`text-sm font-mono tabular-nums min-w-[2rem] text-right ${match.homeScore !== null && awayWinning ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                        {match.awayScore !== null ? match.awayScore : '—'}
                      </span>
                    </div>
                  </div>
                  {expanded && match.venue && (
                    <div className="flex items-center gap-1 mt-2 pt-2 border-t border-border/15 text-[10px] text-muted-foreground">
                      <MapPin className="w-2.5 h-2.5" />
                      {match.venue}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>
    </GlassCard>
  )
}
