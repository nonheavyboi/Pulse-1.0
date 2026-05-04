'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Plane, TrendingUp, Trophy, Cloud, Newspaper,
  Activity, Satellite, Rocket, Coins, Command, X
} from 'lucide-react'

interface SearchResult {
  id: string
  title: string
  subtitle: string
  category: string
  categoryIcon: typeof Plane
  section: string
}

interface CategoryGroup {
  category: string
  label: string
  icon: typeof Plane
  results: SearchResult[]
}

const CATEGORY_CONFIG: Record<string, { label: string; icon: typeof Plane }> = {
  flights: { label: 'Flights', icon: Plane },
  crypto: { label: 'Crypto', icon: TrendingUp },
  football: { label: 'Football', icon: Trophy },
  weather: { label: 'Weather', icon: Cloud },
  news: { label: 'News', icon: Newspaper },
  earthquakes: { label: 'Seismic', icon: Activity },
  iss: { label: 'ISS', icon: Satellite },
  spacex: { label: 'SpaceX', icon: Rocket },
  currency: { label: 'Currency', icon: Coins },
}

interface GlobalSearchProps {
  onNavigate?: (section: string) => void
}

export function GlobalSearch({ onNavigate }: GlobalSearchProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [allData, setAllData] = useState<Record<string, unknown>>({})
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Fetch all section data for search
  const fetchAllData = useCallback(async () => {
    const endpoints = ['flights', 'crypto', 'football', 'weather', 'news', 'earthquakes', 'iss', 'spacex', 'currency']
    const dataMap: Record<string, unknown> = {}

    await Promise.allSettled(
      endpoints.map(async (ep) => {
        try {
          const url = ep === 'currency' ? '/api/currency?base=USD' : `/api/${ep}`
          const res = await fetch(url)
          if (res.ok) {
            dataMap[ep] = await res.json()
          }
        } catch {
          // Skip failed endpoints
        }
      })
    )

    setAllData(dataMap)
  }, [])

  useEffect(() => {
    fetchAllData()
    const interval = setInterval(fetchAllData, 120000)
    return () => clearInterval(interval)
  }, [fetchAllData])

  // Build search results from data
  const buildResults = useCallback((searchQuery: string): SearchResult[] => {
    if (!searchQuery.trim()) return []
    const q = searchQuery.toLowerCase()
    const searchResults: SearchResult[] = []

    // Flights
    const flights = (allData.flights as { states?: Array<{ callsign?: string; originCountry?: string; icao24?: string }> } | null)?.states
    if (flights) {
      flights.forEach((f) => {
        if (f.callsign?.toLowerCase().includes(q) || f.originCountry?.toLowerCase().includes(q)) {
          searchResults.push({
            id: `flight-${f.icao24}`,
            title: f.callsign || 'Unknown Flight',
            subtitle: f.originCountry || 'Unknown Origin',
            category: 'flights',
            categoryIcon: Plane,
            section: 'flights',
          })
        }
      })
    }

    // Crypto
    const cryptoCoins = (allData.crypto as { coins?: Array<{ symbol?: string; name?: string; id?: string }> } | null)?.coins
    if (cryptoCoins) {
      cryptoCoins.forEach((c) => {
        if (c.symbol?.toLowerCase().includes(q) || c.name?.toLowerCase().includes(q)) {
          searchResults.push({
            id: `crypto-${c.id}`,
            title: `${c.name} (${c.symbol})`,
            subtitle: 'Cryptocurrency',
            category: 'crypto',
            categoryIcon: TrendingUp,
            section: 'crypto',
          })
        }
      })
    }

    // Football
    const footballEvents = (allData.football as { events?: Array<{ homeTeam?: string; awayTeam?: string; league?: string; id?: string }> } | null)?.events
    if (footballEvents) {
      footballEvents.forEach((m) => {
        const matchStr = `${m.homeTeam} ${m.awayTeam} ${m.league}`.toLowerCase()
        if (matchStr.includes(q)) {
          searchResults.push({
            id: `football-${m.id}`,
            title: `${m.homeTeam} vs ${m.awayTeam}`,
            subtitle: m.league || 'Football Match',
            category: 'football',
            categoryIcon: Trophy,
            section: 'football',
          })
        }
      })
    }

    // Weather
    const weatherCities = (allData.weather as { cities?: Array<{ name?: string }> } | null)?.cities
    if (weatherCities) {
      weatherCities.forEach((c) => {
        if (c.name?.toLowerCase().includes(q)) {
          searchResults.push({
            id: `weather-${c.name}`,
            title: c.name,
            subtitle: 'Weather',
            category: 'weather',
            categoryIcon: Cloud,
            section: 'weather',
          })
        }
      })
    }

    // News
    const newsStories = (allData.news as { stories?: Array<{ title?: string; by?: string; id?: number }> } | null)?.stories
    if (newsStories) {
      newsStories.forEach((s) => {
        if (s.title?.toLowerCase().includes(q) || s.by?.toLowerCase().includes(q)) {
          searchResults.push({
            id: `news-${s.id}`,
            title: s.title || 'Untitled',
            subtitle: `by ${s.by || 'Unknown'}`,
            category: 'news',
            categoryIcon: Newspaper,
            section: 'news',
          })
        }
      })
    }

    // Earthquakes
    const earthquakes = (allData.earthquakes as { earthquakes?: Array<{ place?: string; id?: string; magnitude?: number }> } | null)?.earthquakes
    if (earthquakes) {
      earthquakes.forEach((e) => {
        if (e.place?.toLowerCase().includes(q)) {
          searchResults.push({
            id: `quake-${e.id}`,
            title: e.place || 'Unknown Location',
            subtitle: `M${e.magnitude?.toFixed(1) || '?'} Earthquake`,
            category: 'earthquakes',
            categoryIcon: Activity,
            section: 'earthquakes',
          })
        }
      })
    }

    // ISS
    const iss = allData.iss as { latitude?: number; longitude?: number } | null
    if (iss) {
      if ('iss'.includes(q) || 'space station'.includes(q) || 'satellite'.includes(q)) {
        searchResults.push({
          id: 'iss-tracker',
          title: 'ISS Tracker',
          subtitle: `Lat: ${iss.latitude?.toFixed(2)}, Lon: ${iss.longitude?.toFixed(2)}`,
          category: 'iss',
          categoryIcon: Satellite,
          section: 'iss',
        })
      }
    }

    // SpaceX
    const spacex = allData.spacex as { nextLaunch?: { name?: string }; latestLaunch?: { name?: string } } | null
    if (spacex) {
      const launchName = spacex.nextLaunch?.name || spacex.latestLaunch?.name || ''
      if (launchName.toLowerCase().includes(q) || 'spacex'.includes(q) || 'rocket'.includes(q) || 'launch'.includes(q)) {
        searchResults.push({
          id: 'spacex-launches',
          title: launchName || 'SpaceX Launches',
          subtitle: 'SpaceX',
          category: 'spacex',
          categoryIcon: Rocket,
          section: 'spacex',
        })
      }
    }

    // Currency
    const currency = allData.currency as { base?: string; rates?: Record<string, number> } | null
    if (currency) {
      const currencyStr = `${currency.base} ${Object.keys(currency.rates || {}).join(' ')}`.toLowerCase()
      if (currencyStr.includes(q) || 'currency exchange rate forex'.includes(q)) {
        Object.entries(currency.rates || {}).forEach(([code, rate]) => {
          if (code.toLowerCase().includes(q) || 'currency exchange'.includes(q)) {
            searchResults.push({
              id: `currency-${code}`,
              title: `${currency.base}/${code}`,
              subtitle: `Rate: ${rate.toFixed(4)}`,
              category: 'currency',
              categoryIcon: Coins,
              section: 'currency',
            })
          }
        })
      }
    }

    return searchResults.slice(0, 30) // Limit results
  }, [allData])

  // Update results when query changes
  useEffect(() => {
    const newResults = buildResults(query)
    setResults(newResults)
    setSelectedIndex(0)
  }, [query, buildResults])

  // Keyboard shortcut to open (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(prev => !prev)
        if (!isOpen) {
          setTimeout(() => inputRef.current?.focus(), 100)
        }
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false)
        setQuery('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  // Keyboard navigation within results
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault()
      handleSelect(results[selectedIndex])
    }
  }

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`)
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: 'nearest' })
      }
    }
  }, [selectedIndex])

  const handleSelect = (result: SearchResult) => {
    setIsOpen(false)
    setQuery('')
    onNavigate?.(result.section)
  }

  // Group results by category
  const groupedResults: CategoryGroup[] = []
  const categoryOrder = ['flights', 'crypto', 'football', 'weather', 'news', 'earthquakes', 'iss', 'spacex', 'currency']
  categoryOrder.forEach(cat => {
    const catResults = results.filter(r => r.category === cat)
    if (catResults.length > 0) {
      const config = CATEGORY_CONFIG[cat]
      groupedResults.push({
        category: cat,
        label: config.label,
        icon: config.icon,
        results: catResults,
      })
    }
  })

  let flatIndex = 0

  return (
    <>
      {/* Search trigger button */}
      <button
        onClick={() => {
          setIsOpen(true)
          setTimeout(() => inputRef.current?.focus(), 100)
        }}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/30 border border-border/20 text-sm text-muted-foreground hover:bg-accent/50 hover:border-border/40 transition-all"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="hidden sm:inline text-[12px]">Search...</span>
        <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-medium bg-accent/60 border border-border/30 text-muted-foreground">
          <Command className="w-2 h-2" />K
        </kbd>
      </button>

      {/* Search overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[100] bg-background/60 backdrop-blur-sm"
              onClick={() => { setIsOpen(false); setQuery('') }}
            />

            {/* Search modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="fixed top-[15%] left-1/2 -translate-x-1/2 z-[101] w-[90vw] max-w-xl"
            >
              <div className="glass-card glass-highlight p-0 overflow-hidden shadow-2xl border border-border/30">
                {/* Search input */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-border/20">
                  <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search flights, crypto, matches, weather, news..."
                    className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-muted-foreground"
                  />
                  {query && (
                    <button onClick={() => setQuery('')} className="p-0.5 rounded hover:bg-accent/50 transition-colors">
                      <X className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  )}
                  <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-medium bg-accent/60 border border-border/30 text-muted-foreground shrink-0">
                    ESC
                  </kbd>
                </div>

                {/* Results */}
                <div ref={listRef} className="max-h-[50vh] overflow-y-auto custom-scrollbar">
                  {!query.trim() ? (
                    <div className="px-4 py-8 text-center">
                      <Search className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Start typing to search across all sections</p>
                      <p className="text-[11px] text-muted-foreground/60 mt-1">
                        Flights · Crypto · Football · Weather · News · Earthquakes · ISS · SpaceX · Currency
                      </p>
                    </div>
                  ) : results.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <Search className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No results found for &ldquo;{query}&rdquo;</p>
                    </div>
                  ) : (
                    <div className="py-2">
                      {groupedResults.map((group) => (
                        <div key={group.category}>
                          <div className="flex items-center gap-2 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            <group.icon className="w-3 h-3" />
                            {group.label}
                                            <span className="ml-auto text-[9px] bg-accent/40 px-1.5 py-0.5 rounded-full">
              {group.results.length}
            </span>
                          </div>
                          {group.results.map((result) => {
                            const currentIndex = flatIndex++
                            return (
                              <button
                                key={result.id}
                                data-index={currentIndex}
                                onClick={() => handleSelect(result)}
                                onMouseEnter={() => setSelectedIndex(currentIndex)}
                                className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-colors ${
                                  selectedIndex === currentIndex
                                    ? 'bg-terracotta/10 text-foreground'
                                    : 'text-foreground/80 hover:bg-accent/30'
                                }`}
                              >
                                <group.icon className={`w-4 h-4 shrink-0 ${
                                  selectedIndex === currentIndex ? 'text-terracotta' : 'text-muted-foreground'
                                }`} />
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-medium truncate">{result.title}</div>
                                  <div className="text-[11px] text-muted-foreground truncate">{result.subtitle}</div>
                                </div>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-accent/40 text-muted-foreground shrink-0">
                                  {group.label}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-4 py-2 border-t border-border/20 text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1 py-0.5 rounded bg-accent/40 text-[9px]">↑↓</kbd> Navigate
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1 py-0.5 rounded bg-accent/40 text-[9px]">↵</kbd> Select
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1 py-0.5 rounded bg-accent/40 text-[9px]">esc</kbd> Close
                    </span>
                  </div>
                  <span>{results.length} result{results.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
