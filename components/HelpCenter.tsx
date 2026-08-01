
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import Footer from './Footer';

const FAQS = [
  {
    category: 'Donors (Caterers)',
    questions: [
      { q: "What kind of food can I donate?", a: "We accept all edible surplus food that is fresh and safe. This includes cooked meals (Biryani, Curry, etc.), dry items, and bakery products. Please ensure food has not been sitting in the danger zone for more than 2 hours." },
      { q: "Who picks up the food?", a: "Verified NGO partners listed on our platform will coordinate the pickup. You can see their details once they claim your donation." },
      { q: "Is there a minimum quantity?", a: "No, but we recommend donating at least 10 servings to make the logistics efficient for NGOs." }
    ]
  },
  {
    category: 'Receivers (NGOs)',
    questions: [
      { q: "How do I get alerts for food?", a: "Go to your Alerts tab in the Dashboard and enable 'Email Notifications'. You can also filter by your preferred city regions." },
      { q: "Can I cancel a claim?", a: "If you cannot fulfill a pickup, please contact the donor immediately or cancel through the dashboard so another NGO can rescue the food." },
      { q: "How are donors verified?", a: "Our admin team manually verifies every catering establishment before they can post, checking for business legitimacy and food safety standards." }
    ]
  },
  {
    category: 'Account & Security',
    questions: [
      { q: "How do I change my password?", a: "You can update your login credentials in the 'Business Profile' tab of your specific portal." },
      { q: "I lost my pickup OTP code?", a: "The 4-digit OTP is always visible in the 'My Claims' section of the NGO dashboard for any active claimed donation." },
      { q: "Can I have multiple staff logins?", a: "Currently, we recommend one master account per organization branch for better accountability." }
    ]
  },
  {
    category: 'General',
    questions: [
      { q: "Is Rizq-Share free to use?", a: "Yes, Rizq-Share is a social impact platform and is completely free for both donors and NGOs." },
      { q: "Where do you operate?", a: "Currently, we are active in Karachi, Lahore, and Islamabad/Rawalpindi." }
    ]
  }
];

export default function HelpCenter({ language }: { language: 'en' | 'ur' }) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col min-h-screen"
    >
      <section className="bg-slate-50 py-12 md:py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-600 mb-8 font-black text-[10px] uppercase tracking-widest transition-colors mb-12">
            <i className="fas fa-arrow-left"></i>
            Back to Home
          </Link>
          <h1 className="text-3xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight leading-tight">
            How can we <span className="text-emerald-600">help?</span>
          </h1>
          <div className="max-w-2xl mx-auto relative group">
            <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors"></i>
            <input 
              type="text" 
              placeholder="Search for articles, guides..."
              className="w-full pl-14 sm:pl-16 pr-8 py-5 sm:py-6 bg-white rounded-2xl sm:rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 outline-none focus:ring-4 focus:ring-emerald-50 focus:border-emerald-500 transition-all font-medium text-slate-700 text-sm sm:text-base"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-24 w-full">
        <div className="space-y-10 md:space-y-16">
          {FAQS.map(cat => (
            <div key={cat.category}>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 mb-6 md:mb-8 flex items-center gap-3">
                <div className="w-1.5 h-6 sm:w-2 h-8 bg-emerald-600 rounded-full"></div>
                {cat.category}
              </h2>
              <div className="space-y-4">
                {cat.questions.map((faq, idx) => (
                  <details key={idx} className="group bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
                    <summary className="list-none p-5 sm:p-8 cursor-pointer flex justify-between items-center">
                      <h3 className="text-base sm:text-lg font-bold text-slate-800 pr-4 sm:pr-8 leading-snug">{faq.q}</h3>
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-open:rotate-180 transition-transform flex-shrink-0">
                        <i className="fas fa-chevron-down text-[10px] sm:text-xs"></i>
                      </div>
                    </summary>
                    <div className="px-5 sm:px-8 pb-5 sm:pb-8 text-sm sm:text-base text-slate-500 font-medium leading-relaxed animate-in slide-in-from-top-2">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 md:mt-24 p-8 sm:p-12 md:p-16 bg-emerald-50 rounded-[2.5rem] sm:rounded-[3rem] border border-emerald-100 text-center relative overflow-hidden">
          <div className="w-14 h-14 sm:w-16 h-16 bg-white text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm relative z-10">
            <i className="fas fa-comment-dots text-xl sm:text-2xl"></i>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-4 relative z-10">Still have questions?</h3>
          <p className="text-slate-600 font-medium mb-8 sm:mb-10 max-w-sm mx-auto leading-relaxed text-sm sm:text-base relative z-10">
            Our support team is always ready to assist you with any custom queries.
          </p>
          <div className="relative z-10 flex justify-center">
            <Link 
              to="/contact" 
              className="w-full sm:w-auto inline-flex items-center justify-center bg-emerald-600 text-white px-8 sm:px-12 py-4 sm:py-5 rounded-2xl font-black text-sm sm:text-base uppercase tracking-wider hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 active:scale-95"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
      <Footer language={language} />
    </motion.div>
  );
}
