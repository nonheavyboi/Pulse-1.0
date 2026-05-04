import { NextResponse } from 'next/server'

const CACHE_DURATION = 300
let cachedData: any = null
let lastFetch = 0

export async function GET() {
  try {
    const now = Date.now()
    if (cachedData && now - lastFetch < CACHE_DURATION * 1000) {
      return NextResponse.json(cachedData)
    }

    const response = await fetch(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
      { next: { revalidate: 300 } }
    )

    if (!response.ok) throw new Error(`USGS API returned ${response.status}`)

    const data = await response.json()

    const earthquakes = data.features?.map((f: any) => ({
      id: f.id,
      magnitude: f.properties.mag,
      place: f.properties.place,
      time: f.properties.time,
      url: f.properties.url,
      tsunami: f.properties.tsunami,
      significance: f.properties.sig,
      type: f.properties.type,
      coordinates: f.geometry?.coordinates || [0, 0, 0],
      depth: f.geometry?.coordinates?.[2] || 0,
    })) || []

    const result = {
      earthquakes,
      count: data.metadata?.count || earthquakes.length,
      lastUpdated: new Date().toISOString(),
    }

    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({
      earthquakes: generateMockEarthquakes(),
      count: 15,
      lastUpdated: new Date().toISOString(),
      mock: true,
    })
  }
}

function generateMockEarthquakes() {
  const places = ['Tokyo, Japan', 'San Francisco, CA', 'Santiago, Chile', 'Anchorage, AK', 'Jakarta, Indonesia', 'Auckland, NZ', 'Lima, Peru', 'Manila, Philippines', 'Istanbul, Turkey', 'Mexico City, Mexico', 'Kathmandu, Nepal', 'Taipei, Taiwan', 'Christchurch, NZ', 'Los Angeles, CA', 'Naples, Italy']

  return places.map((place, i) => ({
    id: `mock-eq-${i}`,
    magnitude: +(2.5 + Math.random() * 5.5).toFixed(1),
    place,
    time: Date.now() - Math.floor(Math.random() * 86400000),
    url: '#',
    tsunami: 0,
    significance: Math.floor(Math.random() * 800),
    type: 'earthquake',
    coordinates: [0, 0, 0],
    depth: +(5 + Math.random() * 200).toFixed(1),
  }))
}
