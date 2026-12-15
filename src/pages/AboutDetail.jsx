import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoChevronForward } from 'react-icons/io5';
import { MapPin, WifiOff, Zap } from 'lucide-react';
import { motion, useScroll, useTransform, useSpring, useInView } from 'framer-motion';
import EditorialPageHeader from '../components/EditorialPageHeader';

// --- APPLE-STYLE ANIMATION COMPONENTS ---

const FadeUp = ({ children, delay = 0, duration = 0.9, className = '' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-5% 0px -5% 0px' });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 32 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration, ease: [0.25, 0.1, 0.25, 1], delay }}
    >
      {children}
    </motion.div>
  );
};

const ParallaxImage = ({ src, alt = '', className, speed = 0.3 }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${10 * speed}%`, `${10 * speed}%`]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.img
        style={{ y }}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover scale-105"
      />
    </div>
  );
};

// Bento Card
const BentoCard = ({ children, className = '', span = 'col-span-1', delay = 0 }) => (
  <FadeUp delay={delay} className={span}>
    <div
      className={`h-full rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/15 shadow-card hover:shadow-floating overflow-hidden transition-shadow duration-300 ${className}`}
    >
      {children}
    </div>
  </FadeUp>
);

export default function AboutDetail() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const heroOpacity = useTransform(smoothProgress, [0, 0.2], [1, 0.25]);
  const heroY = useTransform(smoothProgress, [0, 0.2], [0, -24]);

  return (
    <div className="min-h-screen bg-surface-light dark:bg-surface-dark text-slate-900 dark:text-white font-sans antialiased overflow-x-hidden pb-32 pt-4 px-4 relative selection:bg-brand selection:text-gold-light">
      {/* Background Noise */}
      <div className="fixed inset-0 opacity-[0.03] bg-[url('/noise.svg')] mix-blend-overlay pointer-events-none z-0" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* --- UNIFIED EDITORIAL HEADER --- */}
        <EditorialPageHeader
          title="About"
          eyebrow="Kőszeg"
          subtitle="Discover Kőszeg through a lens built for the modern explorer."
          image="/images/jurisics_var.webp"
          backTo="/info"
        />

        <main className="space-y-20">
          {/* --- HERO STATEMENT --- */}
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/15 shadow-card px-6 py-14 sm:py-20 text-center relative overflow-hidden">
            <motion.div style={{ opacity: heroOpacity, y: heroY }} className="max-w-3xl mx-auto relative z-10">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#735e31] dark:text-gold-light mb-5">
                visitKőszeg – Élmények. Élőben.
              </p>

              <h2 className="text-4xl sm:text-6xl md:text-7xl leading-[0.95] font-bold tracking-tight text-slate-900 dark:text-white mb-6">
                The city,{' '}
                <span className="text-brand dark:text-gold-light">reimagined.</span>
              </h2>

              <p className="text-lg md:text-xl text-slate-600 dark:text-zinc-300 max-w-xl mx-auto font-medium leading-relaxed">
                Discover Kőszeg through a lens built for the modern explorer.
              </p>
            </motion.div>
          </section>

          {/* --- BENTO GRID: EXPERIENCE --- */}
          <section>
            <FadeUp>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#735e31] dark:text-gold-light mb-3">
                Experience
              </p>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 dark:text-white mb-10 leading-[1.08]">
                More than<br />a guide.
              </h2>
            </FadeUp>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:auto-rows-[280px]">
              {/* Large Feature Card */}
              <BentoCard
                span="md:col-span-2 md:row-span-2"
                delay={0.1}
                className="relative group bg-brand-deep dark:bg-surface-card-dark min-h-[340px]"
              >
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=2064&auto=format&fit=crop')] bg-cover bg-center opacity-50 group-hover:opacity-60 transition-opacity duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-brand-deep/50 to-transparent" />
                <div className="relative h-full flex flex-col justify-end p-8 sm:p-10">
                  <h3 className="text-3xl md:text-4xl font-semibold text-white mb-3">Live. Breathe. Explore.</h3>
                  <p className="text-white/90 text-base sm:text-lg max-w-md leading-relaxed">
                    Real-time insights, interactive maps, and personalized recommendations that feel like second nature.
                  </p>
                </div>
              </BentoCard>

              {/* Parking Card */}
              <BentoCard delay={0.2} className="p-7 flex flex-col justify-between group">
                <div className="w-12 h-12 rounded-xl bg-brand text-gold-light border border-gold/30 flex items-center justify-center" aria-hidden="true">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="mt-6">
                  <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">Smart Parking</h3>
                  <p className="text-slate-600 dark:text-zinc-300 text-sm leading-relaxed">
                    See available spots before you arrive. No circling. No stress.
                  </p>
                </div>
              </BentoCard>

              {/* Offline Card */}
              <BentoCard delay={0.3} className="p-7 flex flex-col justify-between group">
                <div className="w-12 h-12 rounded-xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border border-emerald-600/25 flex items-center justify-center" aria-hidden="true">
                  <WifiOff className="w-6 h-6" />
                </div>
                <div className="mt-6">
                  <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">Offline First</h3>
                  <p className="text-slate-600 dark:text-zinc-300 text-sm leading-relaxed">
                    Maps and info work without signal. The mountains won't stop you.
                  </p>
                </div>
              </BentoCard>
            </div>
          </section>

          {/* --- FULL-WIDTH STORY SECTION --- */}
          <section className="relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
              <div className="order-2 lg:order-1">
                <FadeUp>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#735e31] dark:text-gold-light mb-4">
                    Origin
                  </p>
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6 leading-[1.08]">
                    Built with<br />purpose.
                  </h2>
                </FadeUp>
                <FadeUp delay={0.15}>
                  <p className="text-lg text-slate-700 dark:text-zinc-300 leading-relaxed mb-5">
                    This is not another app. It is a love letter to a city that deserves a digital experience as rich as its history.
                  </p>
                  <p className="text-lg text-slate-700 dark:text-zinc-300 leading-relaxed">
                    Every pixel, every animation, every line of code exists to make Kőszeg feel closer. Intuitive. Invisible.
                  </p>
                </FadeUp>
              </div>

              <div className="order-1 lg:order-2 h-[52vh] min-h-[340px] rounded-2xl overflow-hidden relative border border-slate-200/80 dark:border-white/15 shadow-card">
                <ParallaxImage
                  src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2301&auto=format&fit=crop"
                  alt="Design workspace"
                  className="w-full h-full opacity-90"
                  speed={0.4}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-brand-deep/30 to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 p-5 rounded-xl bg-brand-deep/85 backdrop-blur-2xl border border-gold/30">
                  <p className="text-white text-sm italic leading-relaxed">
                    "I wanted to create something that feels less like software and more like a window into the city."
                  </p>
                  <p className="text-gold-light text-xs mt-3 font-semibold">— Avar Szilveszter, Creator</p>
                </div>
              </div>
            </div>
          </section>

          {/* --- BENTO GRID: DESIGN --- */}
          <section>
            <FadeUp>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#735e31] dark:text-gold-light mb-3">
                Design
              </p>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 dark:text-white mb-10 leading-[1.08]">
                Crafted to<br />perfection.
              </h2>
            </FadeUp>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Performance Card */}
              <BentoCard delay={0.1} className="p-7 sm:p-8 flex flex-col justify-between group min-h-[260px]">
                <div className="w-12 h-12 rounded-xl bg-brand text-gold-light border border-gold/30 flex items-center justify-center group-hover:scale-105 transition-transform duration-300" aria-hidden="true">
                  <Zap className="w-6 h-6" />
                </div>
                <div className="mt-6">
                  <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">Silky Smooth</h3>
                  <p className="text-slate-600 dark:text-zinc-300 text-sm leading-relaxed">
                    Spring physics power every interaction. No stutter. No lag. Just fluid motion.
                  </p>
                </div>
              </BentoCard>

              {/* Visual Card - Large */}
              <BentoCard span="md:col-span-2" delay={0.2} className="relative group overflow-hidden min-h-[260px]">
                <div className="absolute inset-0 bg-gradient-to-br from-brand/10 via-gold/10 to-transparent dark:from-brand/30 dark:via-gold/10 dark:to-transparent" />
                <div className="relative h-full flex flex-col justify-end p-7 sm:p-8">
                  <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">Liquid Glass</h3>
                  <p className="text-slate-600 dark:text-zinc-300 max-w-sm text-sm leading-relaxed">
                    An interface that frames content without hiding it. Transparency, depth, and light.
                  </p>
                </div>
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-gold/15 rounded-full blur-3xl pointer-events-none" />
              </BentoCard>

              {/* Realtime Card */}
              <BentoCard span="md:col-span-3" delay={0.3} className="relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-gold/10 via-transparent to-brand/10" />
                <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between p-7 sm:p-8 gap-6">
                  <div className="max-w-lg">
                    <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">Always in Sync</h3>
                    <p className="text-slate-600 dark:text-zinc-300 text-sm leading-relaxed">
                      Events, parking, weather — everything updates in real time. You just explore.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-emerald-600/15 border border-emerald-600/30 shrink-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                    <span className="text-xs text-emerald-800 dark:text-emerald-300 font-mono uppercase tracking-wider font-bold">
                      Live
                    </span>
                  </div>
                </div>
              </BentoCard>
            </div>
          </section>

          {/* --- PARTNERS SECTION --- */}
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/15 shadow-card p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <FadeUp>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#735e31] dark:text-gold-light mb-4">
                    Partners
                  </p>
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6 leading-[1.08]">
                    Grow with<br />us.
                  </h2>
                  <p className="text-lg text-slate-600 dark:text-zinc-300 leading-relaxed mb-8 max-w-lg">
                    List your events in Kőszeg's digital hub. We handle ticketing. You focus on the experience.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/partners')}
                    className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-gold-light border border-gold/30 font-semibold text-sm hover:opacity-90 transition-all duration-300 shadow-card"
                  >
                    Learn more about partnering
                    <IoChevronForward className="text-sm group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </button>
                </FadeUp>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <FadeUp delay={0.1}>
                  <div className="aspect-square rounded-2xl bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/15 shadow-card p-6 flex flex-col justify-end">
                    <span className="text-3xl md:text-4xl font-bold text-brand dark:text-gold-light mb-2">0 Ft</span>
                    <span className="text-xs text-slate-600 dark:text-zinc-300 uppercase tracking-wider font-semibold">Setup fee</span>
                  </div>
                </FadeUp>
                <FadeUp delay={0.2}>
                  <div className="aspect-square rounded-2xl bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/15 shadow-card p-6 flex flex-col justify-end">
                    <span className="text-3xl md:text-4xl font-bold text-brand dark:text-gold-light mb-2">Any</span>
                    <span className="text-xs text-slate-600 dark:text-zinc-300 uppercase tracking-wider font-semibold">Device</span>
                  </div>
                </FadeUp>
                <FadeUp delay={0.3}>
                  <div className="aspect-square rounded-2xl bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/15 shadow-card p-6 flex flex-col justify-end">
                    <span className="text-3xl md:text-4xl font-bold text-brand dark:text-gold-light mb-2">100%</span>
                    <span className="text-xs text-slate-600 dark:text-zinc-300 uppercase tracking-wider font-semibold">Digital</span>
                  </div>
                </FadeUp>
                <FadeUp delay={0.4}>
                  <div className="aspect-square rounded-2xl bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/15 shadow-card p-6 flex flex-col justify-end">
                    <span className="text-3xl md:text-4xl font-bold text-brand dark:text-gold-light mb-2">Wallet</span>
                    <span className="text-xs text-slate-600 dark:text-zinc-300 uppercase tracking-wider font-semibold">Ready</span>
                  </div>
                </FadeUp>
              </div>
            </div>
          </section>

          {/* --- CTA / FOOTER --- */}
          <section className="flex flex-col items-center justify-center text-center py-8">
            <FadeUp>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#735e31] dark:text-gold-light mb-5">
                What's next
              </p>
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white mb-6 leading-[1.02]">
                This is just<br />the beginning.
              </h2>
              <p className="text-lg text-slate-600 dark:text-zinc-300 max-w-lg mx-auto mb-10 leading-relaxed">
                We are constantly evolving. Have feedback or ideas? We would love to hear from you.
              </p>
            </FadeUp>

            <FadeUp delay={0.2}>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <a
                  href="mailto:admin@visitkoszeg.hu"
                  className="px-8 py-3.5 rounded-full bg-brand text-gold-light border border-gold/30 font-semibold hover:opacity-90 transition-opacity shadow-card"
                >
                  Contact us
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-8 py-3.5 rounded-full bg-surface-card dark:bg-surface-card-dark text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 font-semibold hover:shadow-floating transition-all"
                >
                  Back to app
                </button>
              </div>
            </FadeUp>

            <FadeUp delay={0.4} className="w-full">
              <div className="mt-16 pt-8 w-full border-t border-slate-200/80 dark:border-white/15">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-slate-600 dark:text-zinc-400 text-xs">
                  <div className="flex items-center gap-6">
                    <span>SA Software</span>
                    <span className="hidden md:inline" aria-hidden="true">·</span>
                    <span>Designed by Hidalmási Erik</span>
                  </div>
                  <span>© 2026 VisitKőszeg. All rights reserved.</span>
                </div>
              </div>
            </FadeUp>
          </section>
        </main>
      </div>
    </div>
  );
}
