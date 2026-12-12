import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Zap,
  Trophy,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Layers,
  Lock,
} from 'lucide-react';
import CTASection from '../components/CTASection';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import { useRegistrationStatus } from '../contexts/RegistrationStatusContext';

const SCHEDULE_DATA = [
  {
    day: 'Day 1',
    shortLabel: 'DAY 1 (21 DEC)',
    date: '21 DECEMBER 2026',
    window: '9:00 AM – 7:30 PM',
    slotsCount: '7 Schedule Slots',
    title: 'Registration, Modeling, Design & Round 1 Battles',
    accent: 'cyan',
    summary:
      'Day 1 opens with event registration followed by CAD Modelling (DesignX), PCB Designing (PCB RIX), Bridge Making (BridgeCraft), Hackathon (HACKFORGE), Circuit making (1st Round), and KBC (1st Round).',
    events: [
      {
        srNo: '1',
        title: 'Registration of Events (Day 1)',
        websiteName: null,
        code: 'REG',
        startTime: '9:00 AM',
        endTime: '10:00 AM',
        finalEvaluation: '--',
        isRegistration: true,
        eventId: null,
        badge: 'CHECK-IN',
      },
      {
        srNo: '2',
        title: 'CAD Modelling',
        websiteName: 'DesignX',
        code: '#03',
        startTime: '12:30 PM',
        endTime: '2:30 PM',
        finalEvaluation: '2:30-3:30 PM',
        eventId: 'event-3',
        badge: 'TECHNICAL',
      },
      {
        srNo: '3',
        title: 'PCB Designing',
        websiteName: 'PCB RIX',
        code: '#06',
        startTime: '12:30 PM',
        endTime: '2:30 PM',
        finalEvaluation: '2:30-3:30 PM',
        eventId: 'event-6',
        badge: 'TECHNICAL',
      },
      {
        srNo: '4',
        title: 'Bridge Making',
        websiteName: 'BridgeCraft',
        code: '#04',
        startTime: '12:30 PM',
        endTime: '3:30 PM',
        finalEvaluation: '4:30-5:30 PM',
        eventId: 'event-4',
        badge: 'TECHNICAL',
      },
      {
        srNo: '5',
        title: 'Hackathon',
        websiteName: 'HACKFORGE',
        code: '#01',
        startTime: '12:30 PM',
        endTime: '6:30 PM',
        finalEvaluation: '6:30-7:30 PM',
        eventId: 'event-1',
        badge: 'TECHNICAL',
      },
      {
        srNo: '6',
        title: 'Circuit making (1st Round)',
        websiteName: 'Circuit Mania',
        code: '#05',
        startTime: '4:30 PM',
        endTime: '5:00 PM',
        finalEvaluation: '5:00-5:30 PM',
        eventId: 'event-5',
        badge: 'ROUND 1',
      },
      {
        srNo: '7',
        title: 'KBC (1st Round)',
        websiteName: 'KBC',
        code: '#07',
        startTime: '5:30 PM',
        endTime: '6:30 PM',
        finalEvaluation: '6:30-7:00 PM',
        eventId: 'event-7',
        badge: 'ROUND 1',
      },
    ],
  },
  {
    day: 'Day 2',
    shortLabel: 'DAY 2 (22 DEC)',
    date: '22 DECEMBER 2026',
    window: '9:00 AM – 4:30 PM',
    slotsCount: '5 Schedule Slots',
    title: 'Project Exhibition, Instronix & Final Rounds',
    accent: 'gold',
    summary:
      'Day 2 begins with morning check-in followed by Project Exhibition (TechVista), Circuit making (2nd & Final Round), Instronix, and KBC (2nd & Final Round) with simultaneous evaluations.',
    events: [
      {
        srNo: '1',
        title: 'Registration of Events (Day 2)',
        websiteName: null,
        code: 'REG',
        startTime: '9:00 AM',
        endTime: '10:00 AM',
        finalEvaluation: '--',
        isRegistration: true,
        eventId: null,
        badge: 'CHECK-IN',
      },
      {
        srNo: '2',
        title: 'Project Exhibition',
        websiteName: 'TechVista',
        code: '#02',
        startTime: '9:30 AM',
        endTime: '12:30 PM',
        finalEvaluation: 'Simultaneously',
        eventId: 'event-2',
        badge: 'TECHNICAL',
      },
      {
        srNo: '3',
        title: 'Circuit making (2nd & Final Round)',
        websiteName: 'Circuit Mania',
        code: '#05',
        startTime: '12:30 PM',
        endTime: '1:30 PM',
        finalEvaluation: 'Simultaneously',
        eventId: 'event-5',
        badge: 'FINAL ROUND',
      },
      {
        srNo: '4',
        title: 'Instronix',
        websiteName: 'INSTRONIX',
        code: '#09',
        startTime: '12:30 PM',
        endTime: '2:30 PM',
        finalEvaluation: 'Simultaneously',
        eventId: 'event-9',
        badge: 'TECHNICAL',
      },
      {
        srNo: '5',
        title: 'KBC (2nd & Final Round)',
        websiteName: 'KBC',
        code: '#07',
        startTime: '2:30 PM',
        endTime: '4:30 PM',
        finalEvaluation: 'Simultaneously',
        eventId: 'event-7',
        badge: 'FINAL ROUND',
      },
    ],
  },
];

const OVERVIEW_ROWS = [
  { day: 'Day 1 · 21 December 2026', detail: 'Registration + 6 Event Slots', window: '9:00 AM – 7:30 PM' },
  { day: 'Day 2 · 22 December 2026', detail: 'Registration + 4 Event Slots', window: '9:00 AM – 4:30 PM' },
  { day: '24 December 2026', detail: 'Srijan & Zenith Prize Distribution', window: 'Prize Ceremony' },
];

export default function SchedulePage() {
  const [activeDayIndex, setActiveDayIndex] = useState('all'); // 'all' | 0 | 1
  const { registrationOpen, closureMessage } = useRegistrationStatus();

  return (
    <PageTransition>
      <div className="pt-28 sm:pt-32 pb-24 min-h-screen bg-[#0d141d] bg-circuit-grid text-[#dce3f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">

          {/* ================================================================== */}
          {/* 1. TOP HEADER & METADATA PILLS                                     */}
          {/* ================================================================== */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-14 pb-8 border-b border-[#3b494c]/30">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm text-[#00daf3] tracking-wider">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00e5ff] animate-pulse" />
                <span>SYS_CORE // SRIJAN_2026 // OFFICIAL_SCHEDULE</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#dce3f0] tracking-tight">
                Event Schedule
              </h1>
              <p className="font-sans text-sm sm:text-lg text-[#bac9cc] max-w-2xl leading-relaxed mt-1">
                Official Day 1 &amp; Day 2 competition timings and final evaluation schedule for Srijan 2026 at GCOEA.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0 font-mono text-xs text-[#bac9cc]">
              <div className="bg-[#151c26] px-3.5 py-2 rounded-xl border border-[#ffd799]/30 shadow-sm flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#ffd799]" />
                <span className="text-[#ffd799] font-bold">21 – 22 DEC 2026</span>
              </div>
              <div className="bg-[#151c26] px-3.5 py-2 rounded-xl border border-[#00e5ff]/30 shadow-sm flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#00e5ff]" />
                <span className="text-[#c3f5ff] font-bold">PRIZES: 24 DEC 2026</span>
              </div>
              <div className="bg-[#151c26] px-3.5 py-2 rounded-xl border border-[#3b494c]/40 shadow-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#00e5ff]" />
                <span>GCOEA CAMPUS</span>
              </div>
            </div>
          </div>

          {!registrationOpen && (
            <div className="mb-8 p-4 rounded-2xl bg-rose-950/50 border border-rose-500/35 text-rose-200 flex items-center gap-3 text-xs sm:text-sm">
              <Lock className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong className="font-mono uppercase text-rose-300 mr-2">Registrations Closed:</strong>
                {closureMessage}
              </span>
            </div>
          )}

          {/* ================================================================== */}
          {/* 2. DAY FILTER CARDS                                                */}
          {/* ================================================================== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7 mb-10 sm:mb-12">
            {SCHEDULE_DATA.map((dayItem, index) => {
              const isSelected = activeDayIndex === index;
              const isGold = dayItem.accent === 'gold';

              return (
                <Reveal key={dayItem.day} delay={index * 90}>
                  <button
                    type="button"
                    onClick={() => setActiveDayIndex(isSelected ? 'all' : index)}
                    className={`w-full text-left p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#151c26] via-[#19202a] to-[#121821] flex flex-col gap-4 transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden border ${
                      isSelected
                        ? isGold
                          ? 'border-[#ffd799] shadow-[0_0_28px_rgba(255,215,153,0.2)]'
                          : 'border-[#00e5ff] shadow-[0_0_28px_rgba(0,229,255,0.22)]'
                        : 'border-[#3b494c]/35 hover:border-[#00daf3]/55'
                    } ${isGold ? 'border-t-4 border-t-[#ffd799]' : 'border-t-4 border-t-[#00e5ff]'}`}
                  >
                    <div
                      className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-15 group-hover:opacity-35 transition-opacity pointer-events-none"
                      style={{ backgroundColor: isGold ? '#ffd799' : '#00e5ff' }}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 relative z-10">
                      <span
                        className={`font-mono text-xs font-bold uppercase tracking-wider ${
                          isGold ? 'text-[#ffd799]' : 'text-[#00daf3]'
                        }`}
                      >
                        {dayItem.day.toUpperCase()} ({dayItem.date})
                      </span>

                      <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#0d141d] border border-white/10 text-slate-200 flex items-center gap-1.5">
                        <Clock className={`w-3.5 h-3.5 ${isGold ? 'text-[#ffd799]' : 'text-[#00e5ff]'}`} />
                        {dayItem.window}
                      </span>
                    </div>

                    <div className="relative z-10">
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white group-hover:text-[#c3f5ff] transition-colors">
                        {dayItem.title}
                      </h2>
                      <p className="font-sans text-xs sm:text-sm text-[#bac9cc] leading-relaxed mt-2">
                        {dayItem.summary}
                      </p>
                    </div>

                    <div className="mt-auto pt-4 border-t border-[#3b494c]/30 flex flex-wrap items-center justify-between gap-2 font-mono text-xs relative z-10">
                      <span className="px-2.5 py-1 rounded-md bg-[#0d141d] border border-white/10 text-[#c3f5ff]">
                        {dayItem.slotsCount}
                      </span>

                      <span
                        className={`font-semibold flex items-center gap-1 ${
                          isGold ? 'text-[#ffd799]' : 'text-[#00daf3]'
                        }`}
                      >
                        <span>{isSelected ? 'Showing Day' : 'Filter Day'}</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* ================================================================== */}
          {/* 3. FILTER BAR & TIMETABLE SECTIONS                                 */}
          {/* ================================================================== */}
          <div className="mb-14">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveDayIndex('all')}
                  className={`font-mono text-xs font-semibold uppercase px-4 py-2 rounded-lg border transition-all duration-200 ${
                    activeDayIndex === 'all'
                      ? 'bg-[#00e5ff]/15 text-[#00e5ff] border-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.25)]'
                      : 'bg-[#151c26] text-[#bac9cc] border-[#3b494c]/30 hover:border-[#00daf3]/40 hover:text-white'
                  }`}
                >
                  All Days (21–22 Dec)
                </button>
                {SCHEDULE_DATA.map((d, idx) => (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setActiveDayIndex(idx)}
                    className={`font-mono text-xs font-semibold uppercase px-4 py-2 rounded-lg border transition-all duration-200 ${
                      activeDayIndex === idx
                        ? d.accent === 'gold'
                          ? 'bg-[#ffd799]/15 text-[#ffd799] border-[#ffd799] shadow-[0_0_12px_rgba(255,215,153,0.25)]'
                          : 'bg-[#00e5ff]/15 text-[#00e5ff] border-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.25)]'
                        : 'bg-[#151c26] text-[#bac9cc] border-[#3b494c]/30 hover:border-[#00daf3]/40 hover:text-white'
                    }`}
                  >
                    {d.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-12">
              {SCHEDULE_DATA.filter((_, idx) => activeDayIndex === 'all' || activeDayIndex === idx).map(
                (dayData) => {
                  const isGold = dayData.accent === 'gold';
                  return (
                    <div key={dayData.day} className="space-y-5">
                      {/* Day Header Bar */}
                      <div className="flex flex-wrap items-center gap-3 bg-[#151c26] px-4 sm:px-6 py-3.5 rounded-xl border border-[#3b494c]/40 shadow-md">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            isGold ? 'bg-[#ffd799]' : 'bg-[#00e5ff]'
                          }`}
                        />
                        <span
                          className={`font-mono text-xs sm:text-sm font-bold uppercase ${
                            isGold ? 'text-[#ffd799]' : 'text-[#00daf3]'
                          }`}
                        >
                          {dayData.day} ({dayData.date})
                        </span>
                        <span className="text-slate-600 hidden sm:inline">|</span>
                        <span className="font-display font-bold text-white text-sm sm:text-base">
                          {dayData.title}
                        </span>
                        <span className="ml-auto font-mono text-[11px] text-[#c3f5ff] bg-[#0d141d] px-2.5 py-1 rounded-md border border-white/10">
                          {dayData.window}
                        </span>
                      </div>

                      {/* Desktop Timetable Table */}
                      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#3b494c]/40 bg-[#151c26]/95 shadow-lg">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#0d141d] border-b border-[#3b494c]/40 font-mono text-[11px] uppercase tracking-wider text-[#93a4b8]">
                              <th className="py-3.5 px-5 w-20">Sr. No.</th>
                              <th className="py-3.5 px-5">Event</th>
                              <th className="py-3.5 px-5 w-36">Start Time</th>
                              <th className="py-3.5 px-5 w-36">End Time</th>
                              <th className="py-3.5 px-5 w-44">Final Evaluation</th>
                              <th className="py-3.5 px-5 text-right w-48">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#3b494c]/25 text-sm">
                            {dayData.events.map((evt) => (
                              <tr
                                key={`${dayData.day}-${evt.srNo}`}
                                className="hover:bg-[#19202a]/90 transition-colors"
                              >
                                <td className="py-4 px-5 font-mono text-xs font-bold text-[#93a4b8]">
                                  {evt.srNo}.
                                </td>
                                <td className="py-4 px-5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-display font-bold text-white text-base">
                                      {evt.title}
                                    </span>
                                    {evt.websiteName && evt.websiteName.toLowerCase() !== evt.title.toLowerCase() && (
                                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#00e5ff]/10 text-[#00daf3] border border-[#00e5ff]/25">
                                        {evt.websiteName}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-4 px-5 font-mono text-xs font-bold text-[#ffd799]">
                                  {evt.startTime}
                                </td>
                                <td className="py-4 px-5 font-mono text-xs font-bold text-slate-200">
                                  {evt.endTime}
                                </td>
                                <td className="py-4 px-5 font-mono text-xs">
                                  <span
                                    className={`inline-block px-2.5 py-1 rounded-md border ${
                                      evt.finalEvaluation === '--'
                                        ? 'text-slate-400 bg-[#0d141d] border-white/10'
                                        : 'text-[#c3f5ff] bg-[#00e5ff]/10 border-[#00e5ff]/25'
                                    }`}
                                  >
                                    {evt.finalEvaluation}
                                  </span>
                                </td>
                                <td className="py-4 px-5 text-right">
                                  {evt.eventId ? (
                                    <div className="inline-flex items-center gap-2">
                                      <Link
                                        to={`/events/${evt.eventId}`}
                                        className="px-3 py-1.5 rounded-lg text-xs font-mono text-[#bac9cc] hover:text-white bg-[#0d141d] border border-[#3b494c]/40 hover:border-[#00daf3]/50 transition-colors"
                                      >
                                        Details
                                      </Link>
                                      {registrationOpen ? (
                                        <Link
                                          to={`/register/${evt.eventId}`}
                                          className="px-3.5 py-1.5 rounded-lg bg-[#00e5ff] text-[#00131c] font-mono text-xs uppercase font-bold hover:bg-[#52eeff] transition-all inline-flex items-center gap-1"
                                        >
                                          <Zap className="w-3 h-3 fill-current" />
                                          <span>Register</span>
                                        </Link>
                                      ) : (
                                        <button
                                          type="button"
                                          disabled
                                          className="px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-500/35 text-rose-300 font-mono text-xs uppercase font-bold cursor-not-allowed opacity-80 inline-flex items-center gap-1"
                                        >
                                          <Lock className="w-3 h-3" />
                                          <span>Closed</span>
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="font-mono text-[11px] text-slate-400 px-2.5 py-1 rounded bg-[#0d141d] border border-white/10">
                                      Check-in Window
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards */}
                      <div className="md:hidden space-y-3.5">
                        {dayData.events.map((evt) => (
                          <div
                            key={`${dayData.day}-mobile-${evt.srNo}`}
                            className="p-4 rounded-2xl bg-[#151c26] border border-[#3b494c]/40 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-[10px] font-bold text-[#00daf3] uppercase">
                                  Slot #{evt.srNo} · {evt.badge}
                                </span>
                                <h3 className="font-display font-bold text-base text-white mt-0.5">
                                  {evt.title}
                                </h3>
                                {evt.websiteName && evt.websiteName.toLowerCase() !== evt.title.toLowerCase() && (
                                  <span className="inline-block mt-1 font-mono text-[10px] px-2 py-0.5 rounded bg-[#00e5ff]/10 text-[#00daf3] border border-[#00e5ff]/25">
                                    {evt.websiteName}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 font-mono text-[11px]">
                              <div className="p-2 rounded-lg bg-[#0d141d] border border-white/5">
                                <span className="block text-[9px] text-slate-400 uppercase">Start</span>
                                <span className="text-[#ffd799] font-bold">{evt.startTime}</span>
                              </div>
                              <div className="p-2 rounded-lg bg-[#0d141d] border border-white/5">
                                <span className="block text-[9px] text-slate-400 uppercase">End</span>
                                <span className="text-white font-bold">{evt.endTime}</span>
                              </div>
                              <div className="p-2 rounded-lg bg-[#0d141d] border border-white/5">
                                <span className="block text-[9px] text-slate-400 uppercase">Evaluation</span>
                                <span className="text-[#c3f5ff] font-bold">{evt.finalEvaluation}</span>
                              </div>
                            </div>

                            {evt.eventId && (
                              <div className="flex items-center gap-2 pt-2">
                                <Link
                                  to={`/events/${evt.eventId}`}
                                  className="flex-1 text-center px-3 py-2 rounded-lg text-xs font-mono text-[#bac9cc] bg-[#0d141d] border border-[#3b494c]/40"
                                >
                                  Details
                                </Link>
                                {registrationOpen ? (
                                  <Link
                                    to={`/register/${evt.eventId}`}
                                    className="flex-1 text-center px-3 py-2 rounded-lg bg-[#00e5ff] text-[#00131c] font-mono text-xs uppercase font-bold"
                                  >
                                    Register
                                  </Link>
                                ) : (
                                  <span className="flex-1 text-center px-3 py-2 rounded-lg bg-rose-950/60 border border-rose-500/35 text-rose-300 font-mono text-xs uppercase font-bold">
                                    Closed
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* ================================================================== */}
          {/* 4. PRIZE DISTRIBUTION NOTICE (24 DECEMBER 2026)                    */}
          {/* ================================================================== */}
          <Reveal className="mb-14">
            <div className="rounded-3xl bg-gradient-to-br from-[#16202d] via-[#192332] to-[#111924] border border-[#ffd799]/40 p-6 sm:p-8 lg:p-10 relative overflow-hidden shadow-[0_0_35px_rgba(255,215,153,0.12)]">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ffd799] to-transparent opacity-80" />
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#ffd799] bg-[#ffd799]/10 px-3 py-1 rounded-lg border border-[#ffd799]/30">
                    <Trophy className="w-4 h-4" />
                    <span>PRIZE DISTRIBUTION CEREMONY</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    24 December 2026
                  </h2>
                  <p className="font-sans text-sm sm:text-base text-[#dce3f0] leading-relaxed">
                    Srijan Prize Distribution will be held with the Zenith Prize Distribution on{' '}
                    <strong className="text-[#ffd799]">24 December 2026</strong>.
                  </p>
                </div>

                <div className="shrink-0 font-mono text-xs px-4 py-3 rounded-xl bg-[#0d141d] border border-[#ffd799]/30 text-[#ffd799] font-bold flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>24 DEC 2026 · WITH ZENITH</span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* ================================================================== */}
          {/* 5. SUMMARY & REPORTING GUIDELINES                                  */}
          {/* ================================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
            <div className="p-6 sm:p-7 rounded-2xl bg-[#151c26] border border-[#00e5ff]/25 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#00daf3] font-mono text-xs font-bold uppercase mb-4">
                  <Layers className="w-4 h-4 text-[#00e5ff]" />
                  <span>SCHEDULE OVERVIEW</span>
                </div>

                <div className="space-y-3">
                  {OVERVIEW_ROWS.map((row) => (
                    <div
                      key={row.day}
                      className="p-3 rounded-xl bg-[#0d141d] border border-white/10 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-mono text-xs font-bold text-white">{row.day}</div>
                        <div className="font-sans text-[11px] text-[#bac9cc]">{row.detail}</div>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-[#ffd799] bg-[#ffd799]/10 px-2.5 py-1 rounded border border-[#ffd799]/25 shrink-0">
                        {row.window}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-7 rounded-2xl bg-[#151c26] border border-[#3b494c]/35 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#00daf3] font-mono text-xs font-bold uppercase mb-3">
                  <ShieldCheck className="w-4 h-4 text-[#00e5ff]" />
                  <span>REPORTING &amp; CHECK-IN</span>
                </div>
                <h4 className="font-display font-bold text-lg text-white mb-2">
                  Registration Desk (9:00 AM – 10:00 AM)
                </h4>
                <p className="text-xs sm:text-sm text-[#bac9cc] leading-relaxed">
                  Registration of events on both Day 1 (21 Dec) and Day 2 (22 Dec) takes place from 9:00 AM to 10:00 AM. Carry your college ID card and registration confirmation ID.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-[#00daf3] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>GCOEA Campus, Amravati</span>
              </div>
            </div>

            <div className="p-6 sm:p-7 rounded-2xl bg-[#151c26] border border-[#3b494c]/35 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#ffd799] font-mono text-xs font-bold uppercase mb-3">
                  <Sparkles className="w-4 h-4 text-[#ffd799]" />
                  <span>EVALUATION WINDOW</span>
                </div>
                <h4 className="font-display font-bold text-lg text-white mb-2">
                  Jury &amp; Final Evaluation
                </h4>
                <p className="text-xs sm:text-sm text-[#bac9cc] leading-relaxed">
                  Day 1 final evaluations follow each event&apos;s scheduled window, while Day 2 final evaluations run simultaneously with the respective competitions.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-[#ffd799] flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                <span>Prize Distribution on 24 Dec 2026</span>
              </div>
            </div>
          </div>

        </div>

        <CTASection />
      </div>
    </PageTransition>
  );
}
