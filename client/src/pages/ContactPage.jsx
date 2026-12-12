import React from 'react';
import { Mail, MapPin, Instagram, ArrowUpRight, Sparkles, Phone } from 'lucide-react';
import { siteConfig } from '../data/events';

export default function ContactPage() {
  const email = siteConfig.contactEmail || 'srijan.gcoea@gmail.com';
  const queryName = siteConfig.queryContact?.name || 'Tanvi Ghongade';
  const queryPhone = siteConfig.queryContact?.phone || '+91 96998 60968';
  const instagramUrl =
    siteConfig.socials?.instagram || 'https://www.instagram.com/srijan_gcoea?stkn=OTg3M2RkYXZxOHUx';

  return (
    <section className="pt-28 pb-16 px-4 sm:px-6 max-w-5xl mx-auto text-[#dce3f0]">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00e5ff]/10 border border-[#00e5ff]/30 text-[#00daf3] font-mono text-xs uppercase tracking-widest mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Get In Touch</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight mb-3">
          Contact Us
        </h1>
        <p className="text-sm sm:text-base text-[#bac9cc] max-w-xl mx-auto">
          Have questions about events, registrations, or schedules for {siteConfig.name} {siteConfig.edition}? Reach out to the organizing committee.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <a
          href={`tel:${queryPhone.replace(/\s+/g, '')}`}
          className="p-5 rounded-2xl bg-[#151c26] border border-[#ffd799]/30 hover:border-[#ffd799]/60 transition-colors flex flex-col justify-between gap-4 group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#0d141d] border border-[#ffd799]/30 flex items-center justify-center text-[#ffd799]">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#ffd799] mb-1">
              For Any Queries
            </div>
            <div className="text-sm font-semibold text-white group-hover:text-[#ffd799] transition-colors">
              {queryName}
            </div>
            <div className="text-xs font-mono text-[#00daf3] mt-1">
              {queryPhone}
            </div>
          </div>
        </a>

        <a
          href={`mailto:${email}`}
          className="p-5 rounded-2xl bg-[#151c26] border border-[#00e5ff]/25 hover:border-[#00e5ff]/50 transition-colors flex flex-col justify-between gap-4 group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#0d141d] border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#ffd799] mb-1">
              Official Email
            </div>
            <div className="text-sm font-semibold text-white break-all group-hover:text-[#00daf3] transition-colors">
              {email}
            </div>
          </div>
        </a>

        <div className="p-5 rounded-2xl bg-[#151c26] border border-[#3b494c]/40 flex flex-col justify-between gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#0d141d] border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#ffd799] mb-1">
              Venue
            </div>
            <div className="text-sm font-semibold text-white">
              {siteConfig.collegeName || 'Government College of Engineering, Amravati'}
            </div>
          </div>
        </div>

        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-5 rounded-2xl bg-[#151c26] border border-[#00e5ff]/25 hover:border-[#00e5ff]/50 transition-colors flex flex-col justify-between gap-4 group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#0d141d] border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
            <Instagram className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#ffd799] mb-1 flex items-center gap-1">
              <span>Instagram</span>
              <ArrowUpRight className="w-3 h-3" />
            </div>
            <div className="text-sm font-semibold text-white group-hover:text-[#00daf3] transition-colors">
              @srijan_gcoea
            </div>
          </div>
        </a>
      </div>
    </section>
  );
}
