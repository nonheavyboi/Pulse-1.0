import { NextResponse } from 'next/server'

const CACHE_DURATION = 3600 // 1 hour
let cachedData: any = null
let lastFetch = 0

export async function GET() {
  try {
    const now = Date.now()
    if (cachedData && now - lastFetch < CACHE_DURATION * 1000) {
      return NextResponse.json(cachedData)
    }

    const [nextRes, latestRes] = await Promise.allSettled([
      fetch('https://api.spacexdata.com/v4/launches/next', {
        next: { revalidate: 3600 },
      }),
      fetch('https://api.spacexdata.com/v4/launches/latest', {
        next: { revalidate: 3600 },
      }),
    ])

    const nextLaunch = nextRes.status === 'fulfilled' && nextRes.value.ok ? await nextRes.value.json() : null
    const latestLaunch = latestRes.status === 'fulfilled' && latestRes.value.ok ? await latestRes.value.json() : null

    const result = {
      nextLaunch: nextLaunch ? {
        id: nextLaunch.id,
        name: nextLaunch.name,
        dateUtc: nextLaunch.date_utc,
        dateLocal: nextLaunch.date_local,
        datePrecision: nextLaunch.date_precision,
        upcoming: nextLaunch.upcoming,
        rocket: nextLaunch.rocket,
        launchpad: nextLaunch.launchpad,
        details: nextLaunch.details,
        flightNumber: nextLaunch.flight_number,
      } : null,
      latestLaunch: latestLaunch ? {
        id: latestLaunch.id,
        name: latestLaunch.name,
        dateUtc: latestLaunch.date_utc,
        success: latestLaunch.success,
        details: latestLaunch.details,
        flightNumber: latestLaunch.flight_number,
        rocket: latestLaunch.rocket,
      } : null,
      lastUpdated: new Date().toISOString(),
    }

    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({
      nextLaunch: {
        id: 'mock-next',
        name: 'Starlink Group 9-4',
        dateUtc: new Date(Date.now() + 86400000 * 3).toISOString(),
        dateLocal: new Date(Date.now() + 86400000 * 3).toISOString(),
        datePrecision: 'hour',
        upcoming: true,
        details: 'SpaceX Starlink mission',
        flightNumber: 310,
      },
      latestLaunch: {
        id: 'mock-latest',
        name: 'Starlink Group 8-12',
        dateUtc: new Date(Date.now() - 86400000).toISOString(),
        success: true,
        details: 'Successful deployment',
        flightNumber: 309,
      },
      lastUpdated: new Date().toISOString(),
      mock: true,
    })
  }
}
