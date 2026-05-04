'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader } from './glass-card'
import { Satellite, Clock, RefreshCw, Globe, Zap } from 'lucide-react'

interface ISSData {
  timestamp: number
  latitude: number
  longitude: number
  message: string
  lastUpdated: string
  mock?: boolean
}

function WorldMap({ lat, lon }: { lat: number; lon: number }) {
  const mapWidth = 320
  const mapHeight = 160
  const x = ((lon + 180) / 360) * mapWidth
  const y = ((90 - lat) / 180) * mapHeight

  const continents = [
    'M 35,25 L 75,18 L 95,28 L 105,42 L 100,55 L 85,60 L 75,58 L 65,55 L 50,60 L 35,55 L 28,42 Z',
    'M 65,70 L 80,68 L 88,78 L 85,95 L 78,115 L 70,120 L 62,110 L 58,92 L 60,78 Z',
    'M 140,22 L 155,20 L 165,25 L 162,35 L 155,40 L 148,42 L 140,38 L 135,30 Z',
    'M 140,48 L 158,45 L 170,50 L 175,65 L 170,85 L 162,100 L 150,105 L 140,98 L 135,80 L 132,62 L 135,52 Z',
    'M 165,18 L 195,15 L 230,20 L 255,28 L 265,38 L 260,52 L 245,55 L 230,48 L 215,45 L 195,42 L 180,35 L 170,28 Z',
    'M 235,88 L 258,85 L 268,92 L 265,105 L 255,110 L 242,108 L 235,100 Z',
  ]

  return (
    <div className="relative w-full" style={{ maxWidth: mapWidth, margin: '0 auto' }}>
      <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} className="w-full h-auto" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.1))' }}>
        <rect width={mapWidth} height={mapHeight} rx="8" className="fill-accent/30" />
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={(i + 1) * (mapHeight / 8)} x2={mapWidth} y2={(i + 1) * (mapHeight / 8)} className="stroke-border/20" strokeWidth={0.5} />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`v${i}`} x1={(i + 1) * (mapWidth / 12)} y1={0} x2={(i + 1) * (mapWidth / 12)} y2={mapHeight} className="stroke-border/20" strokeWidth={0.5} />
        ))}
        <line x1={0} y1={mapHeight / 2} x2={mapWidth} y2={mapHeight / 2} className="stroke-terracotta/20" strokeWidth={0.5} strokeDasharray="4 4" />
        {continents.map((path, i) => (
          <path key={i} d={path} className="fill-muted-foreground/15 stroke-muted-foreground/20" strokeWidth={0.5} />
        ))}
        <circle cx={x} cy={y} r={8} className="fill-terracotta/20">
          <animate attributeName="r" values="8;14;8" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0.1;0.5" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx={x} cy={y} r={4} className="fill-terracotta">
          <animate attributeName="r" values="4;5;4" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx={x} cy={y} r={1.5} className="fill-white" />
      </svg>
      <div
        className="absolute text-[10px] font-semibold text-terracotta whitespace-nowrap"
        style={{ left: `${(x / mapWidth) * 100}%`, top: `${(y / mapHeight) * 100}%`, transform: 'translate(8px, -8px)' }}
      >
        ISS
      </div>
    </div>
  )
}

function getRegion(lat: number, lon: number): string {
  if (lat > 23 && lon > -130 && lon < -60) return 'North America'
  if (lat > -10 && lat < 23 && lon > -100 && lon < -35) return 'Central/South America'
  if (lat > 35 && lon > -15 && lon < 50) return 'Europe'
  if (lat > -35 && lat < 35 && lon > -20 && lon < 55) return 'Africa'
  if (lat > 10 && lon > 50 && lon < 150) return 'Asia'
  if (lat > -50 && lat < 10 && lon > 90 && lon < 160) return 'Southeast Asia/Oceania'
  if (lat < -10 && lon > 110 && lon < 160) return 'Australia'
  if (lat > 50 && lon > 50 && lon < 180) return 'Northern Asia'
  return 'Over Ocean'
}

export function ISSTracker({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<ISSData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/iss')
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
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [fetchData])

  return (
    <GlassCard hover={false}>
      <SectionHeader
        icon={Satellite}
        title="ISS Tracker"
        subtitle="International Space Station position"
        badge="TRACKING"
        action={
          <button onClick={fetchData} className="btn-press p-1.5 rounded-lg hover:bg-accent/50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        }
      />

      {data && (
        <div className="mb-3">
          <WorldMap lat={data.latitude} lon={data.longitude} />
        </div>
      )}

      {data && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-lg bg-accent/20">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Latitude</div>
              <div className="text-sm font-semibold font-mono tabular-nums">
                {data.latitude.toFixed(4)}° {data.latitude >= 0 ? 'N' : 'S'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-accent/20">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Longitude</div>
              <div className="text-sm font-semibold font-mono tabular-nums">
                {data.longitude.toFixed(4)}° {data.longitude >= 0 ? 'E' : 'W'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Globe className="w-3 h-3" />
            <span>Flying over <strong className="text-foreground">{getRegion(data.latitude, data.longitude)}</strong></span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-gold" />Alt: ~408 km</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Speed: ~27,600 km/h</span>
          </div>
        </div>
      )}

      {loading && !data && (
        <div className="space-y-3">
          <div className="h-32 rounded-lg bg-accent/30 shimmer" />
          <div className="h-4 w-32 rounded bg-accent/30 shimmer" />
        </div>
      )}

      {expanded && (
        <div className="mt-3 pt-3 border-t border-border/30">
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div><div className="text-muted-foreground">Orbit Period</div><div className="font-semibold">92.65 min</div></div>
            <div><div className="text-muted-foreground">Inclination</div><div className="font-semibold">51.64°</div></div>
            <div><div className="text-muted-foreground">Orbits/Day</div><div className="font-semibold">15.54</div></div>
          </div>
        </div>
      )}
    </GlassCard>
  )
}
