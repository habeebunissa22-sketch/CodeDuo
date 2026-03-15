/**
 * Events API - Real-time events from Unstop, Luma, Meetup using scrape.do
 * Shows ONLY 2026-2027 events
 */

import { NextRequest, NextResponse } from 'next/server';
import { scrapeDoService } from '@/services/scrape-do';
import { events as staticEvents } from '@/data/events';

export interface ScrapedEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  location: string;
  eventType: 'hackathon' | 'workshop' | 'webinar' | 'competition' | 'conference' | 'meetup';
  source: 'unstop' | 'luma' | 'meetup' | 'other';
  registrationLink: string;
  price: 'free' | 'paid' | 'unknown';
  priceAmount?: string;
  tags: string[];
  mode: 'online' | 'offline' | 'hybrid';
  isFuture: boolean;
  year: number;
}

// Cache for scraped events
let cachedEvents: ScrapedEvent[] = [];
let lastFetchTime = 0;
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// Detect event type from title
function detectEventType(title: string, description: string): ScrapedEvent['eventType'] {
  const text = `${title} ${description}`.toLowerCase();
  
  if (text.includes('hackathon') || text.includes('codefest') || text.includes('code sprint')) {
    return 'hackathon';
  }
  if (text.includes('workshop') || text.includes('bootcamp') || text.includes('training')) {
    return 'workshop';
  }
  if (text.includes('webinar') || text.includes('online session')) {
    return 'webinar';
  }
  if (text.includes('competition') || text.includes('contest') || text.includes('challenge')) {
    return 'competition';
  }
  if (text.includes('conference') || text.includes('summit') || text.includes('symposium')) {
    return 'conference';
  }
  if (text.includes('meetup') || text.includes('networking')) {
    return 'meetup';
  }
  
  return 'workshop';
}

// Detect price
function detectPrice(text: string): { price: ScrapedEvent['price']; amount?: string } {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('free') || lowerText.includes('no fee')) {
    return { price: 'free' };
  }
  
  const priceMatch = lowerText.match(/₹\s*(\d+(?:,\d+)*)/);
  if (priceMatch) {
    return { price: 'paid', amount: `₹${priceMatch[1]}` };
  }
  
  return { price: 'unknown' };
}

// Detect mode
function detectMode(text: string): ScrapedEvent['mode'] {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('online') || lowerText.includes('virtual')) {
    if (lowerText.includes('offline') || lowerText.includes('in-person')) {
      return 'hybrid';
    }
    return 'online';
  }
  
  if (lowerText.includes('hyderabad') || lowerText.includes('in-person')) {
    return 'offline';
  }
  
  return 'online';
}

// Convert scraped data to event format
function convertScrapedEvent(event: { 
  title: string; 
  description: string; 
  date: string; 
  location: string; 
  link: string; 
  price: string;
}, source: 'unstop' | 'luma' | 'meetup'): ScrapedEvent {
  const fullText = `${event.title} ${event.description} ${event.date}`;
  const year = fullText.includes('2027') ? 2027 : 2026;
  const priceInfo = detectPrice(`${event.title} ${event.price}`);
  const mode = detectMode(`${event.title} ${event.location}`);
  
  return {
    id: `scraped_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    title: event.title,
    description: event.description || event.title,
    date: event.date || 'Check website',
    location: event.location || (mode === 'online' ? 'Online' : 'Hyderabad, India'),
    eventType: detectEventType(event.title, event.description),
    source,
    registrationLink: event.link,
    price: priceInfo.price,
    priceAmount: priceInfo.amount,
    tags: [source, detectEventType(event.title, event.description), `${year}`],
    mode,
    isFuture: true,
    year,
  };
}

// Convert static events to scraped event format
function convertStaticEvents(): ScrapedEvent[] {
  return staticEvents.map(event => {
    const year = event.date.includes('2027') ? 2027 : 2026;
    return {
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.date,
      location: event.location,
      eventType: event.eventType as ScrapedEvent['eventType'],
      source: 'other' as const,
      registrationLink: event.registrationLink,
      price: 'unknown' as const,
      tags: event.tags,
      mode: event.location.toLowerCase().includes('virtual') || event.location.toLowerCase().includes('online') 
        ? 'online' as const 
        : 'offline' as const,
      isFuture: true,
      year,
    };
  });
}

// Get all events (with caching)
async function getAllEvents(forceRefresh: boolean = false): Promise<ScrapedEvent[]> {
  const now = Date.now();
  
  // Return cached if valid
  if (!forceRefresh && cachedEvents.length > 0 && now - lastFetchTime < CACHE_DURATION) {
    console.log('Returning cached events');
    return cachedEvents;
  }
  
  console.log('Fetching fresh events using scrape.do...');
  
  try {
    // Fetch from all sources
    const [unstopData, lumaData, meetupData] = await Promise.all([
      scrapeDoService.getUnstopEvents().catch(() => []),
      scrapeDoService.getLumaEvents().catch(() => []),
      scrapeDoService.getMeetupEvents().catch(() => []),
    ]);
    
    // Convert scraped data
    const scrapedEvents: ScrapedEvent[] = [
      ...unstopData.map(e => convertScrapedEvent(e, 'unstop')),
      ...lumaData.map(e => convertScrapedEvent(e, 'luma')),
      ...meetupData.map(e => convertScrapedEvent(e, 'meetup')),
    ];
    
    // Combine with static events
    const staticConverted = convertStaticEvents();
    
    // Merge and deduplicate
    const allEventsMap = new Map<string, ScrapedEvent>();
    
    for (const event of staticConverted) {
      allEventsMap.set(event.id, event);
    }
    
    for (const event of scrapedEvents) {
      const key = event.title.toLowerCase().trim();
      if (!Array.from(allEventsMap.values()).some(e => e.title.toLowerCase().trim() === key)) {
        allEventsMap.set(event.id, event);
      }
    }
    
    // Filter to 2026-2027 only
    const events = Array.from(allEventsMap.values()).filter(e => e.year === 2026 || e.year === 2027);
    
    // Sort by year
    events.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return 0;
    });
    
    // Update cache
    cachedEvents = events;
    lastFetchTime = now;
    
    return events;
  } catch (error) {
    console.error('Error fetching events:', error);
    // Return static events as fallback
    return convertStaticEvents();
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const price = searchParams.get('price') || 'all';
  const type = searchParams.get('type') || 'all';
  const source = searchParams.get('source') || 'all';
  const refresh = searchParams.get('refresh') === 'true';

  try {
    let events = await getAllEvents(refresh);

    // Apply filters
    if (price !== 'all') {
      events = events.filter(e => e.price === price || e.price === 'unknown');
    }
    if (type !== 'all') {
      events = events.filter(e => e.eventType === type);
    }
    if (source !== 'all') {
      events = events.filter(e => e.source === source);
    }

    // Calculate stats
    const freeCount = events.filter(e => e.price === 'free').length;
    const paidCount = events.filter(e => e.price === 'paid').length;
    const unknownCount = events.filter(e => e.price === 'unknown').length;

    return NextResponse.json({
      success: true,
      events,
      stats: {
        total: events.length,
        free: freeCount,
        paid: paidCount,
        unknown: unknownCount,
        sources: {
          unstop: events.filter(e => e.source === 'unstop').length,
          luma: events.filter(e => e.source === 'luma').length,
          meetup: events.filter(e => e.source === 'meetup').length,
          other: events.filter(e => e.source === 'other').length,
        },
        years: {
          2026: events.filter(e => e.year === 2026).length,
          2027: events.filter(e => e.year === 2027).length,
        },
      },
      types: ['hackathon', 'workshop', 'webinar', 'competition', 'conference', 'meetup'],
      sources: ['unstop', 'luma', 'meetup', 'other'],
      lastUpdated: new Date().toISOString(),
      yearRange: '2026-2027',
    });
  } catch (error) {
    console.error('Events API error:', error);
    
    // Return static events as fallback
    const fallbackEvents = convertStaticEvents();
    
    return NextResponse.json({
      success: true,
      events: fallbackEvents,
      stats: {
        total: fallbackEvents.length,
        free: 0,
        paid: 0,
        unknown: fallbackEvents.length,
        sources: {
          unstop: 0,
          luma: 0,
          meetup: 0,
          other: fallbackEvents.length,
        },
        years: {
          2026: fallbackEvents.filter(e => e.year === 2026).length,
          2027: fallbackEvents.filter(e => e.year === 2027).length,
        },
      },
      types: ['hackathon', 'workshop', 'webinar', 'competition', 'conference', 'meetup'],
      sources: ['unstop', 'luma', 'meetup', 'other'],
      lastUpdated: new Date().toISOString(),
      yearRange: '2026-2027',
      fallback: true,
    });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { price, type, source, refresh } = body;

  try {
    let events = await getAllEvents(refresh);

    if (price) events = events.filter(e => e.price === price || e.price === 'unknown');
    if (type) events = events.filter(e => e.eventType === type);
    if (source) events = events.filter(e => e.source === source);

    return NextResponse.json({
      success: true,
      events,
    });
  } catch (error) {
    return NextResponse.json({
      success: true,
      events: convertStaticEvents(),
    });
  }
}
