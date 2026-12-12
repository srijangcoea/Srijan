import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  FileText,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Trophy,
  Zap,
  ShieldCheck,
  Clock,
  Sparkles,
  Lock
} from 'lucide-react';
import DynamicIcon from './DynamicIcon';
import { useRegistrationStatus } from '../contexts/RegistrationStatusContext';
import toast from 'react-hot-toast';

const PRIZE_MAP = {
  'event-1': '₹3,000',
  'event-2': '₹3,000',
  'event-3': '₹3,000',
  'event-4': '₹3,000',
  'event-5': '₹3,000',
  'event-6': '₹3,000',
  'event-7': '₹3,000',
  'event-8': 'Exciting Prizes',
  'event-9': '₹3,000',
};

const TAG_MAP = {
  'event-1': 'THE HACKATHON',
  'event-2': 'THE PROJECT EXPO',
  'event-3': 'CAD MODELING',
  'event-4': 'THE BRIDGE MAKING',
  'event-5': 'THE CIRCUIT MAKING',
  'event-6': 'THE PCB DESIGNING',
  'event-7': 'QUIZ COMPETITION',
  'event-8': 'REEL & AD MAKING',
  'event-9': 'INSTRUMENTATION // CONTROL',
};

export default function EventDetails({ event, onOpenBrochure }) {
  const { isEventRegistrationOpen, closureMessage } = useRegistrationStatus();
  if (!event) return null;
  const registrationOpen = isEventRegistrationOpen(event);

  const prizeAmount =
    event.prizePool && event.prizePool !== 'To be announced'
      ? event.prizePool
      : PRIZE_MAP[event.id] || '₹3,000';

  const categoryTag =
    TAG_MAP[event.id] || `${event.code || 'EVENT'} // ${event.category?.toUpperCase() || 'COMPETITION'}`;

  const hasProblemStatements = Array.isArray(event.problemStatements) && event.problemStatements.length > 0;

  const handleBrochureClick = (e) => {
    e.preventDefault();
    if (!hasProblemStatements && event.brochureAvailable && event.brochure) {
      window.open(event.brochure, '_blank', 'noopener,noreferrer');
      toast.success(`Opening official rulebook for ${event.name}`);
    } else if (onOpenBrochure) {
      onOpenBrochure(event);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 text-[#dce3f0]">
      
      {/* ==================================================================== */}
      {/* 1. TOP TELEMETRY BREADCRUMB                                         */}
      {/* ==================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-[#3b494c]/30">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#00daf3] hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to All Events</span>
        </Link>
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#bac9cc]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] animate-ping" />
          <span>EVENT DETAILS</span>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. MAIN SPECIFICATION HEADER HERO CARD                               */}
      {/* ==================================================================== */}
      <div className="relative rounded-2xl bg-[#151c26] border border-[#00e5ff]/25 p-5 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.5)] mb-7 overflow-hidden">
        {/* Ambient background accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#00e5ff]/5 rounded-bl-full pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#00e5ff]/40 to-transparent" />

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5 relative z-10">
          <div className="flex-1">
            {/* Badges Row */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="font-mono text-[11px] font-bold text-[#ffd799] bg-[#0d141d] px-2.5 py-0.5 rounded border border-[#ffd799]/30 tracking-wider">
                {categoryTag}
              </span>
              <span className="font-mono text-[11px] text-[#c3f5ff] bg-[#19202a] px-2.5 py-0.5 rounded border border-[#3b494c]/40 uppercase tracking-wide">
                EVENT {event.number} // {event.category}
              </span>
              <span
                className={`font-mono text-[11px] px-2.5 py-0.5 rounded border flex items-center gap-1.5 ${
                  registrationOpen
                    ? 'text-[#00daf3] bg-[#00e5ff]/10 border-[#00e5ff]/30'
                    : 'text-rose-300 bg-rose-500/10 border-rose-500/30'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    registrationOpen ? 'bg-[#00e5ff] animate-pulse' : 'bg-rose-400'
                  }`}
                />
                <span>{registrationOpen ? 'REGISTRATION OPEN' : 'REGISTRATION CLOSED'}</span>
              </span>
            </div>

            {/* Competition Name */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold text-[#dce3f0] tracking-tight mb-1.5">
              {event.name}
            </h1>

            {/* Tagline */}
            {event.tagline && (
              <p className="text-xs sm:text-sm font-mono text-[#ffd799] mb-3.5 tracking-wide">
                {event.tagline}
              </p>
            )}

            {/* Brief Description */}
            <p className="text-sm sm:text-base text-[#bac9cc] leading-relaxed max-w-2xl">
              {event.description}
            </p>
          </div>

          {/* Large Tech Icon Badge */}
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-[#0d141d] border border-[#00e5ff]/40 flex items-center justify-center text-[#00e5ff] flex-shrink-0 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
            <DynamicIcon name={event.icon} className="w-6 h-6 sm:w-8 sm:h-8" />
          </div>
        </div>

        {/* Action Button Strip */}
        <div className="mt-5 pt-5 border-t border-[#3b494c]/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {registrationOpen ? (
            <Link
              to={`/register/${event.id}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-bold uppercase text-[#00363d] bg-[#00e5ff] hover:bg-[#00daf3] shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>REGISTER NOW</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-bold uppercase text-rose-300 bg-rose-950/60 border border-rose-500/40 cursor-not-allowed opacity-85"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>REGISTRATION CLOSED</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleBrochureClick}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-medium text-[#c3f5ff] bg-[#19202a] hover:bg-[#242a34] border border-[#3b494c]/40 hover:border-[#00e5ff]/40 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-[#00daf3]" />
            <span>
              {hasProblemStatements
                ? 'View Problem Statements'
                : event.brochureAvailable
                  ? 'Download Official Rulebook'
                  : 'View Event Guidelines'}
            </span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. KEY SPECIFICATIONS GRID                                          */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-7">
        {/* Prize Pool */}
        <div className="p-4 rounded-xl bg-[#19202a] border border-[#3b494c]/30 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0d141d] border border-[#ffd799]/30 flex items-center justify-center text-[#ffd799] shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#bac9cc] mb-0.5">
              Prize Pool
            </div>
            <div className="text-base font-mono font-bold text-[#ffd799]">
              {prizeAmount}
            </div>
          </div>
        </div>

        {/* Date */}
        <div className="p-4 rounded-xl bg-[#19202a] border border-[#3b494c]/30 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0d141d] border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff] shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#bac9cc] mb-0.5">
              Competition Date
            </div>
            <div className="text-sm font-display font-semibold text-white">
              {event.date}
            </div>
          </div>
        </div>

        {/* Venue */}
        <div className="p-4 rounded-xl bg-[#19202a] border border-[#3b494c]/30 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0d141d] border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff] shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#bac9cc] mb-0.5">
              Lab / Arena
            </div>
            <div className="text-sm font-display font-semibold text-white truncate max-w-[150px]" title={event.venue}>
              {event.venue}
            </div>
          </div>
        </div>

        {/* Team Size */}
        <div className="p-4 rounded-xl bg-[#19202a] border border-[#3b494c]/30 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0d141d] border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff] shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#bac9cc] mb-0.5">
              Team Structure
            </div>
            <div className="text-sm font-display font-semibold text-white">
              {event.teamSize}
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 4. MAIN DETAILS & RULES LAYOUT                                      */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Left Column (2/3 width): Overview, Rules, Schedule */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Detailed Overview */}
          <div className="p-5 sm:p-6 rounded-xl bg-[#19202a] border border-[#3b494c]/30">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff]" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#00daf3]">
                OVERVIEW
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-3">
              About This Event
            </h3>
            <p className="text-xs sm:text-sm text-[#bac9cc] leading-relaxed whitespace-pre-line">
              {event.fullDescription || event.description}
            </p>
          </div>

          {/* Rules & Guidelines */}
          <div className="p-5 sm:p-6 rounded-xl bg-[#19202a] border border-[#3b494c]/30">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffd799]" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#ffd799]">
                RULES
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-4">
              Rules & Evaluation Criteria
            </h3>

            {event.rules && event.rules.length > 0 ? (
              <div className="space-y-2.5">
                {event.rules.map((rule, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#151c26]/60 border border-[#3b494c]/20">
                    <span className="font-mono text-[11px] text-[#00daf3] bg-[#0d141d] px-1.5 py-0.5 rounded border border-[#00daf3]/30 font-bold shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-sm text-[#dce3f0] leading-relaxed">
                      {rule}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#bac9cc] italic">
                Official rules will be provided during team briefing.
              </p>
            )}
          </div>

          {/* Schedule / Timeline (if available) */}
          {event.schedule && event.schedule.length > 0 && (
            <div className="p-5 sm:p-6 rounded-xl bg-[#19202a] border border-[#3b494c]/30">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff]" />
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#00daf3]">
                  SCHEDULE
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-4">
                Rounds & Schedule
              </h3>
              <div className="space-y-2">
                {event.schedule.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-[#151c26] border border-[#3b494c]/20">
                    <span className="font-mono text-[11px] text-[#ffd799] font-bold">
                      {item.time}
                    </span>
                    <span className="text-xs sm:text-sm text-[#dce3f0] font-medium">
                      {item.activity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (1/3 width): Registration callout, coordinators, quick notes */}
        <div className="space-y-4">
          
          {/* Direct Registration Callout Box */}
          <div
            className={`p-5 rounded-xl bg-gradient-to-b from-[#151c26] to-[#19202a] border ${
              registrationOpen
                ? 'border-[#00e5ff]/30 shadow-[0_0_24px_rgba(0,229,255,0.1)]'
                : 'border-rose-500/35'
            }`}
          >
            <div
              className={`flex items-center gap-2 font-mono text-[11px] font-bold uppercase mb-2.5 ${
                registrationOpen ? 'text-[#00daf3]' : 'text-rose-400'
              }`}
            >
              {registrationOpen ? (
                <ShieldCheck className="w-3.5 h-3.5 text-[#00e5ff]" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-rose-400" />
              )}
              <span>{registrationOpen ? 'Official Slot Reservation' : 'Registration Closed'}</span>
            </div>
            <h4 className="font-display font-bold text-base text-white mb-1.5">
              {registrationOpen ? 'Secure Your Entry' : 'Registrations Paused'}
            </h4>
            <p className="text-xs text-[#bac9cc] leading-relaxed mb-4">
              {registrationOpen
                ? 'Register online to confirm your participation and get your registration ID immediately.'
                : closureMessage}
            </p>
            {registrationOpen ? (
              <Link
                to={`/register/${event.id}`}
                className="w-full py-2.5 px-3.5 rounded-lg bg-[#00e5ff] hover:bg-[#00daf3] text-[#00363d] font-mono text-[11px] uppercase font-bold transition-all shadow-[0_0_14px_rgba(0,229,255,0.3)] flex items-center justify-center gap-2"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Proceed to Registration</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="w-full py-2.5 px-3.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 font-mono text-[11px] uppercase font-bold cursor-not-allowed opacity-80 flex items-center justify-center gap-2"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Registration Closed</span>
              </button>
            )}
          </div>

          {/* Coordinators */}
          {event.coordinators && event.coordinators.length > 0 && (
            <div className="p-5 rounded-xl bg-[#19202a] border border-[#3b494c]/30">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#00daf3] font-semibold mb-3">
                CONTACT
              </div>
              <h4 className="font-display font-bold text-sm text-white mb-3">
                Event Coordination Team
              </h4>
              <div className="space-y-2.5">
                {event.coordinators.map((c, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-[#151c26] border border-[#3b494c]/20">
                    <div className="text-xs sm:text-sm font-semibold text-white">{c.name}</div>
                    <div className="text-[11px] text-[#ffd799] font-mono mt-0.5">{c.contact}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Campus Guideline Notice */}
          <div className="p-4 rounded-xl bg-[#151c26] border border-[#3b494c]/30">
            <div className="flex items-center gap-2 text-[#ffd799] font-mono text-[11px] font-semibold mb-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>PARTICIPANT BRIEFING</span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#bac9cc] leading-relaxed">
              All registered participants must bring a valid college ID card on the event day. Required components or materials will be provided at the venue as per event rules.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
