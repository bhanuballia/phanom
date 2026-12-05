import React from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import {
  Heart,
  Users,
  Shield,
  Clock,
  Award,
  Sparkles,
  ChevronRight,
  PhoneCall,
  ArrowUpRight,
  Compass
} from 'lucide-react';

const AboutUs = () => {
  const values = [
    {
      icon: Heart,
      color: 'bg-rose-50 text-rose-700 border-rose-200',
      title: 'Sacred Wisdom',
      description: 'We honor the ancient traditions of Vedic astrology while embracing modern accessibility.'
    },
    {
      icon: Users,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
      title: 'Expert Guidance',
      description: 'Our certified astrologers bring decades of experience in traditional Hindu astrology.'
    },
    {
      icon: Shield,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      title: 'Confidential & Secure',
      description: 'Your personal information and consultations are completely private and protected.'
    },
    {
      icon: Clock,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      title: 'Available 24/7',
      description: 'Connect with astrologers anytime, anywhere for guidance when you need it most.'
    }
  ];

  const stats = [
    { number: '10,000+', label: 'Happy Clients' },
    { number: '50+', label: 'Expert Astrologers' },
    { number: '15+', label: 'Years Experience' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
      <Navigation />

      {/* Royal Hero Header */}
      <section className="mt-[68px] sm:mt-[76px] bg-gradient-to-b from-[#160d26] via-[#1f1035] to-[#12071f] text-white pb-10 sm:pb-14 relative overflow-hidden border-b border-purple-900/40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-purple-900/20 to-transparent pointer-events-none" />

        {/* Full-Width Saptarishi Banner at Top */}
        <div className="relative z-10 w-full h-28 sm:h-36 md:h-44 overflow-hidden border-b border-amber-300/30 shadow-xl mb-8 group">
          <style>{`
            @keyframes saptarishiKenBurns {
              0% { transform: scale(1) translateX(0%); }
              50% { transform: scale(1.08) translateX(-1.5%); }
              100% { transform: scale(1) translateX(0%); }
            }
            @keyframes saptarishiShimmer {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(200%); }
            }
          `}</style>
          <img
            src="/images/saptarishi.jpg"
            alt="Saptarishi"
            className="w-full h-full object-cover object-center will-change-transform"
            style={{ animation: 'saptarishiKenBurns 18s ease-in-out infinite' }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent"
            style={{ animation: 'saptarishiShimmer 7s ease-in-out infinite' }}
          />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-purple-200/80">
            <Link to="/" className="hover:text-purple-300 transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
            <span className="text-amber-300 font-semibold">About Us (हमारे बारे में)</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 text-xs font-bold tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>सत्यं शिवं सुन्दरम् &bull; Truth, Goodness, Beauty</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-white leading-tight">
                About Our <span className="text-amber-300">Sacred Journey</span>
              </h1>

              <p className="text-purple-100/85 text-sm sm:text-base leading-relaxed max-w-2xl">
                Founded on the timeless principles of Vedic astrology (Jyotish Shastra), we bridge ancient spiritual wisdom with modern technology to bring you authentic, compassionate astrological guidance.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/astrologers"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Consult an Astrologer</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/kundali"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold text-sm transition"
                >
                  <Compass className="w-4 h-4 text-amber-300" />
                  <span>Explore Free Kundali</span>
                </Link>
              </div>
            </div>

            {/* Gayatri Mantra Card */}
            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 sm:p-7 border border-amber-300/30 shadow-2xl text-center space-y-3">
                <span className="text-3xl block">🕉️</span>
                <p className="text-amber-200 font-serif text-lg sm:text-xl font-bold leading-relaxed">
                  ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं<br />
                  भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्
                </p>
                <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto" />
                <p className="text-purple-100/85 text-xs sm:text-sm italic leading-relaxed">
                  &ldquo;We meditate on the glory of the Creator who has created the Universe, who is worthy of Worship, the embodiment of Knowledge and Light. May He enlighten our Intellect.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full flex-1 space-y-16">
        {/* Sacred Impact Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl p-6 text-center border border-stone-200 shadow-xs hover:shadow-md hover:border-amber-300 transition"
            >
              <div className="text-3xl sm:text-4xl font-serif font-black text-amber-600 mb-1">
                {stat.number}
              </div>
              <div className="text-xs sm:text-sm font-bold text-stone-600 uppercase tracking-wider">
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        {/* Our Divine Mission & Founder's Vision */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200 inline-block">
              Our Story
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-stone-900">
              Our <span className="text-purple-800">Divine Mission</span>
            </h2>
            <div className="space-y-4 text-stone-700 text-sm sm:text-base leading-relaxed">
              <p>
                For over a decade, we have dedicated ourselves to preserving and sharing the profound wisdom of Hindu astrology. Our platform was born from a vision to make authentic Vedic consultations accessible to seekers worldwide.
              </p>
              <p>
                We believe that every soul deserves clarity on their spiritual journey. Through the ancient science of Jyotish Shastra, we help individuals understand their cosmic purpose and navigate life&apos;s crossroads with grounded insight.
              </p>
              <p>
                Our commitment extends beyond mere predictions — we focus on empowering individuals with knowledge, helping them align with their highest potential and find lasting peace.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-gradient-to-br from-amber-50 via-white to-purple-50 rounded-3xl p-7 sm:p-8 border border-amber-200/90 shadow-sm text-center space-y-4 relative overflow-hidden">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto border border-amber-200 shadow-xs text-3xl">
                🕉️
              </div>
              <h3 className="text-xl font-serif font-black text-stone-900">
                Our Founder&apos;s Vision
              </h3>
              <blockquote className="text-stone-700 text-sm sm:text-base italic leading-relaxed">
                &ldquo;To illuminate the path of dharma through the sacred science of astrology, helping every soul discover their divine purpose and live in harmony with the cosmic order, guided by the eternal wisdom of the Gayatri Mantra.&rdquo;
              </blockquote>
              <p className="text-amber-900 font-semibold text-xs sm:text-sm pt-2 border-t border-amber-200/70">
                — आध्यात्मिक मार्गदर्शन (Spiritual Guidance)
              </p>
            </div>
          </div>
        </section>

        {/* Our Sacred Values */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-200 inline-block">
              Core Principles
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-stone-900">
              Our Sacred Values
            </h2>
            <p className="text-sm sm:text-base text-stone-600">
              The principles that guide every consultation, chart, and remedy we offer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs hover:shadow-md hover:-translate-y-1 transition flex flex-col space-y-3"
                >
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${value.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-stone-900">{value.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed flex-1">{value.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Spiritual CTA */}
        <section className="bg-gradient-to-br from-[#160d26] via-[#241240] to-[#12071f] text-white rounded-3xl p-8 sm:p-12 text-center shadow-xl border border-purple-500/30 space-y-5 relative overflow-hidden">
          <div className="space-y-1">
            <p className="text-amber-300 font-serif text-lg sm:text-xl font-bold">
              ॐ तमसो मा ज्योतिर्गमय ॐ
            </p>
            <p className="text-purple-200/80 text-xs sm:text-sm italic">
              &ldquo;Lead us from darkness to light&rdquo;
            </p>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-black text-white">
            Begin Your Spiritual Journey
          </h2>
          <p className="text-purple-100/85 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Connect with our experienced Vedic astrologers and discover the cosmic wisdom that awaits you, guided by ancient Jyotish principles.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-sm shadow-lg hover:scale-105 active:scale-95 transition"
            >
              <Award className="w-5 h-5" />
              <span>Start Your Consultation</span>
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold text-sm transition"
            >
              <span>Create Free Account</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AboutUs;
