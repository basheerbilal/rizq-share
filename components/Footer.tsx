
import React from 'react';
import { Link } from 'react-router-dom';
import { Language, translations } from '../translations';

interface FooterProps {
  language: Language;
}

export default function Footer({ language }: FooterProps) {
  const t = translations[language] || translations.en;
  
  return (
    <footer className="bg-white border-t border-slate-100 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6 group">
              <div className="bg-emerald-600 w-10 h-10 rounded-[1rem] shadow-lg shadow-emerald-100 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 flex items-center justify-center">
                <i className="fas fa-hand-holding-heart text-white"></i>
              </div>
              <span className="font-black text-2xl text-slate-900 tracking-tighter">Rizq-Share</span>
            </Link>
            <p className={`text-slate-500 text-sm leading-relaxed mb-8 font-medium ${language === 'ur' ? 'font-urdu' : ''}`}>
              {language === 'ur' ? 'تقریب کے اضافی کھانے اور ضرورت مندوں کے درمیان فرق کو ختم کرنا۔ پاکستان کا خودکار فوڈ ریسکیو نیٹ ورک۔' : "Bridging the gap between event surplus and community need. Pakistan's automated food rescue network."}
            </p>
            <div className="flex gap-3">
              {['facebook-f', 'instagram', 'twitter', 'linkedin-in'].map(social => (
                <a key={social} href="#" className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-emerald-600 hover:text-white transition-all">
                  <i className={`fab fa-${social} text-xs`}></i>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-black text-slate-900 mb-6 uppercase text-[10px] tracking-[0.2em]">Portals</h4>
            <ul className={`space-y-3 text-sm text-slate-500 font-bold ${language === 'ur' ? 'font-urdu' : ''}`}>
              <li><Link to="/donor" className="hover:text-emerald-600 transition-colors">{t.caterer} Portal</Link></li>
              <li><Link to="/receiver" className="hover:text-emerald-600 transition-colors">NGO Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-emerald-600 transition-colors">{t.staffPortal}</Link></li>
              <li><Link to="/about" className="hover:text-emerald-600 transition-colors">{language === 'ur' ? 'ہمارا مشن' : 'Our Vision'}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-slate-900 mb-6 uppercase text-[10px] tracking-[0.2em]">Resources</h4>
            <ul className={`space-y-3 text-sm text-slate-500 font-bold ${language === 'ur' ? 'font-urdu' : ''}`}>
              <li><Link to="/safety" className="hover:text-emerald-600 transition-colors">{language === 'ur' ? 'حفاظتی ہدایات' : 'Safety Guidelines'}</Link></li>
              <li><Link to="/help" className="hover:text-emerald-600 transition-colors">{language === 'ur' ? 'ہیلپ سینٹر' : 'Help Center'}</Link></li>
              <li><Link to="/terms" className="hover:text-emerald-600 transition-colors">{language === 'ur' ? 'شرائط و ضوابط' : 'Terms & Privacy'}</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-600 transition-colors">{language === 'ur' ? 'رابطہ کریں' : 'Contact Us'}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-slate-900 mb-6 uppercase text-[10px] tracking-[0.2em]">Reach Us</h4>
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <p className={`text-sm text-slate-500 font-medium ${language === 'ur' ? 'font-urdu' : ''}`}>Main Boulevard, Gulberg III, Lahore, Pakistan</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-envelope"></i>
                </div>
                <p className="text-sm text-slate-500 font-medium whitespace-nowrap">rizqshare.pk@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-50 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className={`text-slate-400 text-xs font-bold italic ${language === 'ur' ? 'font-urdu' : ''}`}>
            "{t.tagline}" — {t.subTagline}.
          </p>
          <div className="flex gap-8">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">© 2025 RIZQ-SHARE PK</p>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
              Made with <span className="text-red-500 text-xs">❤️</span> <a href="http://web-basheerbilal.free.nf" target="_blank" rel="noopener noreferrer" className="text-emerald-500 hover:text-emerald-400 transition-colors">web-BasheerBilal</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
