import React, { useState, useRef, useEffect } from 'react';
import EventCard from './EventCard';
import BrochureModal from './BrochureModal';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Globally configure GSAP for smoothness
gsap.config({ force3D: true });

export default function EventGrid({ events }) {
  const [selectedEventForBrochure, setSelectedEventForBrochure] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const gridRef = useRef(null);
  const ctxRef = useRef(null);
  const rafRef = useRef(null);

  const categories = ['All', 'Technical', 'Non-Technical'];
  const technicalEvents = events.filter((e) => e.category === 'Technical');
  const nonTechnicalEvents = events.filter((e) => e.category === 'Non-Technical');

  const showTechnical = selectedCategory === 'All' || selectedCategory === 'Technical';
  const showNonTechnical = selectedCategory === 'All' || selectedCategory === 'Non-Technical';

  useEffect(() => {
    // Skip for reduced-motion users
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Cancel any pending frame and kill previous context
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (ctxRef.current) { ctxRef.current.revert(); ctxRef.current = null; }

    rafRef.current = requestAnimationFrame(() => {
      if (!gridRef.current) return;
      const cards = Array.from(gridRef.current.querySelectorAll('[data-event-card]'));
      if (!cards.length) return;

      ctxRef.current = gsap.context(() => {
        gsap.set(cards, { opacity: 0, y: 24, force3D: true });

        ScrollTrigger.batch(cards, {
          start: 'top 95%',
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.07,
              ease: 'power2.out',
              force3D: true,
              overwrite: 'auto',
            });
          },
        });
      }, gridRef);
    });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (ctxRef.current) { ctxRef.current.revert(); ctxRef.current = null; }
    };
  }, [events.length, selectedCategory]);

  return (
    <div className="w-full" ref={gridRef}>
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-8 sm:mb-10">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-200 border ${
              selectedCategory === cat
                ? 'bg-[#00e5ff]/15 text-[#00e5ff] border-[#00e5ff] font-bold shadow-[0_0_12px_rgba(0,229,255,0.25)]'
                : 'bg-[#151c26] text-[#bac9cc] border-[#3b494c]/30 hover:border-[#00daf3]/40 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-12 sm:space-y-16">
        {/* Section 1: Technical Events (First 6 Events) */}
        {showTechnical && technicalEvents.length > 0 && (
          <section aria-labelledby="technical-events-heading">
            <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#22e5ff]/20">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22e5ff] shadow-[0_0_8px_#22e5ff]" />
                <h3
                  id="technical-events-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
                >
                  Technical
                </h3>
              </div>
              <span className="font-mono text-xs text-[#22e5ff] bg-[#22e5ff]/10 px-3 py-1 rounded-full border border-[#22e5ff]/30">
                {technicalEvents.length} Events
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 md:gap-8">
              {technicalEvents.map((event) => (
                <div key={event.id} data-event-card="true" className="h-full">
                  <EventCard
                    event={event}
                    onOpenBrochure={(ev) => setSelectedEventForBrochure(ev)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 2: Non-Technical Events (Events 7 & 8) */}
        {showNonTechnical && nonTechnicalEvents.length > 0 && (
          <section aria-labelledby="non-technical-events-heading">
            <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#ffd799]/20">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffd799] shadow-[0_0_8px_#ffd799]" />
                <h3
                  id="non-technical-events-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
                >
                  Non-Technical
                </h3>
              </div>
              <span className="font-mono text-xs text-[#ffd799] bg-[#ffd799]/10 px-3 py-1 rounded-full border border-[#ffd799]/30">
                {nonTechnicalEvents.length} Events
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 md:gap-8">
              {nonTechnicalEvents.map((event) => (
                <div key={event.id} data-event-card="true" className="h-full">
                  <EventCard
                    event={event}
                    onOpenBrochure={(ev) => setSelectedEventForBrochure(ev)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {selectedEventForBrochure && (
        <BrochureModal
          isOpen={Boolean(selectedEventForBrochure)}
          onClose={() => setSelectedEventForBrochure(null)}
          event={selectedEventForBrochure}
        />
      )}
    </div>
  );
}
