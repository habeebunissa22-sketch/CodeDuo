'use client';

import { useState, useEffect } from 'react';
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
  Search,
  ExternalLink,
  GraduationCap,
  Briefcase,
  Heart,
  Home,
  BriefcaseMedical,
  Wallet,
  Loader2,
} from 'lucide-react';
import type { Scheme } from '@/types';

const categoryIcons: Record<string, React.ReactNode> = {
  education: <GraduationCap className="w-4 h-4" />,
  business: <Briefcase className="w-4 h-4" />,
  health: <Heart className="w-4 h-4" />,
  housing: <Home className="w-4 h-4" />,
  employment: <BriefcaseMedical className="w-4 h-4" />,
  finance: <Wallet className="w-4 h-4" />,
};

const categoryColors: Record<string, string> = {
  education: 'bg-blue-50 border-blue-200 text-blue-700',
  business: 'bg-purple-50 border-purple-200 text-purple-700',
  health: 'bg-red-50 border-red-200 text-red-700',
  housing: 'bg-orange-50 border-orange-200 text-orange-700',
  employment: 'bg-green-50 border-green-200 text-green-700',
  finance: 'bg-emerald-50 border-emerald-200 text-emerald-700',
};

export function SchemesTab() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async (category?: string, query?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.append('category', category);
      if (query) params.append('query', query);

      const res = await fetch(`/api/schemes?${params.toString()}`);
      const data = await res.json();
      setSchemes(data.schemes || []);
      setCategories(data.categories || []);
    } catch (error) {
      console.error('Failed to fetch schemes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchSchemes(selectedCategory, searchQuery);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    fetchSchemes(category, searchQuery);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <Card className="bg-white border-slate-200">
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search schemes..."
                className="pl-10"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Select value={selectedCategory} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <Badge
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          className={`cursor-pointer ${selectedCategory === 'all' ? 'bg-emerald-600' : 'hover:bg-emerald-50'}`}
          onClick={() => handleCategoryChange('all')}
        >
          All
        </Badge>
        {categories.map((cat) => (
          <Badge
            key={cat}
            variant={selectedCategory === cat ? 'default' : 'outline'}
            className={`cursor-pointer ${selectedCategory === cat ? 'bg-emerald-600' : 'hover:bg-emerald-50'}`}
            onClick={() => handleCategoryChange(cat)}
          >
            {categoryIcons[cat]}
            <span className="ml-1">{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
          </Badge>
        ))}
      </div>

      {/* Schemes Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {schemes.map((scheme, index) => (
              <motion.div
                key={scheme.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-white border-slate-200 hover:shadow-lg transition-shadow h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className={`p-2 rounded-lg ${categoryColors[scheme.category] || 'bg-slate-50'}`}>
                        {categoryIcons[scheme.category]}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {scheme.region}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg mt-2">{scheme.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {scheme.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500">Eligibility</p>
                        <p className="text-sm text-slate-700 line-clamp-2">{scheme.eligibility}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500">Benefits</p>
                        <p className="text-sm text-slate-700 line-clamp-2">{scheme.benefits}</p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {scheme.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => window.open(scheme.applicationLink, '_blank')}
                      >
                        Apply Now
                        <ExternalLink className="w-3 h-3 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!loading && schemes.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          No schemes found matching your criteria.
        </div>
      )}
    </div>
  );
}
