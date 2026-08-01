
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, UserRole } from '../types';
import { apiService } from '../services/api';
import { translations } from '../translations';
import VolunteerRegistration from './VolunteerRegistration';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onLogin: (role: UserRole, credentials?: {email: string, pass: string}) => Promise<boolean>;
  language: 'en' | 'ur';
}

export default function Navbar({ user, onLogout, onLogin, language }: NavbarProps) {
  const navigate = useNavigate();
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showRiderModal, setShowRiderModal] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState(false);
  
  const t = translations[language] || translations.en;

  const handleRoleSelect = (role: UserRole) => {
    if (role === UserRole.ADMIN) {
      setShowAdminLogin(true);
      return;
    }
    if (role === UserRole.DONOR) navigate('/auth?role=DONOR');
    if (role === UserRole.RECEIVER) navigate('/auth?role=RECEIVER');
  };

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    const success = await onLogin(UserRole.ADMIN, { 
      email: 'admin@rizqshare.org', 
      pass: adminPass 
    });
    if (success) { 
      setShowAdminLogin(false);
      setAdminPass('');
      navigate('/admin');
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
    setIsAuthenticating(false);
  };

  return (
    <motion.nav 
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="glass sticky top-0 z-[100] px-3 sm:px-6 py-3 sm:py-4 flex justify-between items-center transition-all duration-300 shadow-sm border-b border-slate-100/50"
    >
      <div className="flex items-center gap-3 sm:gap-6">
        <Link to="/" className="flex items-center gap-2 sm:gap-3 group flex-shrink-0">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 6 }} 
            whileTap={{ scale: 0.95 }}
            className="bg-emerald-600 w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-[1.2rem] shadow-xl shadow-emerald-200 flex items-center justify-center"
          >
            <i className="fas fa-hand-holding-heart text-white text-[12px] sm:text-xl"></i>
          </motion.div>
          <div className="flex flex-col">
            <span className="font-black text-xs sm:text-2xl text-slate-900 tracking-tighter block leading-none">Rizq-Share</span>
            <span className="hidden md:block text-[10px] text-emerald-600 font-bold uppercase tracking-[0.1em] mt-0.5 leading-none">
              {t.tagline}
            </span>
          </div>
        </Link>

        {/* EXTRA NAVIGATION LINKS */}
        <div className="hidden lg:flex items-center gap-4 text-xs font-bold text-slate-600 pl-4 border-l border-slate-200">
          <Link to="/leaderboard" className="hover:text-emerald-600 transition flex items-center gap-1.5">
            <i className="fas fa-trophy text-amber-500"></i> Leaderboard
          </Link>
          <Link to="/volunteer" className="hover:text-emerald-600 transition flex items-center gap-1.5">
            <i className="fas fa-truck-ramp-box text-blue-500"></i> Logistics
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
        {user.role === UserRole.GUEST ? (
          <div className="flex items-center gap-1 sm:gap-3">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleRoleSelect(UserRole.ADMIN)} 
              className="flex items-center gap-1.5 text-slate-500 font-bold text-[9px] sm:text-sm px-2 sm:px-3 py-2 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              <i className="fas fa-shield-halved text-[10px] sm:text-xs"></i>
              <span>Staff</span>
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleRoleSelect(UserRole.DONOR)} 
              className="text-slate-700 font-bold text-[9px] sm:text-sm px-2 sm:px-3 py-2 hover:text-emerald-600 transition-colors whitespace-nowrap"
            >
              {t.caterer}
            </motion.button>
            
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowRiderModal(true)} 
              className="bg-blue-50 text-blue-600 border border-blue-200 px-2 sm:px-3 py-2 rounded-lg sm:rounded-xl text-[9px] sm:text-xs font-black hover:bg-blue-100 transition-all whitespace-nowrap"
            >
              Join Rider 🛵
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleRoleSelect(UserRole.RECEIVER)} 
              className="bg-emerald-600 text-white px-3 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[9px] sm:text-sm font-black hover:bg-emerald-700 transition-all whitespace-nowrap shadow-lg shadow-emerald-100"
            >
              {t.ngoAccess}
            </motion.button>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <p className="text-sm font-bold text-slate-900 leading-none mb-1">{user.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 leading-none">{user.role}</p>
            </div>
            <motion.button 
              whileHover={{ scale: 1.1, rotate: 90 }} 
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowLogoutConfirm(true)} 
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 text-slate-400 hover:text-red-500 transition-all flex items-center justify-center shadow-inner"
            >
              <i className="fas fa-power-off text-xs sm:text-sm"></i>
            </motion.button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showAdminLogin && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
              onClick={() => setShowAdminLogin(false)}
            ></motion.div>
            <motion.div 
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className={`relative bg-white w-full max-w-sm rounded-[2.5rem] p-8 sm:p-10 shadow-2xl ${error ? 'animate-shake' : ''}`}
            >
              <button 
                onClick={() => setShowAdminLogin(false)} 
                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
                aria-label="Close modal"
              >
                <i className="fas fa-times text-lg"></i>
              </button>
              <h3 className="text-xl font-black text-slate-900 text-center mb-6">Staff Access</h3>
              <form onSubmit={handleAdminAuth} className="space-y-6">
                <input 
                  type="password" 
                  placeholder="Admin PIN" 
                  className="w-full p-4 bg-slate-50 border rounded-2xl outline-none text-center text-lg font-black tracking-widest focus:ring-4 focus:ring-slate-100 transition-all" 
                  value={adminPass} 
                  onChange={e => setAdminPass(e.target.value)} 
                  autoFocus
                />
                <div className="flex gap-3 pt-2">
                  <button className="flex-1 bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-black active:scale-95 transition-all uppercase tracking-widest text-xs">
                    {isAuthenticating ? <i className="fas fa-spinner fa-spin"></i> : 'Unlock Portal'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowAdminLogin(false)}
                    className="w-14 bg-slate-100 text-slate-400 hover:text-slate-600 rounded-2xl flex items-center justify-center transition-all hover:bg-slate-200"
                    aria-label="Cancel"
                  >
                    <i className="fas fa-times text-lg"></i>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xl" 
              onClick={() => setShowLogoutConfirm(false)}
            ></motion.div>
            <motion.div 
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative bg-white w-full max-w-[420px] rounded-[3rem] p-10 shadow-2xl text-center"
            >
              <button 
                onClick={() => setShowLogoutConfirm(false)} 
                className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
                aria-label="Close modal"
              >
                <i className="fas fa-times text-lg"></i>
              </button>
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                 <i className="fas fa-sign-out-alt text-2xl"></i>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 mb-6 tracking-tight">Log Out?</h3>
              <button onClick={() => { onLogout(); setShowLogoutConfirm(false); navigate('/'); }} className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl mb-3 shadow-xl hover:bg-black transition-all">Log Out</button>
              <button onClick={() => setShowLogoutConfirm(false)} className="w-full text-slate-400 font-bold hover:text-slate-600 transition-colors">Cancel</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {showRiderModal && (
        <VolunteerRegistration
          onRegisterRider={async (data) => {
            try {
              const riderEmail = `${data.phone.trim()}@rizqrider.org`;
              await apiService.register({
                name: data.name,
                email: riderEmail,
                password: data.password || 'RiderPass123!',
                phone: data.phone,
                address: data.city,
                role: UserRole.VOLUNTEER,
                organizationType: `Rider (${data.vehicleType} - CNIC: ${data.cnic})`
              });
            } catch (err) {
              console.error("Rider registration error:", err);
            }
            setShowRiderModal(false);
          }}
          onClose={() => setShowRiderModal(false)}
        />
      )}
    </motion.nav>
  );
}
