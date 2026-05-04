import { NextResponse } from 'next/server'

const CACHE_DURATION = 600
let cachedData: any = null
let lastFetch = 0

const CITIES = [
  { name: 'New York', lat: 40.71, lon: -74.01 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Paris', lat: 48.86, lon: 2.35 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Dubai', lat: 25.20, lon: 55.27 },
  { name: 'São Paulo', lat: -23.55, lon: -46.63 },
  { name: 'Lagos', lat: 6.52, lon: 3.38 },
]

export async function GET() {
  try {
    const now = Date.now()
    if (cachedData && now - lastFetch < CACHE_DURATION * 1000) {
      return NextResponse.json(cachedData)
    }

    const cityPromises = CITIES.map(city =>
      fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
        { next: { revalidate: 600 } }
      ).then(r => r.json())
    )

    const results = await Promise.allSettled(cityPromises)

    const cities = CITIES.map((city, i) => {
      const data = results[i].status === 'fulfilled' ? results[i].value : null
      return {
        name: city.name,
        current: data?.current || {
          temperature_2m: 20,
          relative_humidity_2m: 60,
          apparent_temperature: 19,
          weather_code: 0,
          wind_speed_10m: 10,
          wind_direction_10m: 180,
          pressure_msl: 1013,
        },
        daily: data?.daily || null,
        timezone: data?.timezone || 'UTC',
      }
    })

    const result = { cities, lastUpdated: new Date().toISOString() }
    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({
      cities: CITIES.map(city => ({
        name: city.name,
        current: {
          temperature_2m: Math.round(15 + Math.random() * 20),
          relative_humidity_2m: Math.round(40 + Math.random() * 40),
          apparent_temperature: Math.round(15 + Math.random() * 20),
          weather_code: [0, 1, 2, 3, 45, 51, 61, 80][Math.floor(Math.random() * 8)],
          wind_speed_10m: Math.round(5 + Math.random() * 25),
          wind_direction_10m: Math.round(Math.random() * 360),
          pressure_msl: Math.round(1000 + Math.random() * 30),
        },
        timezone: 'UTC',
      })),
      lastUpdated: new Date().toISOString(),
      mock: true,
    })
  }
}
