
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FoodListing, FoodStatus } from '../types';
import { Language, translations } from '../translations';
import Footer from './Footer';
import ZakatDonation from './ZakatDonation';

interface LandingPageProps {
  listings: FoodListing[];
  language: Language;
}

const StatCounter: React.FC<{ end: number; suffix?: string }> = ({ end, suffix = "" }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let startTime: number | undefined;
    let animationFrameId: number;
    const duration = 2000;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(easedProgress * end));
      if (progress < 1) animationFrameId = requestAnimationFrame(step);
    };
    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [end]);
  return <>{count.toLocaleString()}{suffix}</>;
};

export default function LandingPage({ listings, language }: LandingPageProps) {
  const realCollectedCount = listings.filter(l => l.status === FoodStatus.COLLECTED).length;
  const mealsSavedCount = realCollectedCount * 10;
  
  // Safety fallback for translations
  const t = translations[language] || translations.en;

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow">
        {/* HERO SECTION */}
        <section className="relative min-h-[85vh] py-20 pb-32 flex items-center justify-center text-center px-4 overflow-hidden bg-slate-950">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-slate-950 z-10"></div>
          <motion.img 
            initial={{ scale: 1.15, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.8 }}
            transition={{ duration: 1.8, ease: "easeOut" }}
            src="https://images.unsplash.com/photo-1542810634-71277d95dcbb?q=80&w=2070&auto=format&fit=crop" 
            alt="Rescue Mission" 
            className="absolute inset-0 w-full h-full object-cover grayscale-[0.2]"
          />
          <div className="relative z-20 max-w-5xl w-full">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.2 }}
                className={`text-4xl sm:text-7xl md:text-8xl font-black text-white mb-6 leading-[0.95] tracking-tighter ${language !== 'en' ? 'font-urdu py-4' : ''}`}
              >
                {language !== 'en' ? t.heroTitle : 'Zaya Nahi,'}<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">
                  {language !== 'en' ? '' : 'Khilayein.'}
                </span>
              </motion.h1>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="flex flex-col items-center gap-3 mb-10"
              >
                <p className={`text-base md:text-xl text-slate-300 font-medium max-w-3xl mx-auto leading-relaxed px-4 ${language !== 'en' ? 'font-urdu py-2' : ''}`}>
                  {t.heroSub}
                </p>
                <p className="font-urdu text-4xl md:text-6xl text-white opacity-95">"ضائع نہیں، کھلائیں"</p>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="flex flex-wrap justify-center gap-4 sm:gap-6 pb-6"
              >
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link to="/auth?role=DONOR" className="bg-emerald-600 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-widest hover:bg-emerald-500 shadow-2xl transition-all inline-block">
                    {t.becomeDonor}
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link to="/auth?role=RECEIVER" className="bg-white/10 border border-white/20 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-widest hover:bg-white/20 transition-all inline-block">
                    {t.joinNGO}
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* STATS STRIP */}
        <section className="relative z-30 -mt-12 sm:-mt-16 px-4 sm:px-6">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-7xl mx-auto bg-white py-6 px-6 md:py-8 md:px-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl border border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
          >
            {[
              { label: t.mealsShared, val: mealsSavedCount || 1200, suffix: "+", icon: "fa-bowl-food" },
              { label: t.partnerCaterers, val: 85, suffix: "+", icon: "fa-hotel" },
              { label: t.verifiedNGOs, val: 32, suffix: "+", icon: "fa-hand-holding-heart" },
              { label: t.cities, val: 5, suffix: "", icon: "fa-map-location-dot" }
            ].map((stat, i) => (
              <motion.div 
                key={stat.label} 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-50 text-emerald-600 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-110 transition-transform shadow-inner">
                  <i className={`fas ${stat.icon} text-base sm:text-lg`}></i>
                </div>
                <p className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 mb-0.5 tracking-tighter">
                  <StatCounter end={stat.val} suffix={stat.suffix} />
                </p>
                <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* PROBLEM STATEMENT */}
        <section className="py-32 px-6 bg-white overflow-hidden">
           <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-center">
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                 <div className="absolute -top-10 -left-10 w-64 h-64 bg-emerald-100 rounded-full blur-[80px] opacity-50"></div>
                 <div className="relative z-10 bg-slate-900 rounded-[3rem] p-8 sm:p-12 text-white shadow-2xl transform md:-rotate-2">
                    <h3 className={`text-4xl sm:text-6xl font-black mb-6 ${language !== 'en' ? 'font-urdu' : ''}`}>{t.problemTitle}</h3>
                    <p className="text-lg sm:text-xl text-slate-400 font-medium leading-relaxed mb-8">
                       {t.problemDesc}
                    </p>
                    <div className="space-y-4">
                       <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                          <i className="fas fa-chart-line text-emerald-400"></i>
                          <span className="text-sm font-bold">36M Tons of food wasted every year</span>
                       </div>
                       <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                          <i className="fas fa-users-slash text-red-400"></i>
                          <span className="text-sm font-bold">20M+ people facing hunger in Pakistan</span>
                       </div>
                    </div>
                 </div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="space-y-8"
              >
                 <span className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">Our Mission</span>
                 <h2 className={`text-4xl md:text-6xl font-black text-slate-900 leading-tight tracking-tight ${language !== 'en' ? 'font-urdu' : ''}`}>
                    Bridging the gap between <span className="text-emerald-600 underline decoration-wavy">surplus</span> and <span className="text-emerald-600 underline decoration-wavy">need</span>.
                 </h2>
                 <p className="text-lg text-slate-500 font-medium leading-relaxed">
                    Rizq-Share provides the digital infrastructure to make wedding food rescue instant, safe, and transparent. We verify every partner to ensure that surplus food reaches those who need it most.
                 </p>
              </motion.div>
           </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="py-32 px-6 bg-slate-50">
           <div className="max-w-7xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="text-center mb-24"
              >
                 <h2 className={`text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight ${language !== 'en' ? 'font-urdu' : ''}`}>{t.whyTitle}</h2>
              </motion.div>
              <div className="grid md:grid-cols-3 gap-12">
                 {[
                   { title: t.why1, desc: t.why1Desc, icon: "fa-user-shield", color: "text-emerald-600", bg: "bg-emerald-50" },
                   { title: t.why2, desc: t.why2Desc, icon: "fa-bolt-lightning", color: "text-blue-600", bg: "bg-blue-50" },
                   { title: t.why3, desc: t.why3Desc, icon: "fa-chart-pie", color: "text-amber-500", bg: "bg-amber-50" }
                 ].map((feature, i) => (
                   <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.15 }}
                    whileHover={{ y: -10 }}
                    className="text-center group bg-white p-12 rounded-[3.5rem] shadow-sm hover:shadow-xl transition-all border border-slate-100"
                   >
                      <div className={`w-20 h-20 ${feature.bg} ${feature.color} rounded-[2rem] flex items-center justify-center mx-auto mb-8 group-hover:rotate-6 transition-transform shadow-inner`}>
                         <i className={`fas ${feature.icon} text-3xl`}></i>
                      </div>
                      <h3 className={`text-2xl font-black text-slate-900 mb-4 ${language !== 'en' ? 'font-urdu' : ''}`}>{feature.title}</h3>
                      <p className="text-slate-500 font-medium leading-relaxed">
                         {feature.desc}
                      </p>
                   </motion.div>
                 ))}
              </div>
           </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-32 bg-white px-6">
           <div className="max-w-7xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="text-center mb-24"
              >
                 <h2 className={`text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight ${language !== 'en' ? 'font-urdu' : ''}`}>{t.howItWorks}</h2>
                 <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">A Digital Bridge for Social Good</p>
              </motion.div>

              <div className="grid md:grid-cols-2 gap-16">
                 {/* DONOR TRACK */}
                 <motion.div 
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  whileHover={{ scale: 1.01 }}
                  className="bg-slate-50 p-10 sm:p-14 rounded-[4rem] border border-slate-100 flex flex-col h-full hover:border-emerald-200 transition-colors"
                 >
                    <div className="w-16 h-16 bg-emerald-600 text-white rounded-[1.8rem] flex items-center justify-center mb-10 shadow-xl shadow-emerald-100">
                       <i className="fas fa-utensils text-2xl"></i>
                    </div>
                    <h3 className={`text-2xl font-black text-slate-900 mb-10 border-b border-slate-200 pb-6 ${language !== 'en' ? 'font-urdu' : ''}`}>{t.donorTrack}</h3>
                    <div className="space-y-12">
                       {[
                         { title: t.step1Donor, desc: t.step1DonorDesc, icon: "fa-1" },
                         { title: t.step2Donor, desc: t.step2DonorDesc, icon: "fa-2" },
                         { title: t.step3Donor, desc: t.step3DonorDesc, icon: "fa-3" }
                       ].map((step, idx) => (
                         <div key={idx} className="flex gap-6 items-start group">
                            <div className="w-10 h-10 bg-white text-emerald-600 rounded-full flex items-center justify-center font-black group-hover:bg-emerald-600 group-hover:text-white transition-colors flex-shrink-0 shadow-sm">
                               <i className={`fas ${step.icon} text-xs`}></i>
                            </div>
                            <div>
                               <h4 className={`font-black text-slate-900 mb-2 ${language !== 'en' ? 'font-urdu' : ''}`}>{step.title}</h4>
                               <p className="text-sm text-slate-500 font-medium leading-relaxed">{step.desc}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </motion.div>

                 {/* NGO TRACK */}
                 <motion.div 
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  whileHover={{ scale: 1.01 }}
                  className="bg-slate-900 p-10 sm:p-14 rounded-[4rem] shadow-2xl text-white flex flex-col h-full relative overflow-hidden"
                 >
                    <div className="w-16 h-16 bg-blue-600 text-white rounded-[1.8rem] flex items-center justify-center mb-10 shadow-xl shadow-blue-900/40 relative z-10">
                       <i className="fas fa-hands-holding text-2xl"></i>
                    </div>
                    <h3 className={`text-2xl font-black mb-10 border-b border-white/10 pb-6 relative z-10 ${language !== 'en' ? 'font-urdu' : ''}`}>{t.ngoTrack}</h3>
                    <div className="space-y-12 relative z-10">
                       {[
                         { title: t.step1NGO, desc: t.step1NGODesc, icon: "fa-1" },
                         { title: t.step2NGO, desc: t.step2NGODesc, icon: "fa-3" },
                         { title: t.step3NGO, desc: t.step3NGODesc, icon: "fa-3" }
                       ].map((step, idx) => (
                         <div key={idx} className="flex gap-6 items-start group">
                            <div className="w-10 h-10 bg-white/10 text-white/40 rounded-full flex items-center justify-center font-black group-hover:bg-blue-600 group-hover:text-white transition-colors flex-shrink-0">
                               <i className={`fas ${step.icon} text-xs`}></i>
                            </div>
                            <div>
                               <h4 className={`font-black mb-2 ${language !== 'en' ? 'font-urdu' : ''}`}>{step.title}</h4>
                               <p className="text-sm text-white/50 font-medium leading-relaxed">{step.desc}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </motion.div>
              </div>
           </div>
        </section>

        {/* ZAKAT & SADAQAH HUB */}
        <ZakatDonation language={language} />

        {/* IMPACT PARTNERS */}
        <section className="py-32 bg-slate-50 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`text-4xl md:text-6xl font-black text-slate-900 mb-20 tracking-tight ${language !== 'en' ? 'font-urdu' : ''}`}
            >
              {t.impactTitle}
            </motion.h2>
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-12 opacity-40 grayscale hover:grayscale-0 transition-all hover:opacity-100"
            >
              <motion.div whileHover={{ scale: 1.08 }} className="flex flex-col items-center justify-center gap-4">
                 <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-white shadow-xl"><i className="fas fa-hand-holding-heart text-3xl"></i></div>
                 <span className="font-black text-xl tracking-tight">EDHI FOUNDATION</span>
              </motion.div>
              <motion.div whileHover={{ scale: 1.08 }} className="flex flex-col items-center justify-center gap-4">
                 <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-white shadow-xl"><i className="fas fa-hands-clapping text-3xl"></i></div>
                 <span className="font-black text-xl tracking-tight">CHHIPA</span>
              </motion.div>
              <motion.div whileHover={{ scale: 1.08 }} className="flex flex-col items-center justify-center gap-4">
                 <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-white shadow-xl"><i className="fas fa-mosque text-3xl"></i></div>
                 <span className="font-black text-xl tracking-tight">SAYLANI</span>
              </motion.div>
              <motion.div whileHover={{ scale: 1.08 }} className="flex flex-col items-center justify-center gap-4">
                 <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-white shadow-xl"><i className="fas fa-heart-pulse text-3xl"></i></div>
                 <span className="font-black text-xl tracking-tight">ALKHIDMAT</span>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer language={language} />
    </div>
  );
}
