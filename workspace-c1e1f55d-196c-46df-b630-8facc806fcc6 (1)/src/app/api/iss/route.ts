import { NextResponse } from 'next/server'

const CACHE_DURATION = 10
let cachedData: any = null
let lastFetch = 0

export const maxDuration = 10

export async function GET() {
  try {
    const now = Date.now()
    if (cachedData && now - lastFetch < CACHE_DURATION * 1000) {
      return NextResponse.json(cachedData)
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const response = await fetch('http://api.open-notify.org/iss-now.json', {
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    if (!response.ok) throw new Error(`ISS API returned ${response.status}`)

    const data = await response.json()

    const result = {
      timestamp: data.timestamp,
      latitude: parseFloat(data.iss_position.latitude),
      longitude: parseFloat(data.iss_position.longitude),
      message: data.message,
      lastUpdated: new Date().toISOString(),
    }

    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    // Return mock data on timeout/error, use cached if available
    if (cachedData) {
      return NextResponse.json({ ...cachedData, mock: true })
    }
    return NextResponse.json({
      timestamp: Math.floor(Date.now() / 1000),
      latitude: +(Math.random() * 140 - 70).toFixed(4),
      longitude: +(Math.random() * 360 - 180).toFixed(4),
      message: 'success',
      lastUpdated: new Date().toISOString(),
      mock: true,
    })
  }
}
