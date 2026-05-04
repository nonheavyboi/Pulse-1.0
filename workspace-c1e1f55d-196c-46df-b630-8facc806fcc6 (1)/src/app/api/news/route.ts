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

    // Step 1: Get top story IDs
    const topRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', {
      next: { revalidate: 300 },
    })
    if (!topRes.ok) throw new Error('Failed to fetch top stories')
    const ids = await topRes.json()

    // Step 2: Fetch top 30 stories in parallel
    const storyPromises = ids.slice(0, 30).map((id: number) =>
      fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(r => r.json())
    )

    const stories = await Promise.all(storyPromises)

    const result = {
      stories: stories.filter(Boolean).map((s: any) => ({
        id: s.id,
        title: s.title,
        url: s.url,
        by: s.by,
        score: s.score,
        time: s.time,
        descendants: s.descendants || 0,
        type: s.type,
      })),
      lastUpdated: new Date().toISOString(),
    }

    cachedData = result
    lastFetch = now
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({
      stories: generateMockStories(),
      lastUpdated: new Date().toISOString(),
      mock: true,
    })
  }
}

function generateMockStories() {
  const titles = [
    'Show HN: I built a real-time world tracker dashboard',
    'The architecture behind modern web applications in 2025',
    'Why Rust is gaining adoption in systems programming',
    'Understanding distributed consensus algorithms',
    'How Git works under the hood: a deep dive',
    'The state of WebAssembly in 2025',
    'Building low-latency trading systems with modern C++',
    'Introduction to vector databases and embeddings',
    'A visual guide to SSH tunneling and port forwarding',
    'The future of edge computing and CDN architecture',
  ]
  return titles.map((title, i) => ({
    id: 100000 + i,
    title,
    url: `https://example.com/story${i}`,
    by: ['pg', 'dang', 'tptacek', 'jacquesm', 'patio11'][i % 5],
    score: Math.floor(100 + Math.random() * 800),
    time: Math.floor(Date.now() / 1000) - Math.floor(Math.random() * 86400),
    descendants: Math.floor(Math.random() * 300),
    type: 'story',
  }))
}
