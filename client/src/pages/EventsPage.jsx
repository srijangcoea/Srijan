import React from 'react';
import { Lock } from 'lucide-react';
import EventGrid from '../components/EventGrid';
// import ParticipationStatsSection from '../components/ParticipationStatsSection';
import CTASection from '../components/CTASection';
import { events } from '../data/events';
import PageTransition from '../components/PageTransition';
import { useRegistrationStatus } from '../contexts/RegistrationStatusContext';

export default function EventsPage() {
  const { registrationOpen, closureMessage } = useRegistrationStatus();

  return (
    <PageTransition>
    <div className="pt-28 sm:pt-32 pb-20 min-h-screen text-[#dce3f0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        
        {/* Header */}
        <div className="flex flex-col gap-2 mb-10 sm:mb-12 border-b border-[#3b494c]/30 pb-8">
          <span className="font-mono text-xs sm:text-sm text-[#00daf3] uppercase tracking-widest font-semibold">
            SRIJAN 2026 EVENTS
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#dce3f0] font-bold tracking-tight">
            Events &amp; Competitions
          </h1>
          <p className="font-sans text-base text-[#bac9cc] max-w-3xl leading-relaxed mt-1">
            Explore all {events.length} technical and non-technical events of Srijan 2026. Check event rules, team sizes, and register online.
          </p>
        </div>

        {!registrationOpen && (
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-rose-950/50 border border-rose-500/35 text-rose-200 flex items-start sm:items-center gap-3">
            <Lock className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
            <div className="text-xs sm:text-sm">
              <span className="font-mono font-bold uppercase text-rose-300 mr-2">
                Registrations Closed:
              </span>
              <span>{closureMessage}</span>
            </div>
          </div>
        )}

        {/* Competition Grid */}
        <EventGrid events={events} />

        {/* Total Students Participated (Live DB Stats) */}
        {/* <ParticipationStatsSection /> */}
      </div>

      <div className="mt-20">
        <CTASection />
      </div>
    </div>
    </PageTransition>
  );
}
