'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, Award, Users, Handshake, Target, Lightbulb, Eye } from 'lucide-react';
import Nav from '../components/Nav';

// === Slider Data ===
const sliderContent = [
  {
    id: 1,
    title: "Who We Are",
    subtitle: "Building Bridges, Breaking Barriers",
    description: "Bridge Breach Consult (BBC) is a Ghana-based consultancy firm dedicated to strengthening global education through sustainable partnerships. We specialize in Educational Consultancy, HR Consultancy, and Tutorial Services with a proven track record of supporting schools in The Bahamas, and the Caribbean as a whole.",
    image: "/images/global.jpg",
    cards: [
      { icon: <Award className="w-9 h-9" />, title: "Proven Expertise", description: "Cross-border educational solutions" },
      { icon: <Users className="w-9 h-9" />, title: "Skilled Professionals", description: "Vetted and qualified talent pool" },
      { icon: <Handshake className="w-9 h-9" />, title: "Strong Partnerships", description: "Ghana-Bahamas educational bridge" },
    ],
  },
  {
    id: 2,
    title: "Our Mission",
    subtitle: "Empowering Global Education",
    description: "To empower educational institutions worldwide by providing skilled professionals, innovative consultancy, and quality learning support. We bridge the gap between talent and opportunity, ensuring that excellence in education knows no borders.",
    image: "/images/students.jpg",
    cards: [
      { icon: <Target className="w-9 h-9" />, title: "Skilled Professionals", description: "Connecting top educators globally" },
      { icon: <Lightbulb className="w-9 h-9" />, title: "Innovative Solutions", description: "Modern consultancy approaches" },
      { icon: <Award className="w-9 h-9" />, title: "Quality Support", description: "Excellence in learning assistance" },
    ],
  },
  {
    id: 3,
    title: "Our Vision",
    subtitle: "Africa's Leading Educational Bridge",
    description: "To become Africa's leading bridge for exporting educational resources, talents, and solutions to the global stage. We envision a world where African expertise enriches education systems worldwide, creating sustainable partnerships that benefit all.",
    image: "/images/people.jpg",
    cards: [
      { icon: <Eye className="w-9 h-9" />, title: "Global Reach", description: "Expanding across continents" },
      { icon: <Users className="w-9 h-9" />, title: "Talent Export", description: "Showcasing African excellence" },
      { icon: <Handshake className="w-9 h-9" />, title: "Sustainable Growth", description: "Long-term partnerships" },
    ],
  },
  {
    id: 4,
    title: "Our Core Values",
    subtitle: "The Foundation of Our Success",
    description: "Our values guide every decision we make and every partnership we build. They represent our commitment to excellence, integrity, collaboration, and innovation in all our endeavors.",
    image: "/images/global.jpg",
    cards: [
      { icon: <Award className="w-9 h-9" />, title: "Excellence", description: "Delivering quality without compromise" },
      { icon: <Handshake className="w-9 h-9" />, title: "Integrity", description: "Building trust through transparency" },
      { icon: <Users className="w-9 h-9" />, title: "Collaboration", description: "Partnering for mutual growth" },
      { icon: <Lightbulb className="w-9 h-9" />, title: "Innovation", description: "Creative solutions for modern needs" },
    ],
  },
] as const;

export default function About() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const timeoutRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const resetTimeout = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % sliderContent.length);
    setIsAutoPlaying(false);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + sliderContent.length) % sliderContent.length);
    setIsAutoPlaying(false);
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;

    resetTimeout();
    timeoutRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % sliderContent.length);
    }, 7000);

    return () => resetTimeout();
  }, [isAutoPlaying]);

  const current = sliderContent[currentSlide];

  return (
    <div ref={containerRef} className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      <Nav />

      {/* === Animated Gradient Orbs === */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-blue-400/30 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slower" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-3xl animate-spin-slow" />
      </div>

      {/* === Parallax Background Layers === */}
      <div className="absolute inset-0 z-0">
        {sliderContent.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-1500 ease-out ${
              i === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              transform: `translateZ(-1px) scale(1.05) translateY(${i === currentSlide ? 0 : 20}px)`,
            }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url(${slide.image})`,
                filter: 'brightness(0.65) contrast(1.15) saturate(1.1)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 via-transparent to-slate-950/80" />
            <div className="absolute inset-0 bg-linear-to-r from-blue-400/5 via-transparent to-blue-500/5" />
          </div>
        ))}
      </div>

      {/* === Noise Overlay === */}
      <div className="absolute inset-0 z-10 opacity-5 pointer-events-none">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%226%22 height=%226%22 viewBox=%220 0 6 6%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.05%22%3E%3Cpath d=%22M0 0h6v6H0z%22/%3E%3C/g%3E%3C/svg%3E')] bg-repeat" />
      </div>

      {/* === Grid Overlay === */}
      <div className="absolute inset-0 z-10 opacity-[0.02] pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-size-[50px_50px]" />
      </div>

      {/* === Main Content === */}
      <div className="relative z-20 min-h-screen flex flex-col pt-24 pb-32">
        <div className="flex-1 flex items-center justify-center px-6 md:px-12 lg:px-20">
          <div className="max-w-7xl w-full mx-auto grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div className="text-center lg:text-left space-y-8 fade-in-up">
              <div className="relative inline-block">
                <div className="absolute -inset-4 bg-linear-to-r from-blue-400/20 to-blue-500/20 blur-2xl opacity-50" />
                <h1 className="relative text-5xl md:text-7xl lg:text-8xl font-black text-white leading-tight tracking-tighter">
                  <span className="inline-block bg-linear-to-r from-blue-400 via-blue-400 to-white bg-clip-text text-transparent animate-gradient-x drop-shadow-[0_0_30px_rgba(96,165,250,0.5)]">
                    {current.title}
                  </span>
                </h1>
              </div>
              <p className="text-2xl md:text-3xl lg:text-4xl font-light text-blue-400 tracking-wide drop-shadow-[0_0_20px_rgba(96,165,250,0.3)]">
                {current.subtitle}
              </p>
              <div className="relative">
                <div className="absolute -left-4 top-0 w-1 h-full bg-linear-to-b from-blue-400 via-blue-400 to-transparent rounded-full" />
                <p className="text-lg md:text-xl text-gray-300 max-w-2xl leading-relaxed font-light pl-6">
                  {current.description}
                </p>
              </div>
            </div>

            {/* Right: Cards */}
            <div className="grid gap-6 max-w-lg mx-auto lg:mx-0">
              {current.cards.map((card, i) => (
                <div
                  key={i}
                  className="group relative p-1 rounded-3xl overflow-hidden transform-gpu fade-in-up"
                  style={{ animationDelay: `${i * 0.15}s` }}
                >
                  {/* Animated Gradient Border */}
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-400/50 via-blue-400/30 to-blue-500/40 opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-gradient-rotate" />

                  {/* Glow Effect */}
                  <div className="absolute inset-0 rounded-3xl bg-blue-400/20 blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-700" />

                  {/* Glass Card */}
                  <div className="relative bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl transition-all duration-500 group-hover:shadow-blue-400/30 group-hover:shadow-2xl group-hover:-translate-y-2 group-hover:border-blue-400/40 overflow-hidden">
                    {/* Card Background Shimmer */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                      <div className="absolute inset-0 bg-linear-to-br from-blue-400/5 via-transparent to-blue-500/5 shimmer" />
                    </div>

                    <div className="relative flex items-start gap-5">
                      <div className="relative p-3 rounded-2xl bg-linear-to-br from-blue-400/20 to-blue-400/10 backdrop-blur-xl border border-blue-400/20 text-blue-400 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg group-hover:shadow-blue-400/50">
                        <div className="absolute inset-0 rounded-2xl bg-blue-400/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="relative">{card.icon}</div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors duration-300">
                          {card.title}
                        </h3>
                        <p className="text-gray-300 text-base leading-relaxed group-hover:text-gray-200 transition-colors duration-300">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* === Controls === */}
        <div className="relative z-30 flex flex-col items-center gap-6 pb-8">
          <div className="flex items-center gap-4 backdrop-blur-md bg-white/5 px-6 py-4 rounded-full border border-white/10 shadow-2xl">
            <button
              onClick={prevSlide}
              className="group relative p-4 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-blue-400/20 hover:border-blue-400/50 transition-all duration-300 hover:scale-110 shadow-xl overflow-hidden"
              aria-label="Previous slide"
            >
              <div className="absolute inset-0 bg-blue-400/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <ChevronLeft className="relative w-6 h-6 text-white group-hover:text-blue-400 transition-colors" />
            </button>

            <div className="flex gap-3 px-4">
              {sliderContent.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goToSlide(i)}
                  className={`relative transition-all duration-500 rounded-full ${
                    i === currentSlide
                      ? 'w-16 h-3 bg-linear-to-r from-blue-400 to-blue-400 shadow-lg shadow-blue-400/50'
                      : 'w-3 h-3 bg-white/30 hover:bg-white/60 hover:scale-125'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                >
                  {i === currentSlide && (
                    <div className="absolute inset-0 bg-blue-400/30 blur-sm rounded-full" />
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={nextSlide}
              className="group relative p-4 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-blue-400/20 hover:border-blue-400/50 transition-all duration-300 hover:scale-110 shadow-xl overflow-hidden"
              aria-label="Next slide"
            >
              <div className="absolute inset-0 bg-blue-400/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <ChevronRight className="relative w-6 h-6 text-white group-hover:text-blue-400 transition-colors" />
            </button>
          </div>

          <button
            onClick={() => setIsAutoPlaying((p) => !p)}
            className="group relative text-white/50 hover:text-blue-400 text-sm font-medium transition-all duration-300 flex items-center gap-2 px-6 py-2 rounded-full backdrop-blur-md bg-white/5 border border-white/10 hover:border-blue-400/30 hover:shadow-lg hover:shadow-blue-400/20"
          >
            <div className="absolute inset-0 bg-blue-400/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
            <span className="relative">
              {isAutoPlaying ? (
                <>Pause Auto-play</>
              ) : (
                <>Resume Auto-play</>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* === Scoped Animations & Gradients === */}
      <style >{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 8s ease infinite;
        }

        @keyframes gradient-rotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-gradient-rotate {
          animation: gradient-rotate 8s linear infinite;
        }

        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.05); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 8s ease-in-out infinite;
        }

        @keyframes pulse-slower {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.08); }
        }
        .animate-pulse-slower {
          animation: pulse-slower 12s ease-in-out infinite;
        }

        @keyframes spin-slow {
          0% { transform: translate(-50%, -50%) rotate(0deg); }
          100% { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 30s linear infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .card-float {
          animation: float 6s ease-in-out infinite;
        }

        /* Smooth entrance */
        .fade-in-up {
          animation: fadeInUp 1.2s ease-out forwards;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Reduce motion */
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}