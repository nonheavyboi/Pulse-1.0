'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import {
  Plane, TrendingUp, Trophy, Cloud, Newspaper, Activity,
  Satellite, Sun, Moon, Zap, Radio, Globe, Rocket, Coins
} from 'lucide-react'
import { FlightTracker } from '@/components/dashboard/flight-tracker'
import { CryptoDashboard } from '@/components/dashboard/crypto-dashboard'
import { FootballMatches } from '@/components/dashboard/football-matches'
import { WeatherWidget } from '@/components/dashboard/weather-widget'
import { NewsFeed } from '@/components/dashboard/news-feed'
import { EarthquakeMonitor } from '@/components/dashboard/earthquake-monitor'
import { ISSTracker } from '@/components/dashboard/iss-tracker'
import { SpaceXLaunches } from '@/components/dashboard/spacex-launches'
import { MarketTicker } from '@/components/dashboard/market-ticker'
import { HeroOverview } from '@/components/dashboard/hero-overview'
import { CurrencyExchange } from '@/components/dashboard/currency-exchange'
import { GlobalSearch } from '@/components/dashboard/global-search'

const NAV_ITEMS = [
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'crypto', label: 'Crypto', icon: TrendingUp },
  { id: 'football', label: 'Football', icon: Trophy },
  { id: 'weather', label: 'Weather', icon: Cloud },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'earthquakes', label: 'Seismic', icon: Activity },
  { id: 'iss', label: 'ISS', icon: Satellite },
  { id: 'spacex', label: 'SpaceX', icon: Rocket },
  { id: 'currency', label: 'Currency', icon: Coins },
]

export default function Home() {
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [isDark, setIsDark] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setCurrentTime(new Date())
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="min-h-screen flex flex-col mesh-bg noise-overlay">
      {/* Header */}
      <header className="glass-header sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative logo-icon-hover">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-terracotta to-gold flex items-center justify-center shadow-lg shadow-terracotta/20">
                  <Zap className="w-4.5 h-4.5 text-white" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-accent border-2 border-background live-pulse" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight gradient-text">Pulse</h1>
                <p className="text-[9px] text-muted-foreground tracking-[0.2em] uppercase -mt-0.5 font-medium">World Tracker</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-1 bg-accent/30 rounded-xl p-1 border border-border/20">
              <button
                onClick={() => setActiveSection(null)}
                className={`btn-press px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === null
                    ? 'bg-terracotta/15 text-terracotta shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                }`}
              >
                Dashboard
              </button>
              {NAV_ITEMS.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`btn-press flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeSection === item.id
                      ? 'bg-terracotta/15 text-terracotta shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                  }`}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Global Search */}
              <GlobalSearch onNavigate={(section) => setActiveSection(section)} />
              <div className="hidden sm:flex items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-accent/5 border border-emerald-accent/10">
                  <Radio className="w-3 h-3 text-emerald-accent live-pulse" />
                  <span className="text-[11px] font-semibold text-emerald-accent">LIVE</span>
                </div>
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-accent/30 border border-border/20">
                  <Globe className="w-3 h-3" />
                  {mounted && currentTime ? (
                    <>
                      <span className="text-[11px] font-medium">{formatDate(currentTime)}</span>
                      <span className="text-[11px] font-mono tabular-nums text-foreground">{formatTime(currentTime)}</span>
                    </>
                  ) : (
                    <span className="text-[11px] font-mono tabular-nums text-muted-foreground">--:--:--</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setIsDark(!isDark)}
                className="btn-press p-2 rounded-lg hover:bg-accent/50 transition-colors border border-transparent hover:border-border/30"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden overflow-x-auto custom-scrollbar mobile-nav-scroll pb-2 px-4">
          <div className="flex items-center gap-1 min-w-max">
            <button
              onClick={() => setActiveSection(null)}
              className={`btn-press px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeSection === null ? 'bg-terracotta/15 text-terracotta' : 'text-muted-foreground'
              }`}
            >
              All
            </button>
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`btn-press flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeSection === item.id ? 'bg-terracotta/15 text-terracotta' : 'text-muted-foreground'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        <AnimatePresence mode="wait">
          {activeSection === null ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="tab-transition-enter"
            >
              {/* Market Ticker */}
              <MarketTicker />

              {/* Hero Overview Stats */}
              <HeroOverview />

              {/* Dashboard Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 min-w-0">
                {/* Flights - Spans 2 cols */}
                <div className="md:col-span-2 lg:col-span-2">
                  <FlightTracker />
                </div>

                {/* SpaceX Launches */}
                <div>
                  <SpaceXLaunches />
                </div>

                {/* Crypto - Spans 2 cols */}
                <div className="md:col-span-2">
                  <CryptoDashboard />
                </div>

                {/* Football */}
                <div>
                  <FootballMatches />
                </div>

                {/* Weather */}
                <div>
                  <WeatherWidget />
                </div>

                {/* ISS Tracker */}
                <div>
                  <ISSTracker />
                </div>

                {/* Earthquakes */}
                <div>
                  <EarthquakeMonitor />
                </div>

                {/* Currency Exchange */}
                <div>
                  <CurrencyExchange />
                </div>

                {/* News - Spans full width */}
                <div className="md:col-span-2 lg:col-span-3">
                  <NewsFeed />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="tab-transition-enter"
            >
              {activeSection === 'flights' && <FlightTracker expanded />}
              {activeSection === 'crypto' && <CryptoDashboard expanded />}
              {activeSection === 'football' && <FootballMatches expanded />}
              {activeSection === 'weather' && <WeatherWidget expanded />}
              {activeSection === 'news' && <NewsFeed expanded />}
              {activeSection === 'earthquakes' && <EarthquakeMonitor expanded />}
              {activeSection === 'iss' && <ISSTracker expanded />}
              {activeSection === 'spacex' && <SpaceXLaunches expanded />}
              {activeSection === 'currency' && <CurrencyExchange expanded />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/30 py-3 sm:py-4 glass-card-static rounded-none border-x-0">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-terracotta" />
            <span className="font-medium">Pulse — Real-Time World Tracker</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent live-pulse" />
              All systems operational
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Powered by OpenSky, CoinGecko, Open-Meteo, USGS, SpaceX & more</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
