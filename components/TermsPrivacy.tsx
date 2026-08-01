
import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import Footer from './Footer';

export default function TermsPrivacy({ language }: { language: 'en' | 'ur' }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col min-h-screen"
    >
      <section className="bg-slate-900 py-32 relative">
        <div className="max-w-7xl mx-auto px-6 text-white text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-white/40 hover:text-white mb-8 font-black text-[10px] uppercase tracking-widest transition-colors mb-12">
            <i className="fas fa-arrow-left"></i>
            Back to Home
          </Link>
          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">Legal & Privacy</h1>
          <p className="text-slate-400 text-lg font-medium max-w-2xl mx-auto opacity-80">
            Operating with transparency and integrity is core to our mission. Learn about how we handle data and your responsibilities on our platform.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-24">
        <div className="prose prose-slate lg:prose-lg max-w-none">
          <div className="mb-20">
            <h2 className="text-3xl font-black text-slate-900 mb-8">Terms of Service</h2>
            <div className="space-y-8 text-slate-600 font-medium leading-relaxed">
              <section>
                <h3 className="text-xl font-bold text-slate-800 mb-4">1. Acceptance of Terms</h3>
                <p>By accessing Rizq-Share, you agree to comply with all safety regulations and ethical standards for food donation. Donors must be licensed catering entities, and receivers must be registered non-profit organizations.</p>
              </section>
              <section>
                <h3 className="text-xl font-bold text-slate-800 mb-4">2. Food Liability</h3>
                <p>While Rizq-Share provides the matching platform, the responsibility for food safety lies with the donor until the point of hand-off. The receiving NGO assumes responsibility for the food quality from the moment of pickup and during distribution.</p>
              </section>
              <section>
                <h3 className="text-xl font-bold text-slate-800 mb-4">3. Verification Rights</h3>
                <p>Rizq-Share reserves the right to suspend any account that fails to meet verification criteria or violates food safety protocols reported by other community members.</p>
              </section>
            </div>
          </div>

          <div className="pt-20 border-t border-slate-100">
            <h2 className="text-3xl font-black text-slate-900 mb-8">Privacy Policy</h2>
            <div className="space-y-8 text-slate-600 font-medium leading-relaxed">
              <section>
                <h3 className="text-xl font-bold text-slate-800 mb-4">1. Data Collection</h3>
                <p>We collect essential information required for logistics coordination, including organization name, contact details, and physical addresses. This data is only shared with the matched partner during a live donation.</p>
              </section>
              <section>
                <h3 className="text-xl font-bold text-slate-800 mb-4">2. Location Sharing</h3>
                <p>Donor locations are shared with NGOs to facilitate navigation. We do not track user location in the background or sell location data to third parties.</p>
              </section>
              <section>
                <h3 className="text-xl font-bold text-slate-800 mb-4">3. Notifications</h3>
                <p>Receivers can opt-in for email alerts. These can be disabled at any time from the dashboard preferences tab.</p>
              </section>
            </div>
          </div>
        </div>

        <div className="mt-20 p-8 bg-slate-50 rounded-3xl text-center">
          <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Last Updated: October 2025</p>
        </div>
      </div>
      <Footer language={language} />
    </motion.div>
  );
}
