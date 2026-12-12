import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowRight, Sparkles } from 'lucide-react';
import { events } from '../data/events';
import RegistrationForm from '../components/RegistrationForm';
import PageTransition from '../components/PageTransition';
import { useRegistrationStatus } from '../contexts/RegistrationStatusContext';

/**
 * Registration Page
 * Guards direct route access when registrations are closed and displays
 * the admin-configured closure message.
 */
export default function Registration() {
  const { registrationOpen, closureMessage, loading } = useRegistrationStatus();

  return (
    <PageTransition>
      <div className="pt-24 sm:pt-28 pb-20 min-h-screen bg-[#030a14] selection:bg-[#22e5ff]/25 selection:text-[#22e5ff] relative overflow-hidden">
        {/* Background Ambient Grid & Radial Lighting */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(#22e5ff12 1px, transparent 1px), linear-gradient(90deg, #22e5ff12 1px, transparent 1px)',
            backgroundSize: '50px 50px',
            maskImage: 'radial-gradient(75% 75% at 50% 30%, #000 40%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(75% 75% at 50% 30%, #000 40%, transparent 100%)',
          }}
          aria-hidden="true"
        />
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[#22e5ff]/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute top-1/2 -right-20 w-96 h-96 bg-[#ffb400]/8 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {loading ? (
            <div className="min-h-[45vh] flex flex-col items-center justify-center gap-3 text-slate-400 font-mono text-xs">
              <div className="w-8 h-8 rounded-full border-2 border-[#22e5ff]/20 border-t-[#22e5ff] animate-spin" />
              <span>Checking registration availability...</span>
            </div>
          ) : !registrationOpen ? (
            <div className="max-w-2xl mx-auto my-8 rounded-3xl bg-[#06101c]/95 border border-rose-500/35 p-8 sm:p-12 text-center backdrop-blur-2xl shadow-[0_0_50px_rgba(244,63,94,0.15)] relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent" />

              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-400 mb-6 shadow-[0_0_25px_rgba(244,63,94,0.25)]">
                <Lock className="w-8 h-8" />
              </div>

              <div className="inline-block px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 font-mono text-[11px] uppercase tracking-widest text-rose-300 mb-4">
                Registration Closed
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
                Registrations Temporarily Closed
              </h1>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8">
                {closureMessage}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/events"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-mono text-xs uppercase font-bold text-[#00131c] bg-[#22e5ff] hover:bg-[#52eeff] shadow-[0_0_20px_rgba(34,229,255,0.4)] transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Explore Events</span>
                </Link>
                <Link
                  to="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-mono text-xs uppercase font-semibold text-slate-200 bg-[#0d1b2a] hover:bg-[#13263a] border border-white/15 transition-all"
                >
                  <span>Back to Home</span>
                  <ArrowRight className="w-4 h-4 text-[#22e5ff]" />
                </Link>
              </div>
            </div>
          ) : (
            <RegistrationForm eventsList={events} />
          )}
        </div>
      </div>
    </PageTransition>
  );
}
