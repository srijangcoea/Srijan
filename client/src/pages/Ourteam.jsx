import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Clock, ArrowRight, Sparkles } from 'lucide-react';
import PageTransition from '../components/PageTransition';

export default function Ourteam() {
  return (
    <PageTransition>
      <div className="w-full pt-28 sm:pt-32 pb-24 bg-[#0d141d] bg-circuit-grid min-h-screen text-[#dce3f0] flex flex-col justify-center">
        <div className="w-full max-w-4xl mx-auto px-6 lg:px-12">
          <div className="rounded-3xl bg-[#081522]/90 border border-[#22e5ff]/30 p-8 sm:p-14 text-center backdrop-blur-xl shadow-[0_0_40px_rgba(34,229,255,0.12)] relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#22e5ff]/70 to-transparent" />
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#22e5ff]/10 rounded-full blur-[90px] pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-[#ffd799]/10 rounded-full blur-[90px] pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0d141d] border border-[#22e5ff]/40 flex items-center justify-center text-[#22e5ff] shadow-[0_0_24px_rgba(34,229,255,0.25)] mb-6">
                <Users className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#22e5ff]/10 border border-[#22e5ff]/30 font-mono text-xs uppercase tracking-widest text-[#22e5ff] mb-4">
                <Clock className="w-3.5 h-3.5" />
                <span>Our Team</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-4">
                Coming Soon
              </h1>

              <p className="font-sans text-sm sm:text-base text-[#bac9cc] max-w-xl leading-relaxed mb-8">
                The Srijan 2026 organizing team details will be updated here soon. Stay tuned!
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
                <Link
                  to="/events"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-mono text-xs uppercase font-bold text-[#00131c] bg-[#22e5ff] hover:bg-[#52eeff] shadow-[0_0_20px_rgba(34,229,255,0.4)] transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Explore Events</span>
                </Link>

                <Link
                  to="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-mono text-xs uppercase font-semibold text-[#c3f5ff] bg-[#151c26] hover:bg-[#19202a] border border-[#22e5ff]/30 hover:border-[#22e5ff] transition-all"
                >
                  <span>Back to Home</span>
                  <ArrowRight className="w-4 h-4 text-[#22e5ff]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
