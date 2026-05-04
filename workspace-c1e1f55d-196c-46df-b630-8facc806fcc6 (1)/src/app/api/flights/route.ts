import { NextResponse } from 'next/server'

const CACHE_DURATION = 30
let cachedData: any = null
let lastFetch = 0

export async function GET() {
  try {
    const now = Date.now()
    if (cachedData && now - lastFetch < CACHE_DURATION * 1000) {
      return NextResponse.json(cachedData)
    }

    const response = await fetch('https://opensky-network.org/api/states/all', {
      headers: { 'Accept': 'application/json' },
      next: { revalidate: 30 },
    })

    if (!response.ok) throw new Error(`OpenSky API returned ${response.status}`)

    const data = await response.json()

    const states = data.states?.slice(0, 200).map((flight: any[]) => ({
      icao24: flight[0],
      callsign: flight[1]?.trim() || 'N/A',
      originCountry: flight[2],
      longitude: flight[5],
      latitude: flight[6],
      baroAltitude: flight[7],
      velocity: flight[9],
      heading: flight[10],
      verticalRate: flight[11],
      onGround: flight[8],
    })) || []

    const result = {
      time: data.time,
      states,
      total: data.states?.length || 0,
      displayed: states.length,
    }

    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({
      time: Math.floor(Date.now() / 1000),
      states: generateMockFlights(),
      total: 8500,
      displayed: 30,
      mock: true,
    })
  }
}

function generateMockFlights() {
  const countries = ['United States', 'United Kingdom', 'Germany', 'France', 'China', 'Japan', 'Brazil', 'Australia', 'UAE', 'Canada', 'India', 'Spain', 'Italy', 'Netherlands', 'South Korea']
  const callsigns = ['UAL', 'BAW', 'DLH', 'AFR', 'CPA', 'JAL', 'AAL', 'DAL', 'KLM', 'QFA', 'SIA', 'THY', 'ETH', 'EZY', 'RYR']

  return Array.from({ length: 30 }, (_, i) => ({
    icao24: `abc${i.toString().padStart(3, '0')}`,
    callsign: `${callsigns[i % callsigns.length]}${Math.floor(Math.random() * 9000 + 100)}`,
    originCountry: countries[i % countries.length],
    longitude: -180 + Math.random() * 360,
    latitude: -70 + Math.random() * 140,
    baroAltitude: Math.random() * 12000 + 1000,
    velocity: Math.random() * 250 + 150,
    heading: Math.random() * 360,
    verticalRate: (Math.random() - 0.5) * 20,
    onGround: false,
  }))
}
