import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Reveal from './Reveal';
import {
  Mail,
  MapPin,
  Calendar,
  ArrowUp,
  Terminal,
  Heart,
  Shield,
  Instagram
} from 'lucide-react';
import { siteConfig } from '../data/events';
import { useRegistrationStatus } from '../contexts/RegistrationStatusContext';
import sMarkImg from '../assets/srijan-s-mark.png';

export default function Footer() {
  const { registrationOpen } = useRegistrationStatus();
  // Interactive Easter egg state (Clicking logo 5 times)
  const [clickCount, setClickCount] = useState(0);
  const [easterEggActive, setEasterEggActive] = useState(false);

  // Easter Egg 1: Console message on mount
  useEffect(() => {
    const consoleStyle = [
      'color: #22e5ff',
      'background: #070A18',
      'font-size: 13px',
      'font-family: monospace',
      'padding: 8px 14px',
      'border-left: 4px solid #22e5ff',
      'border-radius: 4px',
      'font-weight: bold'
    ].join(';');

    console.log(
      `%c⚡ [SRIJAN 2026] HACKATHON CONSOLE ACTIVE ⚡\n` +
      `"Build. Break. Ship. Together, we create."\n` +
      `💡 Pro-tip: Click the Srijan 'S' emblem 5 times in the footer to toggle Cyber Overdrive!`,
      consoleStyle
    );
  }, []);

  // Handle Logo Easter Egg click
  const handleLogoClick = () => {
    const nextCount = clickCount + 1;
    setClickCount(nextCount);

    if (nextCount === 5) {
      setEasterEggActive(true);
      setTimeout(() => {
        setEasterEggActive(false);
        setClickCount(0);
      }, 6000);
    }
  };

  // Smooth scroll to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick navigation links
  const quickLinks = [
    { label: 'About Fest', to: '/about' },
    { label: 'All Events & Tracks', to: '/events' },
    { label: 'Schedule & Timeline', to: '/schedule' },
    { label: 'Prizes & Rewards', to: '/events' },
    { label: 'FAQs & Support', to: '/about' },
  ];

  // Hacker resources
  const resourceLinks = [
    { label: 'Hackathon Rules', href: '#rules' },
    { label: 'Code of Conduct', href: '#conduct' },
    { label: 'Mentors & Judges', href: '#mentors' },
    { label: 'Past Highlights (2025)', href: '#past-winners' },
    { label: 'Campus Navigation & Stay', href: '#venue' },
  ];

  return (
    <footer
      role="contentinfo"
      aria-label="Footer"
      className="hidden md:block relative bg-[#030a14] text-slate-300 font-sans border-t border-[#22e5ff]/15 overflow-hidden content-auto"
    >
      {/* Background Radial Glow Effects */}
      <div
        className="absolute top-0 left-1/3 -translate-x-1/2 w-[500px] h-[300px] bg-[#22e5ff]/10 rounded-full blur-[100px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 right-10 w-96 h-96 bg-[#22e5ff]/8 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Blue Highlight Border */}
      <div
        className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#22e5ff]/40 to-transparent"
        aria-hidden="true"
      />

      {/* Easter Egg Floating Cyber Banner */}
      {easterEggActive && (
        <div className="relative z-50 bg-gradient-to-r from-[#031a28] via-[#081522] to-[#031a28] text-[#22e5ff] px-4 py-3 text-center text-xs md:text-sm font-mono border-b border-[#22e5ff]/40 animate-pulse flex items-center justify-center gap-2">
          <Terminal className="w-4 h-4 text-[#22e5ff] animate-spin" />
          <span>🚀 [CYBER OVERDRIVE ACTIVATED] Root access granted. Welcome to Srijan 2026, Hacker!</span>
        </div>
      )}


      {/* 3. MAIN MULTI-COLUMN FOOTER CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          
          {/* Col 1: Brand & Identity (lg: 4 cols) */}
          <Reveal delay={0} className="lg:col-span-4 space-y-5">
            {/* Logo + Tagline */}
            <div
              onClick={handleLogoClick}
              className="inline-flex items-center gap-3 cursor-pointer select-none group"
              title="Click 5 times for a secret easter egg!"
            >
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#22e5ff]/30 group-hover:border-[#22e5ff] transition-all bg-[#081522] flex-shrink-0 shadow-lg group-hover:shadow-[0_0_20px_rgba(34,229,255,0.3)]">
                <img
                  src={sMarkImg}
                  alt="Srijan S Emblem"
                  width="44"
                  height="44"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain p-0.5 group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-black tracking-wider text-2xl text-white group-hover:text-[#22e5ff] transition-colors">
                  {siteConfig.name} {siteConfig.edition}
                </span>
                <span className="text-[10px] tracking-[0.2em] uppercase font-mono text-[#22e5ff]">
                  {siteConfig.tagline} • BUILD. BREAK. SHIP.
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Central India's benchmark technical festival empowering visionary collegiate innovators, builders, and developers through intense hackathons, design sprints, and technical showdowns.
            </p>

            {/* Event Key Facts Pill Card */}
            <div className="p-3.5 rounded-xl bg-[#081522]/70 border border-[#22e5ff]/15 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#22e5ff] shrink-0" />
                <span className="font-mono">Annual Technical Edition 2026</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#22e5ff] shrink-0" />
                <span>GCOEA Campus, Amravati, Maharashtra</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-400">
                <Shield className="w-4 h-4 text-[#22e5ff]/70 shrink-0" />
                <span>Organized by Government College of Engineering, Amravati</span>
              </div>
            </div>
          </Reveal>

          {/* Col 2: Quick Links (lg: 2 cols) */}
          <Reveal delay={90} className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-mono font-bold tracking-widest uppercase text-[#22e5ff] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22e5ff] shadow-[0_0_6px_#22e5ff]" />
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {quickLinks.map((item, idx) => (
                <li key={idx}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-2 text-slate-300 hover:text-[#22e5ff] transition-colors group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-[#22e5ff] transition-colors" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                {registrationOpen ? (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 text-[#22e5ff] font-medium hover:text-white transition-colors group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22e5ff] shadow-[0_0_6px_#22e5ff] group-hover:scale-125 transition-transform" />
                    <span>Register for Events</span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-2 text-rose-400/80 font-medium cursor-not-allowed">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    <span>Registrations Closed</span>
                  </span>
                )}
              </li>
            </ul>
          </Reveal>

          {/* Col 3: Resources & Guidelines (lg: 2 cols) */}
          <Reveal delay={180} className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-mono font-bold tracking-widest uppercase text-[#22e5ff] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22e5ff] shadow-[0_0_6px_#22e5ff]" />
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm">
              {resourceLinks.map((item, idx) => (
                <li key={idx}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-2 text-slate-300 hover:text-[#22e5ff] transition-colors group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-[#22e5ff] transition-colors" />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Col 4: Contact & Socials (lg: 4 cols) */}
          <Reveal delay={270} className="lg:col-span-4 space-y-5">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-widest uppercase text-[#22e5ff] mb-2 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22e5ff] shadow-[0_0_6px_#22e5ff]" />
                Connect With Us
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Have questions about events or registrations? Reach out to the Srijan 2026 organizing team.
              </p>

              <div className="mb-4">
                <a
                  href={`mailto:${siteConfig.contactEmail || 'srijan.gcoea@gmail.com'}`}
                  className="text-xs text-[#22e5ff] hover:text-[#22e5ff]/80 transition-colors inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{siteConfig.contactEmail || 'srijan.gcoea@gmail.com'}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Instagram */}
                <a
                  href={siteConfig.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Srijan on Instagram"
                  className="w-9 h-9 rounded-lg bg-[#081522] border border-[#22e5ff]/20 hover:border-[#22e5ff] hover:text-[#22e5ff] hover:shadow-[0_0_12px_rgba(34,229,255,0.25)] flex items-center justify-center text-slate-400 transition-all hover:scale-105"
                >
                  <Instagram className="w-4 h-4" />
                </a>

                {/* Email */}
                <a
                  href={`mailto:${siteConfig.contactEmail || 'srijan.gcoea@gmail.com'}`}
                  aria-label="Email Srijan Organizing Team"
                  className="w-9 h-9 rounded-lg bg-[#081522] border border-[#22e5ff]/20 hover:border-[#22e5ff] hover:text-[#22e5ff] hover:shadow-[0_0_12px_rgba(34,229,255,0.25)] flex items-center justify-center text-slate-400 transition-all hover:scale-105"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>
          </Reveal>

        </div>
      </div>

      {/* 4. BOTTOM BAR */}
      <div className="border-t border-[#22e5ff]/15 bg-[#030a14] py-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Left: Copyright & Credit */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-center md:text-left">
            <span>&copy; {new Date().getFullYear()} {siteConfig.name} {siteConfig.edition}. All rights reserved.</span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" /> by the Srijan Organizing Team
            </span>
          </div>

          {/* Right: Legal Links & Back to Top Button */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6 font-mono text-[11px]">
            <a
              href="#privacy"
              className="hover:text-[#22e5ff] transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#terms"
              className="hover:text-[#22e5ff] transition-colors"
            >
              Terms & Conditions
            </a>
            <a
              href="#conduct"
              className="hover:text-[#22e5ff] transition-colors"
            >
              Code of Conduct
            </a>

            {/* Back to top button */}
            <button
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#081522] border border-[#22e5ff]/20 text-slate-300 hover:text-white hover:border-[#22e5ff] hover:shadow-[0_0_12px_rgba(34,229,255,0.25)] transition-all"
            >
              <span>TOP</span>
              <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform text-[#22e5ff]" />
            </button>
          </div>

        </div>
      </div>
    </footer>
  );
}
