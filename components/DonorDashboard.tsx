
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { User, FoodListing, FoodStatus, UserRole, Donation } from '../types';
import Footer from './Footer';
import UserImpactChart from './UserImpactChart';
import DirectChat from './DirectChat';
import { apiService } from '../services/api';
import { generateDonationReceiptPDF } from '../services/receipt';

interface DonorDashboardProps {
  user: User;
  listings: FoodListing[];
  onAddListing: (listing: Omit<FoodListing, 'id' | 'status' | 'createdAt'>) => void;
  onUpdateProfile?: (updatedProfile: Partial<User>) => void;
  onUpdateStatus?: (id: string, status: FoodStatus, otp?: string) => Promise<void>;
  language: 'en' | 'ur';
}

export default function DonorDashboard(props: DonorDashboardProps) {
  const { user, listings, onAddListing, onUpdateProfile, onUpdateStatus, language } = props;
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'PROFILE'>('DASHBOARD');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FoodStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [otpInputs, setOtpInputs] = useState<{ [key: string]: string }>({});
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [claimAlerts, setClaimAlerts] = useState<{ id: string; message: string }[]>([]);
  const [mapModalListing, setMapModalListing] = useState<FoodListing | null>(null);
  const [chatListing, setChatListing] = useState<FoodListing | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  
  const prevListingsRef = useRef<FoodListing[]>([]);

  const [monetaryDonations, setMonetaryDonations] = useState<Donation[]>([]);
  const [loadingMonetary, setLoadingMonetary] = useState(false);
  const [historyCategory, setHistoryCategory] = useState<'FOOD' | 'MONETARY'>('FOOD');

  const fetchMyMonetaryDonations = async () => {
    setLoadingMonetary(true);
    try {
      const allDons = await apiService.getAllDonations();
      const filtered = allDons.filter((d: Donation) => {
        const matchesEmail = user.email && d.donorEmail && d.donorEmail.toLowerCase() === user.email.toLowerCase();
        const matchesPhone = user.phone && d.donorPhone && d.donorPhone === user.phone;
        const matchesName = user.name && d.donorName && d.donorName.toLowerCase() === user.name.toLowerCase();
        return matchesEmail || matchesPhone || matchesName;
      });
      setMonetaryDonations(filtered);
    } catch (err) {
      console.error("Failed to fetch monetary donations", err);
    } finally {
      setLoadingMonetary(false);
    }
  };

  useEffect(() => {
    fetchMyMonetaryDonations();
  }, [user, listings]);

  const [formData, setFormData] = useState({
    dishName: '',
    quantity: '',
    location: user.address || '',
    donorPhone: user.phone || '',
    lastPickupTime: ''
  });

  const [profileForm, setProfileForm] = useState({
    name: user.name,
    phone: user.phone || '',
    address: user.address || ''
  });

  // Monitor for new claims in real-time
  useEffect(() => {
    const myListings = listings.filter(l => l.donorId === user.id);
    
    if (prevListingsRef.current.length > 0) {
      myListings.forEach(current => {
        const prev = prevListingsRef.current.find(p => p.id === current.id);
        
        if (prev && prev.status === FoodStatus.PENDING && current.status === FoodStatus.CLAIMED) {
          const alertMessage = `High Impact! "${current.dishName}" has been claimed by ${current.claimedByName}!`;
          const alertId = Math.random().toString(36).substr(2, 9);
          setClaimAlerts(prev => [...prev, { id: alertId, message: alertMessage }]);
          setTimeout(() => setClaimAlerts(prev => prev.filter(a => a.id !== alertId)), 10000);
        }
      });
    }
    prevListingsRef.current = myListings;
  }, [listings, user.id]);

  useEffect(() => {
    setProfileForm({
      name: user.name,
      phone: user.phone || '',
      address: user.address || ''
    });
    setFormData(prev => ({
      ...prev, 
      location: prev.location || user.address || '', 
      donorPhone: prev.donorPhone || user.phone || ''
    }));
  }, [user]);

  const myListings = listings.filter(l => l.donorId === user.id);
  
  const stats = {
    total: myListings.length,
    active: myListings.filter(l => l.status === FoodStatus.PENDING).length,
    claimed: myListings.filter(l => l.status === FoodStatus.CLAIMED).length,
    rescued: myListings.filter(l => l.status === FoodStatus.COLLECTED).length
  };

  const filteredListings = useMemo(() => {
    return myListings.filter(item => {
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      const matchesSearch = 
        item.dishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [myListings, statusFilter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.dishName || !formData.quantity || !formData.location || !formData.lastPickupTime) return;
    onAddListing({ ...formData, donorId: user.id, donorName: user.name });
    setFormData(prev => ({ ...prev, dishName: '', quantity: '' }));
  };

  const handleVerifyOtp = async (id: string) => {
    const otp = otpInputs[id];
    if (!otp || otp.length !== 4) {
      setVerificationError(id);
      setTimeout(() => setVerificationError(null), 2000);
      return;
    }

    if (onUpdateStatus) {
      setVerifyingId(id);
      try {
        await onUpdateStatus(id, FoodStatus.COLLECTED, otp);
        setSuccessId(id);
        setTimeout(() => setSuccessId(null), 3000);
        setOtpInputs(prev => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      } catch (err) {
        setVerificationError(id);
        setTimeout(() => setVerificationError(null), 2000);
      } finally {
        setVerifyingId(null);
      }
    }
  };

  const handleCancelDonation = async (id: string) => {
    if (window.confirm("Are you sure you want to cancel this donation listing? It will be removed from the NGO rescue hub.")) {
      setCancellingId(id);
      try {
        if (onUpdateStatus) {
          await onUpdateStatus(id, FoodStatus.CANCELLED);
        }
      } finally {
        setCancellingId(null);
      }
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateProfile) {
      try {
        await onUpdateProfile(profileForm);
      } catch (err) {
        console.error("Profile update failed", err);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen relative bg-slate-50/50">
      {/* Real-time Alerts */}
      <div className="fixed top-24 right-4 z-[400] space-y-4 max-w-[calc(100vw-32px)] sm:max-w-sm w-full pointer-events-none">
        {claimAlerts.map(alert => (
          <div key={alert.id} className="pointer-events-auto bg-slate-900 text-white p-6 rounded-[2rem] shadow-2xl border border-white/10 animate-fade-up flex items-start gap-4 ring-4 ring-emerald-500/20">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center flex-shrink-0 animate-bounce">
              <i className="fas fa-bell text-white"></i>
            </div>
            <div className="flex-grow">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 mb-1">Push Alert</p>
              <p className="text-sm font-bold leading-snug">{alert.message}</p>
            </div>
            <button onClick={() => setClaimAlerts(prev => prev.filter(a => a.id !== alert.id))} className="text-white/40 hover:text-white p-2">
              <i className="fas fa-times"></i>
            </button>
          </div>
        ))}
      </div>

      {/* Map Modal */}
      {mapModalListing && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xl animate-in fade-in" onClick={() => setMapModalListing(null)}></div>
          <div className="relative bg-white w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 flex flex-col">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">Your Pickup Point</h3>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest truncate max-w-[250px]">{mapModalListing.location}</p>
              </div>
              <button onClick={() => setMapModalListing(null)} className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 transition-colors flex items-center justify-center">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="h-[50vh] bg-slate-100">
              <iframe width="100%" height="100%" style={{ border: 0 }} loading="lazy" allowFullScreen src={`https://maps.google.com/maps?q=${encodeURIComponent(mapModalListing.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}></iframe>
            </div>
            <div className="p-8 text-center bg-slate-50">
               <p className="text-xs font-bold text-slate-500 italic">"Confirming your location ensures NGOs arrive precisely where you need them."</p>
            </div>
          </div>
        </div>
      )}

      {/* Header Tabs */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <button onClick={() => setActiveTab('DASHBOARD')} className={`text-[10px] sm:text-sm font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${activeTab === 'DASHBOARD' ? 'text-emerald-600 border-emerald-600' : 'text-slate-400 border-transparent'}`}>Dashboard</button>
            <button onClick={() => setActiveTab('PROFILE')} className={`text-[10px] sm:text-sm font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${activeTab === 'PROFILE' ? 'text-emerald-600 border-emerald-600' : 'text-slate-400 border-transparent'}`}>Profile</button>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden xs:flex flex-col items-end">
              <p className="text-xs font-black text-slate-900">{user.name}</p>
              <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Premium Caterer</p>
            </div>
            <div className="w-9 h-9 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center text-sm font-black shadow-inner">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
        {activeTab === 'DASHBOARD' ? (
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Stats */}
            <div className="lg:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8 animate-fade-up">
              {[
                { label: "Total Posts", val: stats.total, icon: "fa-list", color: "text-slate-400", bg: "bg-slate-100", filter: 'ALL' },
                { label: "Active", val: stats.active, icon: "fa-bullhorn", color: "text-amber-500", bg: "bg-amber-50", filter: FoodStatus.PENDING },
                { label: "Claimed", val: stats.claimed, icon: "fa-hand-holding-heart", color: "text-blue-500", bg: "bg-blue-50", filter: FoodStatus.CLAIMED },
                { label: "Rescued", val: stats.rescued, icon: "fa-check-double", color: "text-emerald-500", bg: "bg-emerald-50", filter: FoodStatus.COLLECTED }
              ].map((s) => (
                <button key={s.label} onClick={() => setStatusFilter(s.filter as any)} className={`p-4 sm:p-6 rounded-[1.5rem] border transition-all flex flex-col sm:flex-row items-center gap-3 group ${statusFilter === s.filter ? 'bg-white border-emerald-200 shadow-xl shadow-emerald-50' : 'bg-white border-slate-100 shadow-sm hover:border-slate-200'}`}>
                  <div className={`w-10 h-10 sm:w-14 sm:h-14 ${s.bg} ${s.color} rounded-xl flex items-center justify-center text-lg shadow-inner group-hover:scale-110 transition-transform`}><i className={`fas ${s.icon}`}></i></div>
                  <div className="text-center sm:text-left">
                    <p className="text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
                    <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tighter">{s.val}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Impact Visualization Chart */}
            <div className="lg:col-span-12 animate-fade-up [animation-delay:0.05s]">
              <UserImpactChart user={user} listings={listings} language={language} />
            </div>

            {/* Form Sidebar */}
            <div className="lg:col-span-4 animate-fade-up [animation-delay:0.1s]">
              <div className="bg-white p-6 sm:p-8 rounded-[2rem] card-shadow border border-slate-50 lg:sticky lg:top-24">
                <h2 className="text-xl font-black mb-8 flex items-center gap-3"><i className="fas fa-plus-circle text-emerald-600"></i>Post Donation</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Dish Description</label>
                    <input type="text" placeholder="e.g. Chicken Biryani & Salad" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold focus:ring-4 focus:ring-emerald-50 outline-none transition-all text-sm" value={formData.dishName} onChange={e => setFormData({...formData, dishName: e.target.value})} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Servings</label>
                      <input type="text" placeholder="e.g. 50-60" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold focus:ring-4 focus:ring-emerald-50 outline-none transition-all text-sm" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Pickup By</label>
                      <input type="time" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold focus:ring-4 focus:ring-emerald-50 outline-none transition-all text-sm" value={formData.lastPickupTime} onChange={e => setFormData({...formData, lastPickupTime: e.target.value})} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Pickup Location</label>
                    <input type="text" placeholder="Venue or Street address" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold focus:ring-4 focus:ring-emerald-50 outline-none transition-all text-sm" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Contact Phone</label>
                    <input type="tel" placeholder="03xx-xxxxxxx" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold focus:ring-4 focus:ring-emerald-50 outline-none transition-all text-sm" value={formData.donorPhone} onChange={e => setFormData({...formData, donorPhone: e.target.value})} required />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl hover:bg-emerald-700 transition shadow-xl shadow-emerald-200 uppercase tracking-widest text-xs">List Donation</button>
                </form>
              </div>
            </div>

            {/* List */}
            <div className="lg:col-span-8 animate-fade-up [animation-delay:0.2s]">
              {/* Higher-level Category Switcher */}
              <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/40 mb-6 max-w-md w-full">
                <button
                  type="button"
                  onClick={() => setHistoryCategory('FOOD')}
                  className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer text-center ${historyCategory === 'FOOD' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {language === 'ur' ? 'کھانے کے عطیات' : 'Food Donations'}
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryCategory('MONETARY')}
                  className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer text-center ${historyCategory === 'MONETARY' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {language === 'ur' ? 'کیش فنڈز (زکوۃ و صدقہ)' : 'Cash Contributions'}
                </button>
              </div>

              {historyCategory === 'FOOD' ? (
                <>
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <h2 className="text-xl font-black">{language === 'ur' ? 'تاریخ اور سرگرمی' : 'History & Activity'}</h2>
                    <div className="flex bg-slate-50 p-1 rounded-2xl border border-slate-100 w-full md:w-auto overflow-x-auto no-scrollbar">
                      {['ALL', FoodStatus.PENDING, FoodStatus.CLAIMED, FoodStatus.COLLECTED].map((tab) => (
                        <button key={tab} onClick={() => setStatusFilter(tab as any)} className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${statusFilter === tab ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>{tab}</button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    {filteredListings.length === 0 ? (
                      <div className="bg-white rounded-[2rem] border-2 border-dashed border-slate-100 p-20 text-center"><p className="text-slate-400 font-bold">{language === 'ur' ? 'کوئی پوسٹ نہیں ملی۔' : 'No donations found for this filter.'}</p></div>
                    ) : (
                      filteredListings.map((item) => (
                        <div key={item.id} className="bg-white rounded-[1.5rem] sm:rounded-[2.5rem] border border-slate-100 p-4 sm:p-8 shadow-sm group hover:shadow-xl transition-all duration-500 relative overflow-hidden">
                          {/* Interactive Card UI */}
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">{item.dishName}</h3>
                            <div className="flex gap-2 w-full sm:w-auto">
                              <span className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase border whitespace-nowrap ${item.status === FoodStatus.COLLECTED ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>{item.status}</span>
                              {item.status === FoodStatus.PENDING && (
                                <button onClick={() => handleCancelDonation(item.id)} className="p-1.5 px-3 bg-red-50 text-red-500 rounded-full text-[8px] font-black uppercase border border-red-100 hover:bg-red-500 hover:text-white transition-all">Cancel</button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 p-4 sm:p-6 bg-slate-50/50 rounded-[1.5rem] sm:rounded-[2rem]">
                            <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Quantity</p><p className="text-sm font-bold">{item.quantity}</p></div>
                            <div className="col-span-1 overflow-hidden">
                              <p className="text-[9px] font-black text-slate-400 uppercase mb-1 flex items-center justify-between">
                                Location 
                                <button onClick={() => setMapModalListing(item)} className="text-[8px] text-emerald-600 hover:underline">View</button>
                              </p>
                              <p className="text-sm font-bold truncate">{item.location}</p>
                            </div>
                            <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Contact</p><p className="text-sm font-bold">{item.donorPhone}</p></div>
                            <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Date</p><p className="text-sm font-bold">{new Date(item.createdAt).toLocaleDateString()}</p></div>
                          </div>

                          {(item.status === FoodStatus.CLAIMED || item.status === FoodStatus.VOLUNTEER_ASSIGNED || item.status === FoodStatus.PICKUP_STARTED) && (
                            <div className="mb-4 flex justify-end">
                              <button
                                onClick={() => setChatListing(item)}
                                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition shadow-md shadow-blue-100 cursor-pointer"
                              >
                                <i className="fas fa-comments"></i> 💬 Open Live Chat
                              </button>
                            </div>
                          )}

                          {item.status === FoodStatus.CLAIMED && (
                            <div className="p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] bg-blue-50 border border-blue-100 flex flex-col md:flex-row items-center gap-6">
                              <div className="flex-grow text-center md:text-left">
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">NGO Assigned</p>
                                <p className="text-lg font-black">{item.claimedByName}</p>
                                <p className="text-[9px] text-blue-400 font-bold uppercase mt-1">Status: En route for pickup</p>
                              </div>
                              <div className="flex flex-col xs:flex-row gap-3 w-full md:w-auto">
                                <input type="text" inputMode="numeric" maxLength={4} placeholder="0000" className="w-full xs:w-32 p-4 border border-blue-200 rounded-2xl text-center font-black text-2xl outline-none focus:ring-4 focus:ring-blue-100" value={otpInputs[item.id] || ''} onChange={e => setOtpInputs({...otpInputs, [item.id]: e.target.value.replace(/\D/g, '').slice(0,4)})} />
                                <button onClick={() => handleVerifyOtp(item.id)} disabled={verifyingId === item.id} className="w-full xs:w-auto bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-black">
                                  {verifyingId === item.id ? <i className="fas fa-spinner fa-spin"></i> : "Verify Release"}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Aesthetic background accent for collected items */}
                          {item.status === FoodStatus.COLLECTED && (
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] rotate-12 -translate-y-2 translate-x-2">
                              <i className="fas fa-certificate text-8xl text-emerald-600"></i>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm mb-4 flex justify-between items-center">
                    <h2 className="text-xl font-black">{language === 'ur' ? 'زکوٰۃ و صدقہ رسیدیں' : 'Zakat & Sadaqah Hub Receipts'}</h2>
                    <button onClick={fetchMyMonetaryDonations} className="text-xs font-black text-emerald-600 uppercase tracking-widest hover:underline flex items-center gap-1.5 cursor-pointer">
                      <i className="fas fa-arrows-rotate"></i> {language === 'ur' ? 'تازہ کریں' : 'Refresh'}
                    </button>
                  </div>

                  {loadingMonetary ? (
                    <div className="py-20 text-center">
                      <i className="fas fa-spinner fa-spin text-emerald-600 text-3xl"></i>
                    </div>
                  ) : monetaryDonations.length === 0 ? (
                    <div className="bg-white rounded-[2rem] border-2 border-dashed border-slate-100 p-20 text-center">
                      <p className="text-slate-450 font-black text-sm">{language === 'ur' ? 'کوئی رسید دستیاب نہیں ہے۔' : 'No receipts found.'}</p>
                      <p className="text-xs text-slate-400 mt-2">
                        {language === 'ur' ? 'زکوٰۃ یا صدقہ مہم میں شامل ہو کر مستحقین کی مدد کریں۔' : 'Contribute on the main page to secure official certified receipts.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {monetaryDonations.map((don) => (
                        <div key={don.id} className="bg-white rounded-[2.5rem] border border-slate-100 p-6 sm:p-8 shadow-sm group hover:shadow-xl transition-all duration-500 relative overflow-hidden">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                            <div>
                              <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                don.type === 'ZAKAT' ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-blue-100 text-blue-700 border-blue-200'
                              }`}>
                                {don.type}
                              </span>
                              <h3 className="text-2xl font-black text-slate-900 mt-3">
                                PKR {parseFloat(don.amount as any).toLocaleString()}
                              </h3>
                            </div>
                            <div className="flex flex-col sm:items-end gap-1">
                              <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase border whitespace-nowrap ${
                                don.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                              }`}>
                                {don.status === 'APPROVED' ? (language === 'ur' ? 'تصدیق شدہ' : 'APPROVED') : (language === 'ur' ? 'التواء میں' : 'PENDING')}
                              </span>
                              <span className="text-[10px] text-slate-450 font-bold mt-1">
                                {new Date(don.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-5 bg-slate-50/50 rounded-[2rem] text-xs">
                            <div>
                              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">{language === 'ur' ? 'طریقہ کار' : 'Gateway'}</p>
                              <p className="font-bold text-slate-700 uppercase">{don.method}</p>
                            </div>
                            <div>
                              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">{language === 'ur' ? 'ٹرانزیکشن ریفرنس' : 'Transaction ID'}</p>
                              <p className="font-mono text-slate-600 font-bold break-all">{don.trxId}</p>
                            </div>
                            <div className="col-span-2 md:col-span-1 flex items-center md:justify-end">
                              <button
                                type="button"
                                onClick={() => generateDonationReceiptPDF(don)}
                                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase tracking-widest px-5 py-3 rounded-xl transition shadow-md shadow-emerald-500/10 cursor-pointer"
                              >
                                <i className="fas fa-file-pdf"></i>
                                {language === 'ur' ? 'رسید ڈاؤن لوڈ کریں' : 'Download Receipt'}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto bg-white p-8 sm:p-12 rounded-[3.5rem] shadow-xl border">
            <h2 className="text-2xl font-black mb-10 text-center tracking-tight">Business Profile</h2>
            <form onSubmit={handleProfileSubmit} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Org Name</label>
                <input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold outline-none" value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Phone</label>
                <input type="tel" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold outline-none" value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Main Address</label>
                <input type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold outline-none" value={profileForm.address} onChange={e => setProfileForm({...profileForm, address: e.target.value})} />
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white font-black py-6 rounded-[2rem] hover:bg-black transition-all shadow-2xl uppercase tracking-widest text-sm mt-4">Save Profile</button>
            </form>
          </div>
        )}

        {chatListing && (
          <DirectChat
            currentUser={user}
            activeListing={chatListing}
            onClose={() => setChatListing(null)}
          />
        )}
      </div>
      <Footer language={language} />
    </div>
  );
}
