'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  expanded?: boolean
  hover?: boolean
  delay?: number
  variant?: 'default' | 'frosted'
}

export function GlassCard({ children, className, expanded, hover = true, delay = 0, variant = 'default' }: GlassCardProps) {
  const glassClass = variant === 'frosted'
    ? 'glass-card-frosted glass-highlight'
    : hover
      ? 'glass-card glass-highlight'
      : 'glass-card-static glass-highlight'

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay }}
      className={cn(
        glassClass,
        'liquid-glow glass-shine-anim p-5 sm:p-6',
        expanded && 'w-full',
        hover && 'interactive-glow',
        className
      )}
    >
      {children}
    </motion.div>
  )
}

/* ==============================
   LOADING SKELETON COMPONENT
   ============================== */

interface LoadingSkeletonProps {
  rows?: number
  className?: string
  variant?: 'list' | 'card' | 'stats'
}

export function LoadingSkeleton({ rows = 4, className, variant = 'list' }: LoadingSkeletonProps) {
  if (variant === 'stats') {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'skeleton-glass p-4 skeleton-stagger-' + (i + 1),
              className
            )}
          >
            <div className="w-8 h-8 rounded-lg skeleton-glass skeleton-stagger-2 mb-2.5" />
            <div className="h-2.5 w-20 rounded skeleton-glass skeleton-stagger-3 mb-1.5" />
            <div className="h-5 w-16 rounded skeleton-glass skeleton-stagger-4" />
          </div>
        ))}
      </div>
    )
  }

  if (variant === 'card') {
    return (
      <div className={cn('space-y-3', className)}>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'skeleton-glass p-4 skeleton-stagger-' + Math.min(i + 1, 6),
              className
            )}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg skeleton-glass skeleton-stagger-2" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 rounded skeleton-glass skeleton-stagger-3" />
                <div className="h-2 w-36 rounded skeleton-glass skeleton-stagger-4" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-10 rounded-lg skeleton-glass skeleton-stagger-5" />
              <div className="h-10 rounded-lg skeleton-glass skeleton-stagger-5" />
              <div className="h-10 rounded-lg skeleton-glass skeleton-stagger-6" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className={cn('space-y-1', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'flex items-center gap-3 p-2.5 rounded-xl skeleton-stagger-' + Math.min(i + 1, 6),
            className
          )}
        >
          <div className="w-8 h-8 rounded-lg skeleton-glass skeleton-stagger-2 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-20 rounded skeleton-glass skeleton-stagger-3" />
            <div className="h-2 w-14 rounded skeleton-glass skeleton-stagger-4" />
          </div>
          <div className="w-16 h-6 rounded skeleton-glass skeleton-stagger-5 shrink-0" />
        </div>
      ))}
    </div>
  )
}

export function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  badge,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  subtitle?: string
  badge?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-terracotta/15 to-terracotta/5 flex items-center justify-center shrink-0 border border-terracotta/10">
          <Icon className="w-4.5 h-4.5 text-terracotta" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight">{title}</h2>
            {badge && (
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-accent/10 text-emerald-accent border border-emerald-accent/10">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent live-pulse" />
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

export function StatItem({
  label,
  value,
  change,
  icon: Icon,
}: {
  label: string
  value: string
  change?: number
  icon?: React.ComponentType<{ className?: string }>
}) {
  const isPositive = change && change > 0
  const isNegative = change && change < 0

  return (
    <div className="flex flex-col gap-1 p-3 rounded-xl bg-accent/20 border border-border/20 stat-card-hover">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {Icon && <Icon className="w-3 h-3" />}
        <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-lg font-semibold tabular-nums count-up">{value}</span>
        {change !== undefined && (
          <span className={cn(
            'text-[11px] font-medium flex items-center gap-0.5',
            isPositive && 'text-emerald-accent',
            isNegative && 'text-destructive',
          )}>
            {isPositive && '↑'}
            {isNegative && '↓'}
            {Math.abs(change).toFixed(2)}%
          </span>
        )}
      </div>
    </div>
  )
}

export function MiniStat({
  label,
  value,
  color,
}: {
  label: string
  value: string | number
  color?: 'terracotta' | 'emerald' | 'gold' | 'blue' | 'default'
}) {
  const colorMap = {
    terracotta: 'text-terracotta bg-terracotta/10 border-terracotta/10',
    emerald: 'text-emerald-accent bg-emerald-accent/10 border-emerald-accent/10',
    gold: 'text-gold bg-gold/10 border-gold/10',
    blue: 'text-chart-4 bg-chart-4/10 border-chart-4/10',
    default: 'text-foreground bg-accent/30 border-border/20',
  }

  return (
    <div className={cn('px-2.5 py-1.5 rounded-lg border', colorMap[color || 'default'])}>
      <div className="text-[9px] uppercase tracking-wider font-medium opacity-70">{label}</div>
      <div className="text-sm font-semibold tabular-nums">{value}</div>
    </div>
  )
}
