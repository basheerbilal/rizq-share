
import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Language, translations } from '../translations';
import Footer from './Footer';

interface AboutUsProps {
  language: Language;
}

export default function AboutUs({ language }: AboutUsProps) {
  const t = translations[language] || translations.en;
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col min-h-screen"
    >
      {/* Hero / Vision Section */}
      <section className="bg-slate-900 py-32 relative overflow-hidden text-white">
        <div className="absolute top-0 left-0 w-full h-full opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=2070&auto=format&fit=crop" 
            alt="Compassion" 
            className="w-full h-full object-cover grayscale"
          />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <Link to="/" className={`inline-flex items-center gap-2 text-white/40 hover:text-white mb-8 font-black text-[10px] uppercase tracking-widest transition-colors mb-12 ${language === 'ur' ? 'font-urdu' : ''}`}>
            <i className="fas fa-arrow-left"></i>
            {t.backToHome}
          </Link>
          <br/>
          <span className={`inline-block bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.4em] mb-8 backdrop-blur-sm ${language === 'ur' ? 'font-urdu' : ''}`}>
            {t.ourStory}
          </span>
          <h1 className={`text-5xl md:text-8xl font-black mb-8 leading-[1.1] tracking-tight ${language === 'ur' ? 'font-urdu' : ''}`}>
            {language === 'ur' ? 'پاکستان کو کھلانا،' : 'Feeding Pakistan,'} <br/><span className="text-emerald-500">{language === 'ur' ? 'ہر لقمہ اہم ہے۔' : 'One Meal at a Time.'}</span>
          </h1>
          <p className={`text-xl text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed ${language === 'ur' ? 'font-urdu' : ''}`}>
            {language === 'ur' 
              ? 'رزق شیئر ایک سادہ مشاہدے سے پیدا ہوا: ہر تقریب کے اختتام پر، بہترین کھانا ضائع کر دیا جاتا تھا جبکہ ہزاروں لوگ بھوکے سوتے تھے۔ ہم نے اس کو ٹھیک کرنے کے لیے ایک پل بنایا۔'
              : 'Rizq-Share was born from a simple observation: at the end of every event, incredible food was thrown away while thousands nearby slept hungry. We built a bridge to fix that.'
            }
          </p>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight">The Reality of Food Waste</h2>
              <p className="text-lg text-slate-500 leading-relaxed font-medium mb-8">
                In Pakistan, an estimated <strong>36 million tons</strong> of food is wasted annually—roughly 40% of all food produced. At the same time, millions suffer from stunted growth and malnutrition. 
              </p>
              <div className="grid grid-cols-2 gap-8">
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <p className="text-3xl font-black text-emerald-600 mb-1">40%</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Food is Wasted</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <p className="text-3xl font-black text-emerald-600 mb-1">20M+</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Go hungry daily</p>
                </div>
              </div>
            </div>
            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl h-[400px]">
              <img 
                src="https://images.unsplash.com/photo-1541614101331-1a5a3a194e92?q=80&w=1965&auto=format&fit=crop" 
                alt="Wasted Food" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Our Core Values</h2>
            <p className="text-slate-500 font-medium">The principles that guide every donation on our platform.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { title: "Safety First", desc: "No meal is shared unless it meets our rigorous temperature and hygiene standards.", icon: "fa-shield-heart", color: "text-red-500" },
              { title: "Dignity Always", desc: "We believe receiving food is a right, and every interaction must be respectful and private.", icon: "fa-hands-holding", color: "text-blue-500" },
              { title: "Zero Waste", desc: "Our ultimate goal is a circular economy where surplus food is redirected, not discarded.", icon: "fa-recycle", color: "text-emerald-500" }
            ].map((v, i) => (
              <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                <div className={`w-14 h-14 bg-slate-50 ${v.color} rounded-2xl flex items-center justify-center mb-8 text-xl group-hover:scale-110 transition-transform`}>
                  <i className={`fas ${v.icon}`}></i>
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-4">{v.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Impact Journey */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center gap-20">
          <div className="flex-1 space-y-8">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Transparent Logistics</h2>
            <p className="text-lg text-slate-500 leading-relaxed font-medium">
              Rizq-Share isn't just a listing site; it's a real-time logistics hub. We verify every NGO and track every pickup to ensure that the surplus mutton biryani from a wedding in Lahore reaches a nearby shelter within hours.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <i className="fas fa-check-circle text-emerald-600"></i>
                <span className="text-sm font-black text-emerald-800 uppercase tracking-widest">Real-time matching engine</span>
              </div>
              <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <i className="fas fa-check-circle text-emerald-600"></i>
                <span className="text-sm font-black text-emerald-800 uppercase tracking-widest">Verified 4-digit Handshake OTP</span>
              </div>
            </div>
          </div>
          <div className="flex-1 relative">
             <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative z-10">
                <h3 className="text-2xl font-black mb-8">2025 Vision</h3>
                <p className="text-slate-400 mb-8 leading-relaxed italic">"By the end of this year, we aim to facilitate the rescue of over 5 million meals across the top 10 cities of Pakistan."</p>
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center font-black">RS</div>
                   <div>
                      <p className="text-sm font-bold">Founding Team</p>
                      <p className="text-[10px] uppercase text-emerald-400 font-black tracking-widest">Rizq-Share Network</p>
                   </div>
                </div>
             </div>
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-emerald-500/10 blur-[100px] rounded-full -z-0"></div>
          </div>
        </div>
      </section>
      
      <Footer language={language} />
    </motion.div>
  );
}
