
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from 'lucide-react';
import srijanLogo from '../assets/srijan-golden-logo-transparent.png';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrolled = window.scrollY > 20;

          setIsScrolled((prev) =>
            prev !== scrolled ? scrolled : prev
          );

          ticking = false;
        });

        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Events', path: '/events' },
    { name: 'Schedule', path: '/schedule' },
    { name: 'About', path: '/about' },
    { name: 'Our Team', path: '/ourteam' },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 
        transition-all duration-300 ${isScrolled
          ? 'bg-[#030a14]/95 backdrop-blur-xl border-b border-[#22e5ff]/20 shadow-[0_4px_30px_rgba(0,0,0,0.8)] py-2.5 sm:py-3'
          : 'bg-[#030a14]/80 backdrop-blur-md border-b border-[#22e5ff]/15 py-3 sm:py-4'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-center justify-between">

          {/* LEFT: Golden Srijan Logo */}
          <Link
            to="/"
            aria-label="Srijan Home"
            className="flex items-center flex-shrink-0 group
              select-none rounded-lg focus:outline-none
              focus-visible:ring-2 focus-visible:ring-[#ffb400]"
          >
            <img
              src={srijanLogo}
              alt="Srijan - Together, We Create"
              className={`w-auto object-contain
                transition-all duration-300
                drop-shadow-[0_0_12px_rgba(245,158,11,0.28)]
                group-hover:drop-shadow-[0_0_18px_rgba(245,158,11,0.5)]
                group-hover:scale-[1.02] ${isScrolled
                  ? 'h-9 sm:h-11 lg:h-12'
                  : 'h-10 sm:h-12 lg:h-14'
                }`}
            />
          </Link>

          {/* CENTER: Desktop Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-5 lg:gap-7"
            aria-label="Main Navigation"
          >
            {navLinks.map((link) => {
              const active = isActive(link.path);

              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`py-1 text-sm font-medium
                    tracking-wide transition-colors border-b-2 ${active
                      ? 'text-[#22e5ff] border-[#22e5ff] shadow-[0_2px_10px_rgba(34,229,255,0.25)]'
                      : 'text-[#93a4b8] border-transparent hover:text-white hover:border-[#22e5ff]/40'
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* RIGHT: Admin Portal Button */}
          <div className="flex items-center">
            <Link
              to="/admin"
              aria-label="Admin Portal"
              title="Admin Portal"
              className="w-10 h-10 rounded-full
                bg-[#0a1c2b] border border-[#22e5ff]/40
                text-[#22e5ff] hover:text-white
                hover:border-[#22e5ff] hover:bg-[#0e273d]
                hover:shadow-[0_0_15px_rgba(34,229,255,0.35)]
                flex items-center justify-center
                transition-all focus:outline-none
                focus-visible:ring-2 focus-visible:ring-[#22e5ff]"
            >
              <User className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </div>
    </header>
  );
}
