import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  Calendar,
  ChevronRight,
  ChevronDown,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    consultationType: 'general'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitted(false);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        consultationType: 'general'
      });
    }, 1000);
  };

  const contactInfo = [
    {
      icon: Phone,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      title: 'Phone Support',
      details: '+91 9898989898',
      description: 'Available 24/7 for urgent consultations',
      href: 'tel:+919898989898'
    },
    {
      icon: Mail,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
      title: 'Email Support',
      details: 'support@astroconsult.com',
      description: 'We respond within 2–4 hours',
      href: 'mailto:support@astroconsult.com'
    },
    {
      icon: MapPin,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      title: 'Main Office',
      details: 'Ballia, Uttar Pradesh, India',
      description: 'Sacred spiritual center'
    },
    {
      icon: Clock,
      color: 'bg-rose-50 text-rose-700 border-rose-200',
      title: 'Consultation Hours',
      details: '24/7 Available',
      description: 'Connect with astrologers anytime'
    }
  ];

  const consultationTypes = [
    { value: 'general', label: 'General Inquiry' },
    { value: 'vedic', label: 'Vedic Astrology' },
    { value: 'relationship', label: 'Relationship Guidance' },
    { value: 'career', label: 'Career & Finance' },
    { value: 'health', label: 'Health & Wellness' },
    { value: 'spiritual', label: 'Spiritual Growth' },
    { value: 'technical', label: 'Technical Support' }
  ];

  const faqs = [
    {
      question: 'How do I book my first consultation?',
      answer: 'Simply register on our platform, browse our expert astrologers, and book a session that fits your schedule.'
    },
    {
      question: 'What types of astrology services do you offer?',
      answer: 'We offer Vedic astrology, birth chart readings, relationship compatibility, career guidance, Prasna Shastra, and spiritual counseling.'
    },
    {
      question: 'Are the consultations conducted in multiple languages?',
      answer: 'Yes, our astrologers speak Hindi, English, Sanskrit, and several regional Indian languages.'
    },
    {
      question: 'How secure are my personal details?',
      answer: 'We use modern encryption and follow strict privacy policies to protect all your personal information.'
    },
    {
      question: 'Can I reschedule my appointment?',
      answer: 'Yes, you can reschedule up to 2 hours before your appointment through your dashboard.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
      <Navigation />

      {/* Royal Hero Header */}
      <section className="mt-[68px] sm:mt-[76px] bg-gradient-to-b from-[#160d26] via-[#1f1035] to-[#12071f] text-white py-10 sm:py-12 px-4 sm:px-6 relative overflow-hidden border-b border-purple-900/40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-purple-900/20 to-transparent pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10 space-y-5">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-purple-200/80">
            <Link to="/" className="hover:text-purple-300 transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
            <span className="text-amber-300 font-semibold">Contact Us (संपर्क करें)</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 text-xs font-bold tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>संपर्क करें &bull; 24/7 Support &bull; Trusted Advisors</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-white leading-tight">
                Contact Our <span className="text-amber-300">Sacred Team</span>
              </h1>

              <p className="text-purple-100/85 text-sm sm:text-base leading-relaxed">
                Have questions about your spiritual journey or need guidance on our astrology services? Our dedicated support desk is here to help you connect with the right advisor.
              </p>
            </div>

            {/* Center Vedic Astrology Medallion */}
            <div className="lg:col-span-3 flex flex-col items-center justify-center">
              <div className="relative group">
                <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-amber-400 via-purple-500 to-amber-300 opacity-75 blur-md animate-pulse group-hover:opacity-100 transition duration-500" />
                <img
                  src="/images/vedic-astrology-medallion.jpg"
                  alt="Vedic Astrology — Sacred Om & Celestial Kundali"
                  className="relative w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-full object-cover border-2 border-amber-300/90 shadow-2xl animate-[spin_28s_linear_infinite] group-hover:[animation-play-state:paused] group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <span className="mt-2 text-[11px] font-serif font-bold tracking-wider uppercase text-amber-200/90">
                Jyotish Shastra
              </span>
            </div>

            {/* Quick Contact Summary Card */}
            <div className="lg:col-span-4">
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-white/15 shadow-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-amber-300 font-bold">Direct Hotline</div>
                    <a href="tel:+919898989898" className="text-lg font-black text-white hover:text-amber-200 transition">
                      +91 9898989898
                    </a>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold">
                    24/7 Live
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-purple-200 font-bold">Support Desk</div>
                    <a href="mailto:support@astroconsult.com" className="text-sm sm:text-base font-bold text-white hover:text-amber-200 transition">
                      support@astroconsult.com
                    </a>
                  </div>
                  <span className="text-xs text-purple-200/80">2–4 hr reply</span>
                </div>
                <div className="flex items-center justify-between text-xs text-purple-100/85">
                  <span>📍 Ballia, Uttar Pradesh, India</span>
                  <span>Chat &bull; Call &bull; Video</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full flex-1 space-y-14">
        {/* 4-Column Contact Info Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {contactInfo.map((info, index) => {
            const Icon = info.icon;
            return (
              <div
                key={index}
                className="bg-lime-300 rounded-3xl p-6 border border-stone-600 shadow-xs hover:shadow-md hover:-translate-y-1 transition flex flex-col items-start space-y-3"
              >
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${info.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-serif font-bold text-stone-900">{info.title}</h3>
                  {info.href ? (
                    <a href={info.href} className="text-sm font-bold text-purple-800 hover:text-purple-600 block mt-0.5">
                      {info.details}
                    </a>
                  ) : (
                    <p className="text-[16px] text-stone-900 mt-0.5">{info.details}</p>
                  )}
                  <p className="text-[16px] text-stone-900 mt-1">{info.description}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Contact Form & FAQ Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left (7 Cols): Contact Form */}
          <div className="lg:col-span-7 bg-indigo-200 rounded-3xl p-6 sm:p-8 border border-stone-600 shadow-sm space-y-6">
            <div className="border-b border-stone-100 pb-4">
              <h2 className="text-2xl sm:text-3xl font-serif font-black text-stone-900">
                Send Us a <span className="text-purple-800">Message</span>
              </h2>
              <p className="text-xs sm:text-[16px] text-stone-900 mt-1">
                Fill out the form below and our spiritual support team will respond promptly.
              </p>
            </div>

            {submitted && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-2xl text-sm font-medium flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Thank you for your message! Our team will get back to you within 2–4 hours.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[16px] font-bold uppercase tracking-wider text-stone-900 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-600 rounded-xl text-[18px] text-stone-900 placeholder-stone-400 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-[16px] font-bold uppercase tracking-wider text-stone-900 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter your email"
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-600 rounded-xl text-[18px] text-stone-900 placeholder-stone-400 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[16px] font-bold uppercase tracking-wider text-stone-900 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone"
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-600 rounded-xl text-[18px] text-stone-900 placeholder-stone-400 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-[16px] font-bold uppercase tracking-wider text-stone-900 mb-1.5">
                    Consultation Type
                  </label>
                  <select
                    name="consultationType"
                    value={formData.consultationType}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-600 rounded-xl text-[18px] text-stone-900 font-medium outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition cursor-pointer"
                  >
                    {consultationTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[16px] font-bold uppercase tracking-wider text-stone-900 mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="What can we help you with?"
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-600 rounded-xl text-[18px] text-stone-900 placeholder-stone-400 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-[16px] font-bold uppercase tracking-wider text-stone-900 mb-1.5">
                  Message *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Tell us more about your inquiry..."
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-600 rounded-xl text-[18px] text-stone-900 placeholder-stone-400 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-[18px] rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right (5 Cols): Interactive FAQ Accordion */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <h2 className="text-2xl font-serif font-black text-stone-900">
                Frequently Asked <span className="text-purple-800">Questions</span>
              </h2>
              <p className="text-xs sm:text-[16px] text-stone-900 mt-1">
                Quick answers to common questions about our consultations.
              </p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={index}
                    className="bg-white rounded-2xl border border-stone-600 overflow-hidden shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-stone-50 transition"
                    >
                      <span className="text-[16px] font-bold text-stone-900 flex items-center gap-2">
                        <MessageCircle className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>{faq.question}</span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Spiritual CTA */}
        <section className="bg-gradient-to-br from-[#160d26] via-[#241240] to-[#12071f] text-white rounded-3xl p-8 sm:p-12 text-center shadow-xl border border-purple-500/30 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-serif font-black text-white">
            Ready to Begin Your Spiritual Journey?
          </h2>
          <p className="text-purple-100/85 text-sm sm:text-base max-w-xl mx-auto">
            Don&apos;t wait for the perfect moment. Connect with our verified Vedic astrologers today.
          </p>
          <div className="pt-2">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-sm shadow-lg hover:scale-105 active:scale-95 transition"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Your First Consultation</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ContactUs;
