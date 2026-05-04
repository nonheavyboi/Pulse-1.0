'use client'

import { useEffect, useState, useCallback } from 'react'
import { GlassCard, SectionHeader, LoadingSkeleton } from './glass-card'
import { Newspaper, MessageSquare, Clock, RefreshCw, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Story {
  id: number
  title: string
  url: string
  by: string
  score: number
  time: number
  descendants: number
  type: string
}

interface NewsData {
  stories: Story[]
  lastUpdated: string
  mock?: boolean
}

function timeAgo(timestamp: number): string {
  const seconds = Math.floor(Date.now() / 1000 - timestamp)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export function NewsFeed({ expanded = false }: { expanded?: boolean }) {
  const [data, setData] = useState<NewsData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/news')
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

  const displayStories = expanded ? data?.stories : data?.stories?.slice(0, 8)

  const getScoreColor = (score: number) => {
    if (score >= 500) return 'text-terracotta font-semibold'
    if (score >= 200) return 'text-gold font-medium'
    return 'text-muted-foreground'
  }

  return (
    <GlassCard>
      <SectionHeader
        icon={Newspaper}
        title="Tech News"
        subtitle="Top stories from Hacker News"
        action={
          <button onClick={fetchData} className="btn-press p-1.5 rounded-lg hover:bg-accent/50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        }
      />

      <div className={`grid ${expanded ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3' : 'grid-cols-1'} max-h-[400px] overflow-y-auto custom-scrollbar`}>
        {loading && !data ? (
          <LoadingSkeleton rows={5} variant="card" />
        ) : (
          <AnimatePresence>
            {displayStories?.map((story, i) => (
              <motion.a
                key={story.id}
                href={story.url || `https://news.ycombinator.com/item?id=${story.id}`}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="group p-3 rounded-xl bg-accent/15 hover:bg-accent/30 transition-all border border-transparent hover:border-border/30 block"
              >
                <div className="flex items-start gap-3">
                  <span className="text-xs font-mono text-muted-foreground shrink-0 mt-0.5">{i + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium leading-snug group-hover:text-terracotta transition-colors line-clamp-2">
                      {story.title}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                      <span className={getScoreColor(story.score)}>▲ {story.score}</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {story.descendants}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {timeAgo(story.time)}
                      </span>
                      <span>by {story.by}</span>
                    </div>
                  </div>
                  <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
                </div>
              </motion.a>
            ))}
          </AnimatePresence>
        )}
      </div>
    </GlassCard>
  )
}
