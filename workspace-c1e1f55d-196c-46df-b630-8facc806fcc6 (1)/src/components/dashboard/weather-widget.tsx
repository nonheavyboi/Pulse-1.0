'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader, LoadingSkeleton } from './glass-card'
import { Cloud, Droplets, Wind, Eye, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'

interface CityWeather {
  name: string
  current: {
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    weather_code: number
    wind_speed_10m: number
    wind_direction_10m: number
    pressure_msl?: number
  }
  daily?: {
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    weather_code: number[]
  }
  timezone: string
}

interface WeatherData {
  cities: CityWeather[]
  lastUpdated: string
  mock?: boolean
}

function getWeatherIcon(code: number) {
  if (code <= 1) return '☀️'
  if (code <= 3) return '⛅'
  if (code <= 48) return '🌫️'
  if (code <= 55) return '🌦️'
  if (code <= 65) return '🌧️'
  if (code <= 75) return '❄️'
  if (code <= 82) return '🌧️'
  if (code >= 95) return '⛈️'
  return '🌤️'
}

function getWeatherLabel(code: number) {
  const labels: Record<number, string> = {
    0: 'Clear', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Rime Fog', 51: 'Drizzle', 53: 'Drizzle', 55: 'Dense Drizzle',
    61: 'Light Rain', 63: 'Rain', 65: 'Heavy Rain',
    71: 'Light Snow', 73: 'Snow', 75: 'Heavy Snow',
    80: 'Showers', 81: 'Showers', 82: 'Heavy Showers',
    95: 'Thunderstorm', 96: 'Thunderstorm',
  }
  return labels[code] || 'Fair'
}

function getWindDirection(deg: number) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  return dirs[Math.round(deg / 22.5) % 16]
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function WeatherWidget({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedCity, setSelectedCity] = useState(0)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/weather')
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
    const interval = setInterval(fetchData, 600000)
    return () => clearInterval(interval)
  }, [fetchData])

  const displayCities = expanded ? data?.cities : data?.cities?.slice(0, 4)
  const city = data?.cities?.[selectedCity]

  return (
    <GlassCard>
      <SectionHeader
        icon={Cloud}
        title="Global Weather"
        subtitle={`${data?.cities?.length || 8} cities worldwide`}
        action={
          <button onClick={fetchData} className="btn-press p-1.5 rounded-lg hover:bg-accent/50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        }
      />

      {expanded && city && (
        <div className="mb-5 p-4 rounded-xl bg-gradient-to-br from-gold/5 to-emerald-accent/5 border border-border/30">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">{city.name}</h3>
            <span className="text-3xl">{getWeatherIcon(city.current.weather_code)}</span>
          </div>
          <div className="text-4xl font-light tabular-nums mb-1">{Math.round(city.current.temperature_2m)}°C</div>
          <div className="text-sm text-muted-foreground mb-3">
            {getWeatherLabel(city.current.weather_code)} • Feels like {Math.round(city.current.apparent_temperature)}°C
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              <Droplets className="w-3.5 h-3.5 text-chart-4" />
              <span>{city.current.relative_humidity_2m}%</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <Wind className="w-3.5 h-3.5 text-emerald-accent" />
              <span>{Math.round(city.current.wind_speed_10m)} km/h {getWindDirection(city.current.wind_direction_10m)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <Eye className="w-3.5 h-3.5 text-terracotta" />
              <span>{Math.round(city.current.pressure_msl || 1013)} hPa</span>
            </div>
          </div>
          {city.daily && (
            <div className="mt-4 pt-3 border-t border-border/30">
              <div className="flex items-center justify-between">
                {city.daily.weather_code.map((code, i) => {
                  const today = new Date()
                  today.setDate(today.getDate() + i)
                  return (
                    <div key={i} className="text-center">
                      <div className="text-[10px] text-muted-foreground">{DAY_NAMES[today.getDay()]}</div>
                      <div className="text-lg my-0.5">{getWeatherIcon(code)}</div>
                      <div className="text-[11px] font-medium">{Math.round(city.daily!.temperature_2m_max[i])}°</div>
                      <div className="text-[10px] text-muted-foreground">{Math.round(city.daily!.temperature_2m_min[i])}°</div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        {loading && !data ? (
          <LoadingSkeleton rows={4} />
        ) : (
          displayCities?.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => expanded && setSelectedCity(i)}
              className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${
                expanded ? 'cursor-pointer hover:bg-accent/30' : 'hover:bg-accent/30'
              } ${selectedCity === i ? 'bg-accent/40' : ''}`}
            >
              <span className="text-xl shrink-0">{getWeatherIcon(c.current.weather_code)}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-[11px] text-muted-foreground">{getWeatherLabel(c.current.weather_code)}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-semibold tabular-nums">{Math.round(c.current.temperature_2m)}°C</div>
                <div className="text-[10px] text-muted-foreground tabular-nums">
                  {c.daily ? `${Math.round(c.daily.temperature_2m_max[0])}°/${Math.round(c.daily.temperature_2m_min[0])}°` : ''}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </GlassCard>
  )
}
