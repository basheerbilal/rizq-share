import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UserRole } from '../types';
import { Language, translations } from '../translations';
import Footer from './Footer';

interface AuthPageProps {
  onLogin: (role: UserRole, credentials?: {email: string, pass: string}) => Promise<boolean>;
  onRegister: (userData: any) => Promise<boolean>;
  onForgotPassword: (email: string) => Promise<boolean>;
  onGoogleLogin: (email: string, name: string, role: UserRole) => Promise<boolean>;
  language: Language;
}

export default function AuthPage({ onLogin, onRegister, onForgotPassword, onGoogleLogin, language }: AuthPageProps) {
  const t = translations[language] || translations.en;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'LOGIN' | 'REGISTER' | 'FORGOT'>('LOGIN');
  const [role, setRole] = useState<UserRole>(
    (searchParams.get('role') as UserRole) || UserRole.DONOR
  );
  
  const [isLoading, setIsLoading] = useState(false);
  
  const handleRealGoogleLogin = () => {
    if (typeof window !== 'undefined' && (window as any).google) {
      const google = (window as any).google;
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "210695103809-4k9smotj4hesasbagpb82kbvgcnmfman.apps.googleusercontent.com";
      
      setIsLoading(true);
      try {
        const client = google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'openid email profile',
          callback: async (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              try {
                const res = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${tokenResponse.access_token}`);
                const profile = await res.json();
                if (profile.email) {
                  const success = await onGoogleLogin(profile.email, profile.name || 'Google User', role);
                  if (success) {
                    navigate(role === UserRole.DONOR ? '/donor' : '/receiver');
                  }
                }
              } catch (err) {
                console.error("Failed to fetch Google profile info", err);
              } finally {
                setIsLoading(false);
              }
            } else {
              setIsLoading(false);
            }
          },
        });
        client.requestAccessToken();
      } catch (err) {
        console.error("Google Auth initialization failed", err);
        setIsLoading(false);
      }
    } else {
      // Fallback to simulation if Google SDK fails to load or is blocked (e.g. adblocker)
      setIsGoogleModalOpen(true);
      setShowCustomGoogleForm(false);
      setCustomGoogleEmail('');
      setCustomGoogleName('');
    }
  };
  
  // Google Auth Simulation States
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [showCustomGoogleForm, setShowCustomGoogleForm] = useState(false);

  const mockGoogleAccounts = [
    { name: "John Doe", email: "johndoe@gmail.com", picture: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80" },
    { name: "Ayesha Khan", email: "ayesha.ngo@gmail.com", picture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80" },
    { name: "Ali Ahmed", email: "aliahmed.pk@gmail.com", picture: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&h=100&q=80" },
  ];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    organizationType: ''
  });

  const [forgotEmail, setForgotEmail] = useState('');
  const [isForgotSuccess, setIsForgotSuccess] = useState(false);

  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    label: 'Weak',
    color: 'bg-slate-200'
  });

  const [devIp, setDevIp] = useState(() => {
    const saved = localStorage.getItem('rizq_api_base');
    if (saved) {
      const match = saved.match(/http:\/\/([^\/]+)/);
      return match ? match[1] : '';
    }
    return '192.168.1.105';
  });

  const handleSaveIp = () => {
    if (devIp) {
      localStorage.setItem('rizq_api_base', `http://${devIp}/rizq-share/api`);
      alert(`Server IP updated to http://${devIp}/rizq-share/api. Reloading...`);
      window.location.reload();
    } else {
      localStorage.removeItem('rizq_api_base');
      alert("Reset to default server IP. Reloading...");
      window.location.reload();
    }
  };

  useEffect(() => {
    if (activeTab === 'REGISTER') {
      const pass = formData.password;
      let score = 0;
      if (pass.length > 6) score++;
      if (pass.length > 10) score++;
      if (/[A-Z]/.test(pass)) score++;
      if (/[0-9]/.test(pass)) score++;
      if (/[^A-Za-z0-9]/.test(pass)) score++;

      const mapping = [
        { label: 'Very Weak', color: 'bg-red-500', width: '20%' },
        { label: 'Weak', color: 'bg-orange-500', width: '40%' },
        { label: 'Fair', color: 'bg-yellow-500', width: '60%' },
        { label: 'Good', color: 'bg-blue-500', width: '80%' },
        { label: 'Strong', color: 'bg-emerald-500', width: '100%' }
      ];

      const result = mapping[Math.min(score, 4)] || mapping[0];
      setPasswordStrength({ ...result, score });
    }
  }, [formData.password, activeTab]);

  const handleGoogleSelect = async (email: string, name: string) => {
    setIsGoogleModalOpen(false);
    setIsLoading(true);
    const success = await onGoogleLogin(email, name, role);
    if (success) {
      let loggedInUser: any = null;
      try {
        loggedInUser = JSON.parse(localStorage.getItem('rizq_user') || '{}');
      } catch (e) {}

      if (loggedInUser && loggedInUser.role === 'ADMIN') {
        navigate('/admin');
      } else if (loggedInUser && loggedInUser.role === 'VOLUNTEER') {
        navigate('/volunteer');
      } else {
        navigate(role === UserRole.DONOR ? '/donor' : '/receiver');
      }
    }
    setIsLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (activeTab === 'LOGIN') {
      const success = await onLogin(role, { email: formData.email, pass: formData.password });
      if (success) {
        let loggedInUser: any = null;
        try {
          loggedInUser = JSON.parse(localStorage.getItem('rizq_user') || '{}');
        } catch (e) {}

        if (loggedInUser && loggedInUser.role === 'ADMIN') {
          navigate('/admin');
        } else if (loggedInUser && loggedInUser.role === 'VOLUNTEER') {
          navigate('/volunteer');
        } else {
          navigate(role === UserRole.DONOR ? '/donor' : '/receiver');
        }
      }
    } else {
      const success = await onRegister({ 
        ...formData, 
        role: role,
        organizationType: role === UserRole.DONOR ? 'Caterer' : formData.organizationType 
      });
      if (success) {
        setActiveTab('LOGIN');
      }
    }
    setIsLoading(false);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const success = await onForgotPassword(forgotEmail);
    if (success) {
      setIsForgotSuccess(true);
    }
    setIsLoading(false);
  };

  const toggleTab = (tab: 'LOGIN' | 'REGISTER' | 'FORGOT') => {
    setActiveTab(tab);
    setIsForgotSuccess(false);
    setForgotEmail('');
    setFormData({
      name: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      organizationType: ''
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-grow flex items-center justify-center px-4 py-12 sm:py-24 bg-slate-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-100/50 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-100/50 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2"></div>

        <div className="w-full max-w-[520px] relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-[3rem] shadow-[0_32px_120px_-16px_rgba(0,0,0,0.12)] border border-slate-100 p-8 sm:p-14"
          >
            
            <div className="text-center mb-10">
              <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl transition-all duration-500 ${role === UserRole.DONOR ? 'bg-emerald-600 shadow-emerald-200' : 'bg-blue-600 shadow-blue-200'}`}>
                <i className={`fas ${role === UserRole.DONOR ? 'fa-utensils' : 'fa-handshake-angle'} text-2xl text-white`}></i>
              </div>
              <h1 className={`text-3xl font-black text-slate-900 tracking-tight ${language === 'ur' ? 'font-urdu' : ''}`}>
                {activeTab === 'LOGIN' ? t.welcomeBack : (activeTab === 'REGISTER' ? t.joinMission : t.resetPassword)}
              </h1>
              <p className={`text-slate-500 text-sm font-medium mt-2 ${language === 'ur' ? 'font-urdu' : ''}`}>
                {activeTab === 'FORGOT' ? t.enterEmailForPassword : (role === UserRole.DONOR ? t.catererPortal : t.ngoPortal)}
              </p>
            </div>

            {activeTab !== 'FORGOT' && (
              <div className="space-y-6 mb-10">
                <div className="flex p-1.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <button 
                    onClick={() => setRole(UserRole.DONOR)}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${language === 'ur' ? 'font-urdu' : ''} ${role === UserRole.DONOR ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {t.caterer}
                  </button>
                  <button 
                    onClick={() => setRole(UserRole.RECEIVER)}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${language === 'ur' ? 'font-urdu' : ''} ${role === UserRole.RECEIVER ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    NGO
                  </button>
                  <button 
                    onClick={() => setRole(UserRole.VOLUNTEER)}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${language === 'ur' ? 'font-urdu' : ''} ${role === UserRole.VOLUNTEER ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    RIDER 🛵
                  </button>
                </div>

                <div className="flex gap-8 justify-center border-b border-slate-50">
                  <button 
                    onClick={() => toggleTab('LOGIN')}
                    className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${language === 'ur' ? 'font-urdu' : ''} ${activeTab === 'LOGIN' ? (role === UserRole.DONOR ? 'text-emerald-600 border-emerald-600' : 'text-blue-600 border-blue-600') : 'text-slate-300 border-transparent'}`}
                  >
                    {t.signIn}
                  </button>
                  <button 
                    onClick={() => toggleTab('REGISTER')}
                    className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${language === 'ur' ? 'font-urdu' : ''} ${activeTab === 'REGISTER' ? (role === UserRole.DONOR ? 'text-emerald-600 border-emerald-600' : 'text-blue-600 border-blue-600') : 'text-slate-300 border-transparent'}`}
                  >
                    {t.register}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'FORGOT' ? (
              <form onSubmit={handleForgotSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                {isForgotSuccess ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                      <i className="fas fa-check text-2xl"></i>
                    </div>
                    <p className={`text-slate-600 font-bold mb-8 ${language === 'ur' ? 'font-urdu' : ''}`}>
                      {t.checkEmail}
                    </p>
                    <button 
                      type="button"
                      onClick={() => toggleTab('LOGIN')}
                      className={`text-slate-900 font-black text-xs uppercase tracking-widest hover:underline ${language === 'ur' ? 'font-urdu' : ''}`}
                    >
                      <i className="fas fa-arrow-left mr-2"></i> {t.signIn}
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Email Address</label>
                      <input 
                        required type="email" placeholder="name@example.com"
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700"
                        value={forgotEmail}
                        onChange={e => setForgotEmail(e.target.value)}
                      />
                    </div>
                    <button 
                      disabled={isLoading}
                      type="submit" 
                      className={`w-full text-white font-black py-5 rounded-[2rem] transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 ${language === 'ur' ? 'font-urdu' : ''} ${role === UserRole.DONOR ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                      {isLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-paper-plane"></i>}
                      {t.sendPassword}
                    </button>
                    <div className="text-center">
                      <button 
                        type="button"
                        onClick={() => toggleTab('LOGIN')}
                        className={`text-slate-400 hover:text-slate-900 text-[10px] font-black uppercase tracking-widest transition-all ${language === 'ur' ? 'font-urdu' : ''}`}
                      >
                        {t.backToHome}
                      </button>
                    </div>
                  </>
                )}
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
              {activeTab === 'REGISTER' && (
                <div className="animate-in fade-in slide-in-from-top-4">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Full Name / Org Name</label>
                  <input 
                    required type="text" placeholder="e.g. Royal Banquets / Edhi Foundation"
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Email Address</label>
                <input 
                  required type="email" placeholder="name@example.com"
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Password</label>
                <input 
                  required type="password" placeholder="••••••••"
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
                {activeTab === 'LOGIN' && (
                  <div className="mt-2 text-right">
                    <button 
                      type="button"
                      onClick={() => toggleTab('FORGOT')}
                      className={`text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all ${language === 'ur' ? 'font-urdu' : ''}`}
                    >
                      {t.forgotPassword}
                    </button>
                  </div>
                )}
                {activeTab === 'REGISTER' && formData.password.length > 0 && (
                  <div className="mt-3 px-1 animate-in fade-in">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Security Strength</span>
                      <span className={`text-[9px] font-black uppercase tracking-widest ${passwordStrength.color.replace('bg-', 'text-')}`}>{passwordStrength.label}</span>
                    </div>
                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${passwordStrength.color}`} 
                        style={{ width: (passwordStrength as any).width }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {activeTab === 'REGISTER' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Phone Number</label>
                    <input 
                      required type="tel" placeholder="03xx-xxxxxxx"
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Physical Address</label>
                    <input 
                      required type="text" placeholder="Street, Area, City"
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700"
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                    />
                  </div>
                  {role === UserRole.RECEIVER && (
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Organization Type</label>
                      <select 
                        required
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700 appearance-none"
                        value={formData.organizationType}
                        onChange={e => setFormData({...formData, organizationType: e.target.value})}
                      >
                        <option value="">Select Type</option>
                        <option value="NGO">Registered NGO</option>
                        <option value="Trust">Welfare Trust</option>
                        <option value="Shelter">Local Shelter / Orphanage</option>
                        <option value="Community">Community Kitchen</option>
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-4 space-y-4">
                <button 
                  disabled={isLoading || (activeTab === 'REGISTER' && passwordStrength.score < 2)}
                  type="submit" 
                  className={`w-full text-white font-black py-5 rounded-[2rem] transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 ${language === 'ur' ? 'font-urdu' : ''} ${role === UserRole.DONOR ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'}`}
                >
                  {isLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-arrow-right"></i>}
                  {activeTab === 'LOGIN' ? t.signIn : t.register}
                </button>

                {activeTab !== 'FORGOT' && (
                  <button
                    type="button"
                    onClick={handleRealGoogleLogin}
                    className="w-full bg-white hover:bg-slate-50 border-2 border-slate-100 hover:border-slate-200 text-slate-700 font-black py-4 rounded-[2rem] transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95 cursor-pointer"
                  >
                    <img src="https://cdn1.iconfinder.com/data/icons/google-s-logo/150/Google_Icons-09-512.png" className="w-5 h-5 object-contain" alt="Google logo" />
                    <span className="text-xs uppercase tracking-wider">Continue with Google</span>
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="mt-8 text-center">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
                Secure Digital Verification
              </p>
            </div>
          </motion.div>
          
          {/* Developer settings for IP configuration */}
          <div className="mt-8 p-6 bg-slate-100/50 border border-slate-200/60 rounded-3xl text-center">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Developer Server IP</span>
            <div className="flex gap-2 max-w-xs mx-auto">
              <input
                type="text"
                value={devIp}
                onChange={(e) => setDevIp(e.target.value)}
                placeholder="e.g. 192.168.1.105"
                className="flex-grow px-4 py-3 bg-white border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 rounded-xl outline-none font-bold text-slate-700 text-xs text-center transition"
              />
              <button
                type="button"
                onClick={handleSaveIp}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase cursor-pointer transition shadow-md shadow-emerald-100"
              >
                Save
              </button>
            </div>
            <span className="text-[9px] text-slate-400 font-medium block mt-2">Change this if your PC's IP address changes.</span>
          </div>

          <div className="mt-8 flex justify-center gap-12">
            <button 
              onClick={() => navigate('/')}
              className={`text-slate-400 hover:text-slate-900 text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all ${language === 'ur' ? 'font-urdu' : ''}`}
            >
              <i className="fas fa-arrow-left text-[10px]"></i> {t.backToHome}
            </button>
          </div>
        </div>
      </div>
      {/* Google Account Picker Modal Simulation */}
      {isGoogleModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 border border-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.15)] animate-in zoom-in-95 duration-200">
            <div className="text-center mb-6">
              <img src="https://cdn1.iconfinder.com/data/icons/google-s-logo/150/Google_Icons-09-512.png" className="w-12 h-12 mx-auto object-contain mb-4" alt="Google logo" />
              <h3 className="text-lg font-black text-slate-800">Sign in with Google</h3>
              <p className="text-xs text-slate-400 mt-1">to continue to Rizq-Share App</p>
            </div>

            {!showCustomGoogleForm ? (
              <div className="space-y-3">
                {mockGoogleAccounts.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => handleGoogleSelect(account.email, account.name)}
                    className="w-full flex items-center gap-4 p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition text-left cursor-pointer active:scale-98"
                  >
                    <img src={account.picture} className="w-10 h-10 rounded-full object-cover" alt={account.name} />
                    <div className="flex-grow">
                      <p className="text-xs font-black text-slate-800 leading-tight">{account.name}</p>
                      <p className="text-[10px] text-slate-400">{account.email}</p>
                    </div>
                    <i className="fas fa-chevron-right text-[10px] text-slate-300"></i>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setShowCustomGoogleForm(true)}
                  className="w-full flex items-center justify-center gap-2 p-4 border border-dashed border-slate-200 rounded-2xl hover:bg-slate-50 transition text-xs font-black text-emerald-600 cursor-pointer"
                >
                  <i className="fas fa-plus"></i> Use another account
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Google Display Name"
                    value={customGoogleName}
                    onChange={(e) => setCustomGoogleName(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Google Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="example@gmail.com"
                    value={customGoogleEmail}
                    onChange={(e) => setCustomGoogleEmail(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-slate-50 focus:bg-white focus:border-slate-900 transition-all font-bold text-slate-700 text-xs"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomGoogleForm(false)}
                    className="flex-1 bg-slate-100 text-slate-700 hover:bg-slate-200 font-black py-4 rounded-2xl text-xs transition cursor-pointer text-center"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!customGoogleEmail || !customGoogleName}
                    onClick={() => handleGoogleSelect(customGoogleEmail, customGoogleName)}
                    className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 font-black py-4 rounded-2xl text-xs transition cursor-pointer text-center"
                  >
                    Confirm Sign-in
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsGoogleModalOpen(false)}
              className="mt-6 w-full text-center text-xs font-black text-slate-400 hover:text-slate-800 tracking-wider uppercase cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <Footer language={language} />
    </div>
  );
}
