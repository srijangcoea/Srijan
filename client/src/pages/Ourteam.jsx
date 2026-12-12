import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Award,
  ShieldCheck,
  Sparkles,
  Calendar,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import CTASection from '../components/CTASection';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';

const MANAGING_COMMITTEE = [
  { role: 'Principal, GCoEA', name: 'Dr. A. M. Mahalle' },
  { role: 'Head of Department, E&Tc, GCoEA', name: 'Dr. P. R. Deshmukh' },
  { role: 'Faculty In-charge, Srijan', name: 'S. J. Meshram' },
];

const STUDENTS_CORE_ROLES = [
  {
    role: 'Chairperson, Srijan',
    members: ['Miss. Gayatri R. Fale'],
    accent: 'gold',
  },
  {
    role: 'Vice Chairperson, Srijan',
    members: ['Mr. Vedant Chaware'],
    accent: 'cyan',
  },
  {
    role: 'Event Associate, Srijan',
    members: ['Miss. Samrudhi Take'],
    accent: 'cyan',
  },
  {
    role: 'Event Associate, Srijan',
    members: ['Mr. Magan Susurkar'],
    accent: 'cyan',
  },
];

const EVENT_MENTORS = [
  'Miss. Dnyaneshwari Ade',
  'Mr. Chaitanya Giri',
  'Mr. Palash Khandelwal',
  'Mr. Urvish Rode',
  'Miss. Vividha Vaidya',
  'Miss. Purva Bobade',
  'Mr. Vivek Khodwe',
];

const STUDENTS_COMMITTEE = [
  {
    srNo: '1',
    committee: 'Technical Support',
    heads: ['Mr. Tejas Jalit'],
    coHeads: ['Miss. Samrudhi Take'],
  },
  {
    srNo: '2',
    committee: 'Operations & Logistics',
    heads: ['Mr. Ritesh Devraye', 'Mr. Sanket Dhumale'],
    coHeads: ['Mr. Deepak Reddirouthu', 'Mr. Viraj Mohod'],
  },
  {
    srNo: '3',
    committee: 'Printing & Fitting',
    heads: ['Mr. Prit Gondhalekar'],
    coHeads: ['Mr. Abhijeet Patil'],
  },
  {
    srNo: '4',
    committee: 'Hospitality & Ceremony',
    heads: ['Mr. Nirbhay Rathod'],
    coHeads: ['Miss. Vaishali Kulkarni', 'Mr. Sanmit Goindani'],
  },
  {
    srNo: '5',
    committee: 'Publicity & Media',
    heads: ['Miss. Tanvi Ghongade'],
    coHeads: ['Miss. Pratiksha Jadhao', 'Miss. Gayatri Deshmukh'],
  },
  {
    srNo: '6',
    committee: 'Designing & Editing',
    heads: ['Mr. Malik Badri'],
    coHeads: [],
  },
  {
    srNo: '7',
    committee: 'Art & Decoration',
    heads: ['Miss. Mitali Rathi', 'Miss. Gauri Pohokar', 'Miss. Ragini Gaikwad'],
    coHeads: ['Miss. Jividha Mundhada', 'Miss. Mrugaya Saraf'],
  },
  {
    srNo: '8',
    committee: 'Anchoring',
    heads: ['Miss. Arpita Kulkarni'],
    coHeads: ['Miss. Parnani Khole'],
  },
  {
    srNo: '9',
    committee: 'Registration and Help Desk Management',
    heads: ['Miss. Arpita Kulkarni'],
    coHeads: ['Miss. Vaishali Kulkarni'],
  },
  {
    srNo: '10',
    committee: 'Report & Documentation',
    heads: ['Mr. Bhavesh Kale'],
    coHeads: [],
  },
];

export default function Ourteam() {
  return (
    <PageTransition>
      <div className="w-full pt-28 sm:pt-32 pb-20 bg-[#0d141d] bg-circuit-grid min-h-screen text-[#dce3f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">

          {/* ================================================================== */}
          {/* 1. HEADER                                                          */}
          {/* ================================================================== */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-[#3b494c]/30">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm text-[#00daf3] tracking-wider">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00e5ff] animate-pulse" />
                <span>SYS_CORE // SRIJAN_2026 // CORE_TEAM</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight">
                Core Team &amp; Committees
              </h1>
              <p className="font-sans text-sm sm:text-base text-[#bac9cc] max-w-2xl leading-relaxed mt-1">
                Managing Committee, Students Core Committee, and Srijan Students Committee organizing Srijan&apos;26 at Government College of Engineering, Amravati.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-mono text-xs">
              <div className="bg-[#151c26] px-3.5 py-2 rounded-xl border border-[#ffd799]/30 text-[#ffd799] font-bold flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>21 – 22 DEC 2026</span>
              </div>
              <Link
                to="/events"
                className="bg-[#151c26] hover:bg-[#19202a] px-3.5 py-2 rounded-xl border border-[#00e5ff]/35 text-[#c3f5ff] font-bold flex items-center gap-1.5 transition-colors"
              >
                <span>Event Coordinators</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#00e5ff]" />
              </Link>
            </div>
          </div>

          {/* ================================================================== */}
          {/* 2. MANAGING COMMITTEE                                              */}
          {/* ================================================================== */}
          <Reveal className="mb-14">
            <div className="flex items-center gap-2.5 mb-5">
              <ShieldCheck className="w-5 h-5 text-[#ffd799]" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Managing Committee
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {MANAGING_COMMITTEE.map((item) => (
                <div
                  key={item.role}
                  className="p-6 rounded-2xl bg-gradient-to-br from-[#151c26] via-[#19202a] to-[#121821] border border-[#ffd799]/30 shadow-[0_6px_28px_rgba(0,0,0,0.4)] relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ffd799]/70 to-transparent" />
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#ffd799] font-semibold mb-2">
                    {item.role}
                  </div>
                  <div className="font-display text-xl font-bold text-white">
                    {item.name}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* ================================================================== */}
          {/* 3. STUDENTS CORE COMMITTEE                                         */}
          {/* ================================================================== */}
          <Reveal className="mb-14">
            <div className="flex items-center gap-2.5 mb-5">
              <Award className="w-5 h-5 text-[#00e5ff]" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Students Core Committee
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              {STUDENTS_CORE_ROLES.map((item, idx) => {
                const isGold = item.accent === 'gold';
                return (
                  <div
                    key={`${item.role}-${idx}`}
                    className={`p-6 rounded-2xl bg-[#151c26] border relative overflow-hidden ${
                      isGold
                        ? 'border-[#ffd799]/40 shadow-[0_0_24px_rgba(255,215,153,0.1)]'
                        : 'border-[#00e5ff]/30 shadow-[0_0_24px_rgba(0,229,255,0.08)]'
                    }`}
                  >
                    <div
                      className={`font-mono text-[11px] uppercase tracking-wider font-bold mb-3 ${
                        isGold ? 'text-[#ffd799]' : 'text-[#00daf3]'
                      }`}
                    >
                      {item.role}
                    </div>
                    <div className="space-y-1.5">
                      {item.members.map((member) => (
                        <div
                          key={member}
                          className="font-display text-lg font-bold text-white flex items-center gap-2"
                        >
                          <UserCheck className={`w-4 h-4 shrink-0 ${isGold ? 'text-[#ffd799]' : 'text-[#00e5ff]'}`} />
                          <span>{member}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Event Mentors Card */}
            <div className="p-6 sm:p-7 rounded-2xl bg-[#151c26]/95 border border-[#3b494c]/40">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#00daf3] font-bold">
                  <Sparkles className="w-4 h-4 text-[#00e5ff]" />
                  <span>Event Mentors</span>
                </div>
                <span className="font-mono text-[11px] text-[#93a4b8]">
                  {EVENT_MENTORS.length} Mentors
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {EVENT_MENTORS.map((mentor) => (
                  <div
                    key={mentor}
                    className="px-4 py-2.5 rounded-xl bg-[#0d141d] border border-white/10 font-sans text-sm font-semibold text-white flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] shrink-0" />
                    <span>{mentor}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* ================================================================== */}
          {/* 4. SRIJAN STUDENTS COMMITTEE                                       */}
          {/* ================================================================== */}
          <Reveal className="mb-16">
            <div className="flex items-center gap-2.5 mb-5">
              <Users className="w-5 h-5 text-[#00e5ff]" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Srijan Students Committee
              </h2>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-hidden rounded-2xl border border-[#3b494c]/40 bg-[#151c26]/95 shadow-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0d141d] border-b border-[#3b494c]/40 font-mono text-[11px] uppercase tracking-wider text-[#93a4b8]">
                    <th className="py-3.5 px-5 w-20">Sr. No.</th>
                    <th className="py-3.5 px-5">Committee</th>
                    <th className="py-3.5 px-5">Head</th>
                    <th className="py-3.5 px-5">Co-head</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3b494c]/25 text-sm">
                  {STUDENTS_COMMITTEE.map((row) => (
                    <tr key={row.srNo} className="hover:bg-[#19202a]/90 transition-colors align-top">
                      <td className="py-4 px-5 font-mono text-xs font-bold text-[#93a4b8]">
                        {row.srNo}.
                      </td>
                      <td className="py-4 px-5 font-display font-bold text-white text-base">
                        {row.committee}
                      </td>
                      <td className="py-4 px-5">
                        <div className="space-y-1">
                          {row.heads.map((h) => (
                            <div key={h} className="text-sm font-medium text-[#ffd799]">
                              {h}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        {row.coHeads.length > 0 ? (
                          <div className="space-y-1">
                            {row.coHeads.map((c) => (
                              <div key={c} className="text-sm font-medium text-[#c3f5ff]">
                                {c}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="font-mono text-xs text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3.5">
              {STUDENTS_COMMITTEE.map((row) => (
                <div
                  key={`mobile-${row.srNo}`}
                  className="p-4 rounded-2xl bg-[#151c26] border border-[#3b494c]/40 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#0d141d] text-[#00daf3] border border-[#00e5ff]/25">
                      #{row.srNo}
                    </span>
                    <h3 className="font-display font-bold text-base text-white">
                      {row.committee}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                    <div className="p-2.5 rounded-xl bg-[#0d141d] border border-white/5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                        Head
                      </span>
                      <div className="space-y-0.5 text-xs font-semibold text-[#ffd799]">
                        {row.heads.map((h) => (
                          <div key={h}>{h}</div>
                        ))}
                      </div>
                    </div>

                    {row.coHeads.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-[#0d141d] border border-white/5">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                          Co-head
                        </span>
                        <div className="space-y-0.5 text-xs font-semibold text-[#c3f5ff]">
                          {row.coHeads.map((c) => (
                            <div key={c}>{c}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

        </div>

        <CTASection />
      </div>
    </PageTransition>
  );
}
