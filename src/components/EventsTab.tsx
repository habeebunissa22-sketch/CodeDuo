'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  RefreshCw,
  ExternalLink,
  Calendar,
  MapPin,
  Loader2,
  Sparkles,
  Gift,
  CreditCard,
  Globe,
  Monitor,
  Building,
  Clock,
  Tag,
  Rocket,
  MapPinned,
  CalendarDays,
} from 'lucide-react';

interface ScrapedEvent {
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
  isFuture?: boolean;
  eventDate?: Date | null;
  year: number;
}

interface EventsResponse {
  success: boolean;
  events: ScrapedEvent[];
  stats: {
    total: number;
    free: number;
    paid: number;
    unknown: number;
    sources: Record<string, number>;
    years: Record<string, number>;
  };
  lastUpdated: string;
  yearRange: string;
  error?: string;
}

const eventTypeColors: Record<string, string> = {
  hackathon: 'bg-purple-100 text-purple-700 border-purple-200',
  workshop: 'bg-blue-100 text-blue-700 border-blue-200',
  webinar: 'bg-green-100 text-green-700 border-green-200',
  competition: 'bg-orange-100 text-orange-700 border-orange-200',
  conference: 'bg-pink-100 text-pink-700 border-pink-200',
  meetup: 'bg-cyan-100 text-cyan-700 border-cyan-200',
};

const sourceColors: Record<string, string> = {
  unstop: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  luma: 'bg-rose-100 text-rose-700 border-rose-200',
  meetup: 'bg-amber-100 text-amber-700 border-amber-200',
  other: 'bg-slate-100 text-slate-700 border-slate-200',
};

const sourceLogos: Record<string, string> = {
  unstop: '🔶',
  luma: '💜',
  meetup: '🔴',
  other: '📌',
};

const modeIcons: Record<string, React.ReactNode> = {
  online: <Monitor className="w-3 h-3" />,
  offline: <Building className="w-3 h-3" />,
  hybrid: <Globe className="w-3 h-3" />,
};

const yearColors: Record<number, string> = {
  2026: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  2027: 'bg-violet-100 text-violet-700 border-violet-200',
};

export function EventsTab() {
  const [events, setEvents] = useState<ScrapedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    free: 0,
    paid: 0,
    unknown: 0,
    sources: {} as Record<string, number>,
    years: {} as Record<string, number>,
  });
  const [lastUpdated, setLastUpdated] = useState<string>('');
  
  // Filters
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchEvents = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const params = new URLSearchParams();
      params.append('price', priceFilter);
      params.append('type', typeFilter);
      params.append('source', sourceFilter);
      if (forceRefresh) params.append('refresh', 'true');

      const res = await fetch(`/api/events?${params.toString()}`);
      const data: EventsResponse = await res.json();

      if (data.success) {
        // Filter by year if needed
        let filteredEvents = data.events;
        if (yearFilter !== 'all') {
          filteredEvents = filteredEvents.filter(e => e.year === parseInt(yearFilter));
        }
        
        setEvents(filteredEvents);
        setStats({
          total: data.stats.total,
          free: data.stats.free,
          paid: data.stats.paid,
          unknown: data.stats.unknown,
          sources: data.stats.sources,
          years: data.stats.years,
        });
        setLastUpdated(data.lastUpdated);
      } else {
        setError(data.error || 'Failed to fetch events');
      }
    } catch (err) {
      setError('Failed to connect to events service');
      console.error('Events fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [priceFilter, typeFilter, sourceFilter, yearFilter]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = events.filter(event => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.tags.some(tag => tag.toLowerCase().includes(query))
    );
  });

  const handleRefresh = () => {
    fetchEvents(true);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white overflow-hidden relative">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <CalendarDays className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Upcoming Events 2026-2027</h2>
              <p className="text-white/80 flex items-center gap-1">
                <MapPinned className="w-4 h-4" />
                Hyderabad & Telangana Focus • Future Events Only
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm">Total Events</p>
                <p className="text-3xl font-bold">{stats.total}</p>
              </div>
              <Rocket className="w-8 h-8 text-emerald-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">2026 Events</p>
                <p className="text-3xl font-bold">{stats.years['2026'] || 0}</p>
              </div>
              <Calendar className="w-8 h-8 text-green-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-500 to-purple-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-violet-100 text-sm">2027 Events</p>
                <p className="text-3xl font-bold">{stats.years['2027'] || 0}</p>
              </div>
              <Sparkles className="w-8 h-8 text-violet-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Free Events</p>
                <p className="text-3xl font-bold">{stats.free}</p>
              </div>
              <Gift className="w-8 h-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white border-slate-200">
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 2026-2027 events..."
                className="pl-10"
              />
            </div>

            {/* Year Filter */}
            <Select value={yearFilter} onValueChange={setYearFilter}>
              <SelectTrigger className="w-full md:w-28">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                <SelectItem value="2026">2026</SelectItem>
                <SelectItem value="2027">2027</SelectItem>
              </SelectContent>
            </Select>

            {/* Price Filter */}
            <Select value={priceFilter} onValueChange={(v) => setPriceFilter(v as 'all' | 'free' | 'paid')}>
              <SelectTrigger className="w-full md:w-32">
                <SelectValue placeholder="Price" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="free">
                  <span className="flex items-center gap-1">
                    <Gift className="w-3 h-3" /> Free
                  </span>
                </SelectItem>
                <SelectItem value="paid">
                  <span className="flex items-center gap-1">
                    <CreditCard className="w-3 h-3" /> Paid
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* Type Filter */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-36">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="hackathon">Hackathon</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="webinar">Webinar</SelectItem>
                <SelectItem value="competition">Competition</SelectItem>
                <SelectItem value="conference">Conference</SelectItem>
                <SelectItem value="meetup">Meetup</SelectItem>
              </SelectContent>
            </Select>

            {/* Source Filter */}
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-full md:w-32">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="unstop">{sourceLogos.unstop} Unstop</SelectItem>
                <SelectItem value="luma">{sourceLogos.luma} Luma</SelectItem>
                <SelectItem value="meetup">{sourceLogos.meetup} Meetup</SelectItem>
                <SelectItem value="other">{sourceLogos.other} Other</SelectItem>
              </SelectContent>
            </Select>

            {/* Refresh Button */}
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2"
            >
              {refreshing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Refresh
            </Button>
          </div>

          {lastUpdated && (
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Last updated: {new Date(lastUpdated).toLocaleString()}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Source Pills */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(stats.sources).map(([source, count]) => (
          count > 0 && (
            <Badge
              key={source}
              variant={sourceFilter === source ? 'default' : 'outline'}
              className={`cursor-pointer ${sourceFilter === source ? 'bg-emerald-600' : 'hover:bg-emerald-50'}`}
              onClick={() => setSourceFilter(sourceFilter === source ? 'all' : source)}
            >
              {sourceLogos[source]} {source.charAt(0).toUpperCase() + source.slice(1)} ({count})
            </Badge>
          )
        ))}
      </div>

      {/* Error State */}
      {error && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-4">
            <p className="text-red-700">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="mt-2"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mx-auto mb-4" />
            <p className="text-slate-600">Fetching events for 2026-2027...</p>
          </div>
        </div>
      )}

      {/* Events Grid */}
      {!loading && filteredEvents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.02 }}
              >
                <Card className="bg-white border-slate-200 hover:shadow-lg transition-all h-full group">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${eventTypeColors[event.eventType]}`}>
                          <Tag className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <Badge
                            variant="outline"
                            className={`text-xs w-fit ${sourceColors[event.source]}`}
                          >
                            {sourceLogos[event.source]} {event.source}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {/* Year badge - prominent */}
                        <Badge className={`${yearColors[event.year] || 'bg-slate-100 text-slate-700'}`}>
                          {event.year}
                        </Badge>
                        {event.price === 'free' && (
                          <Badge className="bg-green-100 text-green-700 border-green-200">
                            <Gift className="w-3 h-3 mr-1" /> Free
                          </Badge>
                        )}
                        {event.price === 'paid' && (
                          <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                            <CreditCard className="w-3 h-3 mr-1" /> {event.priceAmount || 'Paid'}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardTitle className="text-lg mt-2 group-hover:text-emerald-600 transition-colors line-clamp-2">
                      {event.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2">
                      {event.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Event Details */}
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span className="truncate">{event.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                          {modeIcons[event.mode]}
                          <span className="capitalize truncate">{event.mode}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {event.tags.filter(t => t !== '2026' && t !== '2027').slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        <Badge
                          variant="outline"
                          className={`text-xs ${eventTypeColors[event.eventType]}`}
                        >
                          {event.eventType}
                        </Badge>
                      </div>

                      {/* Register Button */}
                      <Button
                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                        onClick={() => window.open(event.registrationLink, '_blank')}
                      >
                        Register Now
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredEvents.length === 0 && !error && (
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="py-12 text-center">
            <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 mb-2">No events found for 2026-2027 matching your criteria.</p>
            <p className="text-sm text-slate-500">All events shown are for 2026-2027 only. Try adjusting your filters.</p>
            <Button
              variant="outline"
              onClick={handleRefresh}
              className="mt-4"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Events
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
