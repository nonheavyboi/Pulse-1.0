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

    const today = new Date().toISOString().split('T')[0]

    const [soccerRes, basketballRes, pastRes] = await Promise.allSettled([
      fetch(`https://www.thesportsdb.com/api/v1/json/3/eventsday.php?d=${today}&s=Soccer`, {
        next: { revalidate: 300 },
      }),
      fetch(`https://www.thesportsdb.com/api/v1/json/3/eventsday.php?d=${today}&s=Basketball`, {
        next: { revalidate: 300 },
      }),
      fetch(`https://www.thesportsdb.com/api/v1/json/3/eventspastleague.php?id=4328`, {
        next: { revalidate: 300 },
      }),
    ])

    const soccerData = soccerRes.status === 'fulfilled' && soccerRes.value.ok ? await soccerRes.value.json() : null
    const basketballData = basketballRes.status === 'fulfilled' && basketballRes.value.ok ? await basketballRes.value.json() : null
    const pastData = pastRes.status === 'fulfilled' && pastRes.value.ok ? await pastRes.value.json() : null

    const processEvents = (data: any, sport: string) => {
      if (!data?.events) return []
      return data.events.map((event: any) => ({
        id: event.idEvent,
        sport,
        league: event.strLeague,
        homeTeam: event.strHomeTeam,
        awayTeam: event.strAwayTeam,
        homeScore: event.intHomeScore,
        awayScore: event.intAwayScore,
        status: event.strStatus,
        time: event.strTime,
        date: event.dateEvent,
        venue: event.strVenue,
        progress: event.strProgress,
      }))
    }

    const allEvents = [
      ...processEvents(soccerData, 'Soccer'),
      ...processEvents(basketballData, 'Basketball'),
    ]

    const recentResults = pastData?.events?.slice(0, 10).map((event: any) => ({
      id: event.idEvent,
      sport: 'Soccer',
      league: event.strLeague,
      homeTeam: event.strHomeTeam,
      awayTeam: event.strAwayTeam,
      homeScore: event.intHomeScore,
      awayScore: event.intAwayScore,
      status: 'Finished',
      time: event.strTime,
      date: event.dateEvent,
      venue: event.strVenue,
    })) || []

    const result = {
      events: allEvents.length > 0 ? allEvents : generateMockMatches(),
      recentResults,
      lastUpdated: new Date().toISOString(),
    }

    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({
      events: generateMockMatches(),
      recentResults: [],
      lastUpdated: new Date().toISOString(),
      mock: true,
    })
  }
}

function generateMockMatches() {
  const leagues = ['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Champions League']
  const teams = [
    ['Arsenal', 'Chelsea'], ['Barcelona', 'Real Madrid'], ['Juventus', 'AC Milan'],
    ['Bayern Munich', 'Dortmund'], ['PSG', 'Marseille'], ['Liverpool', 'Man City'],
    ['Inter Milan', 'Napoli'], ['Atletico Madrid', 'Sevilla'], ['Tottenham', 'Aston Villa'],
  ]

  return teams.map((match, i) => ({
    id: `mock-${i}`,
    sport: 'Soccer',
    league: leagues[i % leagues.length],
    homeTeam: match[0],
    awayTeam: match[1],
    homeScore: Math.floor(Math.random() * 4),
    awayScore: Math.floor(Math.random() * 4),
    status: ['Live', 'Upcoming', 'Finished', 'Live', 'Upcoming'][i % 5],
    time: `${Math.floor(Math.random() * 24)}:${Math.random() > 0.5 ? '30' : '00'}`,
    date: new Date().toISOString().split('T')[0],
    venue: `${match[0]} Stadium`,
    progress: i % 5 === 0 ? `${Math.floor(Math.random() * 90)}'` : null,
  }))
}
