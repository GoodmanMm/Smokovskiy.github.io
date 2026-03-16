/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Send, 
  ShieldCheck, 
  MessageSquare, 
  CreditCard, 
  ChevronRight, 
  Copy, 
  Check, 
  ExternalLink,
  Globe,
  Zap,
  ArrowRight,
  Star,
  Lock,
  Verified,
  Activity
} from 'lucide-react';
import { cn } from './lib/utils';
import { translations, Language } from './constants';

// --- Components ---

const MouseGlow = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        containerRef.current.style.setProperty('--mouse-x', `${e.clientX}px`);
        containerRef.current.style.setProperty('--mouse-y', `${e.clientY}px`);
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-30 transition-opacity duration-500"
      style={{
        background: `radial-gradient(600px circle at var(--mouse-x, -1000px) var(--mouse-y, -1000px), rgba(59, 130, 246, 0.05), transparent 80%)`
      } as React.CSSProperties}
    />
  );
};

const BackgroundElements = () => {
  // Memoize checkmarks to prevent re-randomizing on every render
  const checkmarks = useRef([...Array(12)].map(() => ({
    x: Math.random() * 100,
    size: Math.random() * 30 + 20,
    duration: Math.random() * 20 + 20,
    delay: Math.random() * -40, // Negative delay to start mid-animation
    rotate: Math.random() * 360
  }))).current;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="noise" />
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-blue/10 blur-[120px] rounded-full animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-blue/5 blur-[120px] rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }} />
      
      {/* Flying Checkmarks */}
      {checkmarks.map((check, i) => (
        <motion.div
          key={`check-${i}`}
          className="absolute text-neon-blue/20"
          initial={{ 
            left: `${check.x}%`, 
            top: "110%",
            rotate: check.rotate,
            opacity: 0
          }}
          animate={{ 
            top: "-10%",
            rotate: check.rotate + 360,
            opacity: [0, 1, 1, 0]
          }}
          transition={{ 
            duration: check.duration, 
            repeat: Infinity, 
            ease: "linear",
            delay: check.delay,
            times: [0, 0.1, 0.9, 1]
          }}
        >
          <Verified size={check.size} />
        </motion.div>
      ))}

      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-px h-px bg-white/20"
          initial={{ 
            x: Math.random() * 100 + "%", 
            y: Math.random() * 100 + "%",
            scale: Math.random() * 2
          }}
          animate={{ 
            opacity: [0, 0.5, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ 
            duration: Math.random() * 5 + 5, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: Math.random() * 5
          }}
        />
      ))}
    </div>
  );
};

const TrustMarquee = ({ lang }: { lang: Language }) => {
  const text = lang === 'ru' ? "• ГАРАНТ • БЕЗОПАСНОСТЬ • ДОВЕРИЕ • 4% КОМИССИЯ • " : "• GUARANTOR • SECURITY • TRUST • 4% COMMISSION • ";
  return (
    <div className="w-full overflow-hidden bg-white/[0.02] border-y border-white/5 py-3 select-none">
      <motion.div 
        animate={{ x: [0, -1000] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="flex whitespace-nowrap gap-8 text-[10px] font-black tracking-[0.3em] text-white/10 uppercase"
      >
        {[...Array(10)].map((_, i) => (
          <span key={i}>{text}</span>
        ))}
      </motion.div>
    </div>
  );
};

const GlassCard = ({ children, className, glow = false, delay = 0 }: { children: React.ReactNode, className?: string, glow?: boolean, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.95 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.6, delay: delay * 0.1, ease: [0.23, 1, 0.32, 1] }}
    whileHover={{ y: -8, scale: 1.02 }}
    className={cn(
      "glass glass-hover p-6 rounded-3xl relative overflow-hidden group",
      glow && "neon-glow-card border-neon-blue/30",
      className
    )}
  >
    {glow && (
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-neon-blue/10 blur-[80px] rounded-full group-hover:bg-neon-blue/20 transition-all duration-700" />
    )}
    <div className="relative z-10">
      {children}
    </div>
  </motion.div>
);

interface StepCardProps {
  number: number;
  text: string;
  delay: number;
  key?: React.Key;
}

const StepCard = ({ number, text, delay }: StepCardProps) => (
  <motion.div
    initial={{ opacity: 0, x: -30 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: delay * 0.1 }}
    className="flex items-center gap-5 p-5 rounded-2xl glass border-white/5 group hover:border-neon-blue/20 transition-colors"
  >
    <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-neon-blue/20 to-transparent border border-neon-blue/30 flex items-center justify-center text-neon-blue font-black text-lg group-hover:scale-110 transition-transform">
      {number}
    </div>
    <p className="text-white/70 text-sm font-medium leading-relaxed group-hover:text-white transition-colors">{text}</p>
  </motion.div>
);

const WalletCard = ({ lang }: { lang: Language }) => {
  const [copied, setCopied] = useState(false);
  const t = translations[lang];
  const address = "UQA0SJengh1cb8MJ991gEF-FlpOC6Y3wn6vzkdMiHuO-mmwP";

  const copyToClipboard = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#ffffff']
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <GlassCard className="neon-glow-card border-neon-blue/40 bg-gradient-to-br from-neon-blue/[0.05] to-transparent" glow>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-neon-blue/20 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <Zap className="w-7 h-7 text-neon-blue animate-pulse" />
          </div>
          <div>
            <h3 className="font-black text-xl tracking-tight italic">{t.paymentTitle}</h3>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] text-neon-blue font-black uppercase tracking-[0.2em]">Network: TON Mainnet</p>
            </div>
          </div>
        </div>
        <Verified className="w-6 h-6 text-neon-blue/40" />
      </div>
      
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-black/40 border border-white/5 group hover:border-neon-blue/20 transition-colors">
          <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-1">{t.walletName}</p>
          <p className="font-bold text-lg text-white/90 group-hover:text-white transition-colors">Smokovskiy-Deals.ton</p>
        </div>
        
        <div className="relative group">
          <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-1">{t.walletAddress}</p>
          <div className="flex items-center gap-3 bg-black/60 p-4 rounded-2xl border border-white/10 font-mono text-[10px] sm:text-xs break-all group-hover:border-neon-blue/30 transition-all">
            <span className="text-white/50 group-hover:text-white/80 transition-colors">{address}</span>
            <button 
              onClick={copyToClipboard}
              className="ml-auto p-3 bg-neon-blue/10 hover:bg-neon-blue/20 rounded-xl transition-all text-neon-blue active:scale-90"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
          <AnimatePresence>
            {copied && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute -top-8 right-0 text-[10px] text-neon-blue font-black uppercase tracking-widest bg-neon-blue/10 px-3 py-1 rounded-full border border-neon-blue/20"
              >
                {t.copied}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </GlassCard>
  );
};

// --- Main App ---

export default function App() {
  const [lang, setLang] = useState<Language>('ru');
  const t = translations[lang];
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);

  const toggleLang = () => setLang(prev => prev === 'ru' ? 'en' : 'ru');

  const channels = [
    { title: lang === 'ru' ? "Адаптер с ссылками" : "Links Adapter", username: "@adaptsmoka", link: "https://t.me/adaptsmoka", icon: <Activity className="w-6 h-6" /> },
    { title: lang === 'ru' ? "Отзывы со сделок" : "Deal Reviews", username: "@adaptsmoka", link: "https://t.me/smokotzv", icon: <Star className="w-6 h-6" /> },
    { title: lang === 'ru' ? "Где я гарант" : "Where I'm Guarantor", username: "@SmokovskiyRuch", link: "https://t.me/SmokovskiyRuch", icon: <ShieldCheck className="w-6 h-6" /> },
    { title: lang === 'ru' ? "Новостной канал" : "News Channel", username: "@SmokovskiyNews", link: "https://t.me/SmokovskiyNews", icon: <MessageSquare className="w-6 h-6" /> },
  ];

  return (
    <div className="min-h-screen relative selection:bg-neon-blue/30 selection:text-white">
      <BackgroundElements />
      <MouseGlow />
      
      {/* Language Switcher */}
      <div className="fixed top-8 right-8 z-50">
        <button 
          onClick={toggleLang}
          className="glass glass-hover px-5 py-2.5 rounded-full text-[10px] font-black tracking-widest flex items-center gap-3 border-white/10 shadow-2xl active:scale-95"
        >
          <Globe className="w-4 h-4 text-neon-blue" />
          {t.switchLang}
        </button>
      </div>

      <main className="max-w-2xl mx-auto px-6 py-24 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={lang}
            initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="space-y-16"
          >
            {/* Profile Header */}
            <section className="text-center space-y-6 relative">
              <motion.div 
                style={{ opacity }}
                className="absolute -top-32 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-neon-blue/5 blur-[120px] rounded-full -z-10" 
              />
              
              <motion.div 
                initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", damping: 15 }}
                className="relative inline-block"
              >
                <motion.div 
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, 1, -1, 0]
                  }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="w-32 h-32 rounded-[32px] p-1 bg-gradient-to-tr from-neon-blue/40 via-transparent to-neon-blue/20 shadow-[0_0_40px_rgba(59,130,246,0.15)]"
                >
                  <div className="w-full h-full rounded-[28px] overflow-hidden border-[4px] border-deep-gray bg-dark-blue flex items-center justify-center relative">
                    <img 
                      src="https://picsum.photos/seed/smokovskiy/400/400" 
                      alt="Avatar" 
                      className="w-full h-full object-cover opacity-90 scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-gray/40 to-transparent" />
                  </div>
                </motion.div>
                <motion.div 
                  animate={{ scale: [1, 1.05, 1], opacity: [0.2, 0.4, 0.2] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute inset-[-8px] rounded-[40px] border border-neon-blue/10 blur-sm" 
                />
              </motion.div>

              <div className="space-y-3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-1"
                >
                  <h1 className="text-4xl font-black tracking-tighter italic bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent">
                    Smokovskiy
                  </h1>
                  <div className="flex items-center justify-center gap-2">
                    <Verified className="w-4 h-4 text-neon-blue" />
                    <span className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em]">Official Account</span>
                  </div>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="px-5 py-1.5 rounded-full glass border-neon-blue/20 shadow-[0_0_20px_rgba(59,130,246,0.05)]">
                    <span className="text-neon-blue font-black text-xs tracking-[0.2em] uppercase">{t.role}</span>
                  </div>
                  <span className="text-white/20 text-[9px] font-black uppercase tracking-[0.3em]">{t.subtitle}</span>
                </motion.div>
              </div>
            </section>

            <TrustMarquee lang={lang} />

            {/* Channels Section */}
            <section className="space-y-6">
              <div className="flex items-center gap-4 px-2">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">{t.channelsTitle}</h2>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
              </div>
              <div className="grid grid-cols-1 gap-4">
                {channels.map((channel, i) => (
                  <a key={i} href={channel.link} target="_blank" rel="noopener noreferrer">
                    <GlassCard className="p-5 flex items-center gap-5 group" delay={i}>
                      <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center group-hover:bg-neon-blue/10 group-hover:border-neon-blue/30 transition-all duration-500 shadow-inner">
                        <div className="text-white/40 group-hover:text-neon-blue transition-colors duration-500">
                          {channel.icon}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-black text-lg text-white/80 group-hover:text-white transition-colors tracking-tight italic">{channel.title}</h3>
                        <p className="text-xs text-white/30 font-mono tracking-wider">{channel.username}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
                        <ArrowRight className="w-4 h-4 text-neon-blue" />
                      </div>
                    </GlassCard>
                  </a>
                ))}
              </div>
            </section>

            {/* Commission Card */}
            <section>
              <GlassCard glow className="bg-gradient-to-br from-neon-blue/[0.08] to-transparent border-neon-blue/30 p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-neon-blue/20 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                    <ShieldCheck className="w-8 h-8 text-neon-blue" />
                  </div>
                  <h2 className="text-3xl font-black italic tracking-tighter bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">{t.commissionTitle}</h2>
                </div>
                <p className="text-white/60 text-lg leading-relaxed mb-8 font-medium">
                  {t.commissionText}
                </p>
                <div className="relative group">
                  <div className="absolute inset-0 bg-neon-blue/20 blur-xl rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-neon-blue" />
                    <span className="text-lg font-black italic text-white/90 tracking-tight">{t.commissionRate}</span>
                    <div className="flex gap-1">
                      {[...Array(3)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-neon-blue fill-neon-blue/20" />
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </section>

            {/* How it Works */}
            <section className="space-y-10">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black italic tracking-tighter">{t.howItWorksTitle}</h2>
                <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.4em]">Step by Step Protocol</p>
              </div>
              <div className="space-y-4 relative">
                <div className="absolute left-11 top-10 bottom-10 w-px bg-gradient-to-b from-neon-blue/40 via-neon-blue/10 to-transparent" />
                {t.steps.map((step, i) => (
                  <StepCard key={i} number={i + 1} text={step} delay={i} />
                ))}
              </div>
            </section>

            {/* Payment Details */}
            <section>
              <WalletCard lang={lang} />
            </section>

            {/* Contact Button */}
            <section className="pt-8">
              <motion.a
                href="https://t.me/Smokovskiy"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                className="shimmer-btn block w-full p-8 rounded-[32px] bg-neon-blue text-white text-center shadow-[0_20px_60px_rgba(59,130,246,0.4)] hover:shadow-[0_30px_80px_rgba(59,130,246,0.6)] transition-all"
              >
                <span className="relative z-10 flex items-center justify-center gap-4 font-black text-2xl italic tracking-tighter">
                  {t.contactBtn}
                  <ArrowRight className="w-7 h-7 group-hover:translate-x-3 transition-transform" />
                </span>
              </motion.a>
              <p className="text-center mt-6 text-white/20 text-[10px] font-black uppercase tracking-[0.4em]">Response time: ~5-15 minutes</p>
            </section>

            {/* Footer */}
            <footer className="text-center pt-20 pb-24 border-t border-white/5">
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="w-8 h-8 rounded-lg glass flex items-center justify-center">
                  <Lock className="w-4 h-4 text-white/40" />
                </div>
                <div className="w-8 h-8 rounded-lg glass flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-white/40" />
                </div>
              </div>
              <p className="text-white/20 text-[10px] font-black tracking-[0.5em] uppercase">{t.footer}</p>
            </footer>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
