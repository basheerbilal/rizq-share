
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { GoogleGenAI } from "@google/genai";
import { apiService } from '../services/api';
import { Language, translations } from '../translations';
import Footer from './Footer';

interface ContactUsProps {
  showNotification: (message: string, type: 'success' | 'info' | 'error') => void;
  language: Language;
}

export default function ContactUs({ showNotification, language }: ContactUsProps) {
  const t = translations[language] || translations.en;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await apiService.submitContact(formData);
      showNotification("Message sent successfully! Our team will get back to you soon.", "success");
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showNotification("Failed to send message.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const draftMessageWithAI = async () => {
    if (!formData.subject) {
      showNotification("Please provide a subject first so I can help draft a better message.", "info");
      return;
    }
    setIsDrafting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Draft a professional and polite contact message for Rizq-Share, a food rescue platform. Subject: "${formData.subject}". The message should be concise and respectful. Max 60 words.`,
      });
      setFormData(prev => ({ ...prev, message: response.text || prev.message }));
      showNotification("AI message draft complete!", "info");
    } catch (err) {
      showNotification("Could not generate draft right now.", "error");
    } finally {
      setIsDrafting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col min-h-screen"
    >
      {/* Hero Section */}
      <section className="bg-slate-950 py-24 sm:py-32 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent"></div>
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <Link to="/" className="inline-flex items-center gap-2 text-white/40 hover:text-white mb-8 font-black text-[10px] uppercase tracking-widest transition-colors mb-12">
              <i className="fas fa-arrow-left"></i>
              Back to Home
            </Link>
            <br/>
            <span className={`inline-block bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-6 ${language === 'ur' ? 'font-urdu' : ''}`}>
              {t.contact}
            </span>
            <h1 className={`text-5xl md:text-7xl font-black text-white mb-8 tracking-tight leading-[1.1] ${language === 'ur' ? 'font-urdu' : ''}`}>
              {language === 'ur' ? 'کوئی سوال ہے؟' : 'Have Questions?'} <br/>
              <span className="text-emerald-500">{language === 'ur' ? 'آئیے بات کرتے ہیں۔' : "Let's Talk."}</span>
            </h1>
            <p className="text-xl text-slate-400 font-medium leading-relaxed">
              Whether you're a caterer looking to reduce waste or an NGO wanting to join our network, we're here to help.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 -mt-16 sm:-mt-24 relative z-20 pb-24">
        <div className="grid lg:grid-cols-12 gap-12">
          
          {/* Contact Info Cards */}
          <div className="lg:col-span-4 space-y-6">
            {[
              { 
                title: "Visit Our Office", 
                detail: "Main Boulevard, Gulberg III, Lahore, Pakistan", 
                icon: "fa-map-location-dot",
                color: "text-emerald-600",
                bg: "bg-emerald-50"
              },
              { 
                title: "Call for Support", 
                detail: "+92 (42) 111-749-775", 
                icon: "fa-phone-volume",
                color: "text-blue-600",
                bg: "bg-blue-50"
              },
              { 
                title: language === 'ur' ? "ہماری ای میل" : "Email Inquiries", 
                detail: "rizqshare.pk@gmail.com", 
                icon: "fa-envelope-open-text",
                color: "text-purple-600",
                bg: "bg-purple-50"
              }
            ].map((card) => (
              <div key={card.title} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                <div className={`w-12 h-12 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center mb-6 text-xl group-hover:scale-110 transition-transform`}>
                  <i className={`fas ${card.icon}`}></i>
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2">{card.title}</h3>
                <p className="text-slate-500 text-sm font-bold leading-relaxed">{card.detail}</p>
              </div>
            ))}

            {/* Social Connection */}
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white overflow-hidden relative">
               <div className="relative z-10">
                 <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-4">Follow the Mission</p>
                 <div className="flex gap-4">
                    {['facebook-f', 'instagram', 'twitter', 'linkedin-in'].map(social => (
                      <a key={social} href="#" className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-emerald-600 transition-all">
                        <i className={`fab fa-${social} text-sm`}></i>
                      </a>
                    ))}
                 </div>
               </div>
               <div className="absolute -right-4 -bottom-4 opacity-10">
                  <i className="fas fa-hashtag text-8xl rotate-12"></i>
               </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-8">
            <div className="bg-white p-8 sm:p-12 rounded-[3rem] shadow-2xl border border-slate-100">
              <div className="mb-10">
                <h2 className="text-2xl font-black text-slate-900 mb-2">Send a Message</h2>
                <p className="text-slate-400 font-bold text-sm">We typically respond within 2-4 business hours.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Your Name</label>
                    <input 
                      required 
                      placeholder="e.g. Ali Ahmed" 
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-50 focus:bg-white focus:border-emerald-500 transition-all font-bold" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                    <input 
                      required 
                      type="email" 
                      placeholder="name@company.com" 
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-50 focus:bg-white focus:border-emerald-500 transition-all font-bold" 
                      value={formData.email} 
                      onChange={e => setFormData({...formData, email: e.target.value})} 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Subject</label>
                  <input 
                    required 
                    placeholder="How can we help you?" 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-50 focus:bg-white focus:border-emerald-500 transition-all font-bold" 
                    value={formData.subject} 
                    onChange={e => setFormData({...formData, subject: e.target.value})} 
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Message</label>
                    <button 
                      type="button" 
                      onClick={draftMessageWithAI} 
                      disabled={isDrafting}
                      className="text-[9px] font-black uppercase text-emerald-600 hover:text-emerald-700 transition-colors flex items-center gap-1.5"
                    >
                      {isDrafting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                      AI Draft Assistant
                    </button>
                  </div>
                  <textarea 
                    required 
                    rows={6} 
                    placeholder="Tell us more about your inquiry..." 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-50 focus:bg-white focus:border-emerald-500 transition-all font-bold resize-none" 
                    value={formData.message} 
                    onChange={e => setFormData({...formData, message: e.target.value})} 
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl hover:bg-emerald-700 transition shadow-xl shadow-emerald-200 uppercase tracking-widest text-sm active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? <i className="fas fa-spinner fa-spin mr-2"></i> : null}
                  Send Secure Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer language={language} />
    </motion.div>
  );
}
