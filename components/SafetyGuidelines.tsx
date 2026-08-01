
import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import Footer from './Footer';

export default function SafetyGuidelines({ language }: { language: 'en' | 'ur' }) {
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(5, 150, 105); // emerald-600
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('Rizq-Share Safety Guidelines', 20, 25);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.text('Food Safety Standards', 20, 55);
    
    doc.setFontSize(12);
    doc.text('1. Temperature Control:', 20, 70);
    doc.text('- Hot food must be kept above 60°C until pickup.', 30, 80);
    doc.text('- Cold food must be stored below 5°C.', 30, 90);
    doc.text('- Avoid Danger Zone (5°C to 60°C) for >2 hours.', 30, 100);
    
    doc.text('2. Handling & Hygiene:', 20, 115);
    doc.text('- Food handlers must wear gloves and masks.', 30, 125);
    doc.text('- Surfaces must be sanitized.', 30, 135);
    doc.text('- Raw and cooked foods must be separated.', 30, 145);
    
    doc.text('3. Packing Standards:', 20, 160);
    doc.text('- Use food-grade, leak-proof containers.', 30, 170);
    doc.text('- Label packages clearly with pickup time.', 30, 180);
    doc.text('- Ensure airtight seals.', 30, 190);
    
    doc.text('4. Prohibited Items:', 20, 205);
    doc.text('- Raw Seafood, older than 24h food, alcohol.', 30, 215);
    
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text('Generated on: ' + new Date().toLocaleDateString(), 20, 280);
    
    doc.save('Rizq-Share-Safety-Guidelines.pdf');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col min-h-screen"
    >
      <section className="bg-emerald-600 py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-white">
          <Link to="/" className="inline-flex items-center gap-2 text-white/60 hover:text-white mb-8 font-black text-[10px] uppercase tracking-widest transition-colors mb-12">
            <i className="fas fa-arrow-left"></i>
            Back to Home
          </Link>
          <br/>
          <span className="inline-block bg-white/20 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-6 backdrop-blur-sm border border-white/20">
            Safety First
          </span>
          <h1 className="text-5xl md:text-7xl font-black mb-8 leading-tight tracking-tight">
            Food Safety <br/> Standards
          </h1>
          <p className="text-xl text-emerald-50 max-w-2xl font-medium leading-relaxed opacity-90">
            Our priority is the health and well-being of the beneficiaries. Every donation through Rizq-Share must adhere to these strict safety protocols.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
          {/* Temperature Section */}
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
              <i className="fas fa-thermometer-half text-2xl"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-4">Temperature Control</h3>
            <ul className="space-y-4 text-slate-500 font-medium">
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Hot food must be kept above 60°C until pickup.</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Cold food must be stored below 5°C.</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Avoid the "Danger Zone" (5°C to 60°C) for more than 2 hours.</span>
              </li>
            </ul>
          </div>

          {/* Hygiene Section */}
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
              <i className="fas fa-hand-sparkles text-2xl"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-4">Handling & Hygiene</h3>
            <ul className="space-y-4 text-slate-500 font-medium">
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>All food handlers must wear gloves and masks.</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Surfaces must be sanitized before and after packing.</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Raw and cooked foods must be strictly separated.</span>
              </li>
            </ul>
          </div>

          {/* Packaging Section */}
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
            <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
              <i className="fas fa-box text-2xl"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-4">Packing Standards</h3>
            <ul className="space-y-4 text-slate-500 font-medium">
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Use only food-grade, leak-proof containers.</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Clearly label packages with content and pickup time.</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                <span>Ensure containers are airtight to prevent contamination.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Step-by-Step Info */}
        <div className="mt-24">
           <h2 className="text-3xl font-black text-slate-900 mb-12 text-center">Step-by-Step Safety Protocol</h2>
           <div className="grid md:grid-cols-4 gap-8">
              {[
                { step: "1", title: "Visual Check", desc: "Inspect food for freshness, color, and aroma before listing." },
                { step: "2", title: "Rapid Cooling", desc: "If cold, ensure food is brought to 5°C quickly via ice baths or chillers." },
                { step: "3", title: "Airtight Seal", desc: "Seal all containers immediately to prevent airborne contamination." },
                { step: "4", title: "Secure Handover", desc: "Match the 4-digit OTP from the NGO volunteer before releasing food." }
              ].map((item) => (
                <div key={item.step} className="text-center">
                   <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center mx-auto mb-6 font-black">{item.step}</div>
                   <h4 className="font-bold text-slate-900 mb-2">{item.title}</h4>
                   <p className="text-sm text-slate-500 font-medium">{item.desc}</p>
                </div>
              ))}
           </div>
        </div>

        {/* Restricted Items Section */}
        <div className="mt-24 p-12 bg-red-50 rounded-[3rem] border border-red-100">
           <div className="flex flex-col md:flex-row items-center gap-12">
              <div className="w-20 h-20 bg-red-600 text-white rounded-3xl flex items-center justify-center flex-shrink-0 shadow-xl shadow-red-200">
                 <i className="fas fa-exclamation-triangle text-3xl"></i>
              </div>
              <div>
                 <h3 className="text-2xl font-black text-red-900 mb-4">Restricted & Prohibited Items</h3>
                 <p className="text-red-700 font-medium mb-6">For safety reasons, we DO NOT accept the following items on the platform:</p>
                 <div className="flex flex-wrap gap-4">
                    {["Raw Seafood", "Unhygienic Leftovers", "Food older than 24h", "Open High-risk Dairy", "Alcohol", "Partially Eaten Buffets"].map((item) => (
                      <span key={item} className="bg-white/50 px-4 py-2 rounded-xl text-xs font-bold text-red-600 border border-red-200">
                        {item}
                      </span>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        <div className="mt-24 bg-slate-900 rounded-[3rem] p-12 md:p-20 relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
            <div className="md:w-1/2">
              <h2 className="text-4xl font-black text-white mb-6">Our Quality Pledge</h2>
              <p className="text-slate-400 font-medium leading-relaxed mb-8">
                Every caterer joining Rizq-Share undergoes a digital safety orientation. We believe that surplus food should be treated with the same respect and care as a fresh order.
              </p>
              <button 
                onClick={handleDownloadPDF}
                className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-emerald-700 transition shadow-xl shadow-emerald-900/40 flex items-center gap-2 group"
              >
                <i className="fas fa-file-pdf"></i>
                Download PDF Guidelines
              </button>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <div className="w-64 h-64 bg-emerald-500/20 rounded-full flex items-center justify-center border-8 border-emerald-500/10 relative">
                <i className="fas fa-shield-heart text-7xl text-emerald-400"></i>
                <div className="absolute inset-0 border-2 border-emerald-500/30 rounded-full animate-ping opacity-20"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer language={language} />
    </motion.div>
  );
}
