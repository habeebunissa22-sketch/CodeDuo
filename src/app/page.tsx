'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  TrendingUp,
  FileText,
  Trophy,
  Calendar,
  MapPin,
} from 'lucide-react';

import { CoachTab } from '@/components/CoachTab';
import { MarketTab } from '@/components/MarketTab';
import { SchemesTab } from '@/components/SchemesTab';
import { ProgressTab } from '@/components/ProgressTab';
import { EventsTab } from '@/components/EventsTab';
import { ChatWidget } from '@/components/ChatWidget';
import { VoiceAgentWidget } from '@/components/VoiceAgentWidget';

const tabs = [
  { id: 'coach', label: 'Finance Coach', icon: Sparkles },
  { id: 'market', label: 'Market', icon: TrendingUp },
  { id: 'schemes', label: 'Schemes', icon: FileText },
  { id: 'progress', label: 'Progress', icon: Trophy },
  { id: 'events', label: 'Events', icon: Calendar },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('coach');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/30">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">
                  FINPILOT
                </h1>
                <p className="text-sm text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  For Students in Hyderabad, Telangana
                </p>
              </div>
            </div>
            <Badge
              variant="outline"
              className="bg-emerald-50 border-emerald-200 text-emerald-700"
            >
              AI-Powered
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6 bg-white border border-slate-200">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex items-center gap-2 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-700"
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabsContent value="coach" className="mt-0">
                <CoachTab />
              </TabsContent>

              <TabsContent value="market" className="mt-0">
                <MarketTab />
              </TabsContent>

              <TabsContent value="schemes" className="mt-0">
                <SchemesTab />
              </TabsContent>

              <TabsContent value="progress" className="mt-0">
                <ProgressTab />
              </TabsContent>

              <TabsContent value="events" className="mt-0">
                <EventsTab />
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
            <p>
              © 2025 FINPILOT. Educational guidance only.
            </p>
            <p className="flex items-center gap-1">
              Made with <span className="text-red-500">❤</span> for students in Hyderabad
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Chat Widget */}
      <ChatWidget />
      
      {/* Voice Agent Widget */}
      <VoiceAgentWidget />
    </div>
  );
}
