/**
 * Scrape.do Web Scraping Service
 * Uses scrape.do API for reliable web scraping
 * Fetches real events from Unstop, Luma, Meetup
 */

import * as cheerio from 'cheerio';

export interface ScrapeResult {
  success: boolean;
  html?: string;
  error?: string;
}

export interface ScrapedEventData {
  title: string;
  description: string;
  date: string;
  location: string;
  link: string;
  price: string;
  organizer?: string;
}

const SCRAPE_DO_API_KEY = '285ac32ef6b045228a774ae1136b91c5ddb70807280';

class ScrapeDoService {
  /**
   * Scrape a webpage using scrape.do API
   */
  async scrapeUrl(url: string): Promise<ScrapeResult> {
    try {
      // Use scrape.do with token parameter
      const scrapeUrl = `https://api.scrape.do?token=${SCRAPE_DO_API_KEY}&url=${encodeURIComponent(url)}&render=true`;
      
      console.log(`Scraping: ${url}`);
      
      const response = await fetch(scrapeUrl, {
        method: 'GET',
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Scrape.do error ${response.status}:`, errorText);
        return {
          success: false,
          error: `API error: ${response.status}`,
        };
      }

      const html = await response.text();
      
      if (!html || html.length < 100) {
        return {
          success: false,
          error: 'Empty or invalid response',
        };
      }
      
      return {
        success: true,
        html,
      };
    } catch (error) {
      console.error('Scrape.do error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Scraping failed',
      };
    }
  }

  /**
   * Parse Unstop events page
   */
  parseUnstopEvents(html: string): ScrapedEventData[] {
    const $ = cheerio.load(html);
    const events: ScrapedEventData[] = [];

    // Try multiple selectors for Unstop event cards
    const selectors = [
      '.event_card',
      '.list-item',
      '[class*="EventCard"]',
      '[class*="event-card"]',
      '.opportunity-listing',
      'article',
      '.card',
    ];

    for (const selector of selectors) {
      $(selector).each((_, element) => {
        try {
          const $el = $(element);
          
          // Try to extract title
          const title = $el.find('h1, h2, h3, [class*="title"], [class*="name"], .title, .event-title').first().text().trim() ||
                        $el.find('a').attr('title') ||
                        $el.text().split('\n')[0].trim().substring(0, 100);
          
          if (!title || title.length < 5) return;
          
          // Extract other fields
          const description = $el.find('p, [class*="description"], [class*="desc"]').first().text().trim() || title;
          const date = $el.find('[class*="date"], [class*="deadline"], time, .date').first().text().trim();
          const location = $el.find('[class*="location"], [class*="venue"], [class*="place"]').first().text().trim();
          let link = $el.find('a').first().attr('href') || '';
          const price = $el.find('[class*="price"], [class*="fee"]').first().text().trim();

          // Normalize link
          if (link && !link.startsWith('http')) {
            link = link.startsWith('/') ? `https://unstop.com${link}` : `https://unstop.com/${link}`;
          }

          // Check for 2026/2027
          const fullText = `${title} ${date} ${description}`;
          const hasValidYear = fullText.includes('2026') || fullText.includes('2027') || 
                               fullText.toLowerCase().includes('upcoming') ||
                               fullText.toLowerCase().includes('registration open');

          if (title && title.length > 5 && (hasValidYear || !fullText.includes('202'))) {
            events.push({
              title: title.substring(0, 150),
              description: description.substring(0, 500) || title,
              date: date || 'Check website',
              location: location || 'Check website',
              link: link || 'https://unstop.com',
              price: price || 'Check website',
            });
          }
        } catch (e) {
          // Skip malformed entries
        }
      });

      if (events.length > 0) break;
    }

    return this.deduplicateEvents(events);
  }

  /**
   * Parse Luma events page
   */
  parseLumaEvents(html: string): ScrapedEventData[] {
    const $ = cheerio.load(html);
    const events: ScrapedEventData[] = [];

    const selectors = [
      '[class*="event"]',
      '[class*="Event"]',
      'article',
      '.card',
      '[class*="listing"]',
    ];

    for (const selector of selectors) {
      $(selector).each((_, element) => {
        try {
          const $el = $(element);
          
          const title = $el.find('h1, h2, h3, [class*="title"], [class*="name"]').first().text().trim();
          if (!title || title.length < 5) return;
          
          const description = $el.find('p, [class*="description"]').first().text().trim() || title;
          const date = $el.find('[class*="date"], time, [class*="time"]').first().text().trim();
          const location = $el.find('[class*="location"], [class*="venue"]').first().text().trim();
          let link = $el.find('a').first().attr('href') || '';
          const price = $el.find('[class*="price"], [class*="ticket"]').first().text().trim();

          if (link && !link.startsWith('http')) {
            link = link.startsWith('/') ? `https://lu.ma${link}` : `https://lu.ma/${link}`;
          }

          const fullText = `${title} ${date} ${description}`;
          const hasValidYear = fullText.includes('2026') || fullText.includes('2027');

          if (title && title.length > 5 && (hasValidYear || !fullText.includes('202'))) {
            events.push({
              title: title.substring(0, 150),
              description: description.substring(0, 500) || title,
              date: date || 'Check website',
              location: location || 'Online',
              link: link || 'https://lu.ma',
              price: price || 'Check website',
            });
          }
        } catch (e) {
          // Skip
        }
      });

      if (events.length > 0) break;
    }

    return this.deduplicateEvents(events);
  }

  /**
   * Parse Meetup events page
   */
  parseMeetupEvents(html: string): ScrapedEventData[] {
    const $ = cheerio.load(html);
    const events: ScrapedEventData[] = [];

    const selectors = [
      '[class*="eventCard"]',
      '[class*="event-card"]',
      '[class*="EventCard"]',
      'article',
      '[data-event]',
      '[class*="listing"]',
    ];

    for (const selector of selectors) {
      $(selector).each((_, element) => {
        try {
          const $el = $(element);
          
          const title = $el.find('h1, h2, h3, [class*="title"], [class*="name"], a').first().text().trim();
          if (!title || title.length < 5) return;
          
          const description = $el.find('p, [class*="description"]').first().text().trim() || title;
          const date = $el.find('[class*="date"], time, [class*="time"]').first().text().trim();
          const location = $el.find('[class*="location"], [class*="venue"]').first().text().trim();
          let link = $el.find('a').first().attr('href') || '';
          const price = $el.find('[class*="price"], [class*="fee"]').first().text().trim();

          if (link && !link.startsWith('http')) {
            link = link.startsWith('/') ? `https://meetup.com${link}` : `https://meetup.com/${link}`;
          }

          if (title && title.length > 5) {
            events.push({
              title: title.substring(0, 150),
              description: description.substring(0, 500) || title,
              date: date || 'Check website',
              location: location || 'Hyderabad, India',
              link: link || 'https://meetup.com',
              price: price || 'Free',
            });
          }
        } catch (e) {
          // Skip
        }
      });

      if (events.length > 0) break;
    }

    return this.deduplicateEvents(events);
  }

  /**
   * Get events from Unstop for 2026-2027
   */
  async getUnstopEvents(): Promise<ScrapedEventData[]> {
    const urls = [
      'https://unstop.com/hackathons',
      'https://unstop.com/competitions',
      'https://unstop.com/workshops',
    ];

    const allEvents: ScrapedEventData[] = [];

    for (const url of urls) {
      const result = await this.scrapeUrl(url);
      
      if (result.success && result.html) {
        const events = this.parseUnstopEvents(result.html);
        console.log(`Found ${events.length} events from ${url}`);
        allEvents.push(...events);
      }
      
      // Delay between requests
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    // Filter for 2026-2027
    const filtered = allEvents.filter(event => {
      const text = `${event.title} ${event.date} ${event.description}`.toLowerCase();
      return text.includes('2026') || text.includes('2027') || 
             text.includes('upcoming') || text.includes('registration');
    });

    return this.deduplicateEvents(filtered);
  }

  /**
   * Get events from Luma for 2026-2027
   */
  async getLumaEvents(): Promise<ScrapedEventData[]> {
    const urls = [
      'https://lu.ma/discover?search=hackathon%202026',
      'https://lu.ma/discover?search=startup%20india',
      'https://lu.ma/discover?search=tech%20hyderabad',
    ];

    const allEvents: ScrapedEventData[] = [];

    for (const url of urls) {
      const result = await this.scrapeUrl(url);
      
      if (result.success && result.html) {
        const events = this.parseLumaEvents(result.html);
        console.log(`Found ${events.length} events from ${url}`);
        allEvents.push(...events);
      }
      
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    return this.deduplicateEvents(allEvents);
  }

  /**
   * Get events from Meetup for Hyderabad
   */
  async getMeetupEvents(): Promise<ScrapedEventData[]> {
    const urls = [
      'https://www.meetup.com/find/?keywords=tech&location=Hyderabad%2C+India&source=EVENTS',
      'https://www.meetup.com/find/?keywords=startup&location=Hyderabad%2C+India&source=EVENTS',
    ];

    const allEvents: ScrapedEventData[] = [];

    for (const url of urls) {
      const result = await this.scrapeUrl(url);
      
      if (result.success && result.html) {
        const events = this.parseMeetupEvents(result.html);
        console.log(`Found ${events.length} events from ${url}`);
        allEvents.push(...events);
      }
      
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    return this.deduplicateEvents(allEvents);
  }

  /**
   * Remove duplicate events by title
   */
  private deduplicateEvents(events: ScrapedEventData[]): ScrapedEventData[] {
    const seen = new Set<string>();
    return events.filter(event => {
      const key = event.title.toLowerCase().replace(/\s+/g, ' ').trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  /**
   * Get all events from all sources
   */
  async getAllEvents(): Promise<ScrapedEventData[]> {
    console.log('Fetching events from all sources using scrape.do...');
    
    try {
      const [unstopEvents, lumaEvents, meetupEvents] = await Promise.all([
        this.getUnstopEvents().catch(e => { console.error('Unstop error:', e); return []; }),
        this.getLumaEvents().catch(e => { console.error('Luma error:', e); return []; }),
        this.getMeetupEvents().catch(e => { console.error('Meetup error:', e); return []; }),
      ]);

      const allEvents = [...unstopEvents, ...lumaEvents, ...meetupEvents];
      
      console.log(`Total scraped events: ${allEvents.length}`);
      return allEvents;
    } catch (error) {
      console.error('Error fetching all events:', error);
      return [];
    }
  }
}

export const scrapeDoService = new ScrapeDoService();
