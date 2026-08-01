
import React, { useState, useEffect, useRef } from 'react';
import { User, FoodListing, FoodStatus, UserPreferences } from '../types';
import DirectChat from './DirectChat';
import FoodQualityRating from './FoodQualityRating';
import Footer from './Footer';
import UserImpactChart from './UserImpactChart';

interface ReceiverDashboardProps {
  user: User;
  listings: FoodListing[];
  onUpdateStatus: (id: string, status: FoodStatus) => Promise<void>;
  onUpdatePreferences: (prefs: UserPreferences) => void;
  onUpdateProfile: (data: Partial<User>) => Promise<void>;
  language: 'en' | 'ur';
}

interface LiveAlert {
  id: string;
  message: string;
  type: 'update' | 'cancel' | 'new';
  timestamp: string;
  listingId: string;
}

export default function ReceiverDashboard(props: ReceiverDashboardProps) {
  const { user, listings, onUpdateStatus, onUpdatePreferences, onUpdateProfile, language } = props;
  const [activeTab, setActiveTab] = useState<'BROWSE' | 'CLAIMS' | 'PROFILE'>('BROWSE');
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [cancellationModal, setCancellationModal] = useState<FoodListing | null>(null);
  const [mapModalListing, setMapModalListing] = useState<FoodListing | null>(null);
  const [chatListing, setChatListing] = useState<FoodListing | null>(null);
  const [ratingListing, setRatingListing] = useState<FoodListing | null>(null);
  
  // Local feedback states
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const prevListings = useRef<FoodListing[]>([]);

  const [profileForm, setProfileForm] = useState({
    name: user.name,
    phone: user.phone || '',
    address: user.address || '',
    organizationType: user.organizationType || 'NGO',
  });

  useEffect(() => {
    setProfileForm({
      name: user.name,
      phone: user.phone || '',
      address: user.address || '',
      organizationType: user.organizationType || 'NGO',
    });
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      await onUpdateProfile(profileForm);
    } catch (err) {
      console.error("Profile update failed", err);
    } finally {
      setTimeout(() => setIsUpdatingProfile(false), 1000);
    }
  };
  
  useEffect(() => {
    if (prevListings.current.length > 0) {
      const newAlerts: LiveAlert[] = [];

      listings.forEach(current => {
        const prev = prevListings.current.find(p => p.id === current.id);
        
        // New Listing Alert
        if (!prev && current.status === FoodStatus.PENDING) {
          newAlerts.push({
            id: Math.random().toString(36),
            message: `Urgent: ${current.dishName} available at ${current.location.split(',')[0]}`,
            type: 'new',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            listingId: current.id
          });
        }

        if (prev) {
          const isMine = current.claimedBy === user.id;
          
          // Cancellation Alert for Claimed Items
          if (isMine && prev.status !== FoodStatus.CANCELLED && current.status === FoodStatus.CANCELLED) {
             const cancelMsg = `ALERT: Donor cancelled rescue for ${current.dishName}.`;
             newAlerts.push({
                id: Math.random().toString(36),
                message: cancelMsg,
                type: 'cancel',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                listingId: current.id
              });
              
              // Trigger High-Urgency Modal
              setCancellationModal(current);
          }
        }
      });

      if (newAlerts.length > 0) {
        setAlerts(prev => [...newAlerts, ...prev].slice(0, 10));
      }
    }
    prevListings.current = listings;
  }, [listings, user.id]);

  const handleClaim = async (id: string) => {
    setClaimingId(id);
    setErrorId(null);
    try {
      await onUpdateStatus(id, FoodStatus.CLAIMED);
      // Success is handled by the global notification and status update
    } catch (err) {
      setErrorId(id);
      setTimeout(() => setErrorId(null), 3000);
    } finally {
      setClaimingId(null);
    }
  };

  const availableListings = listings.filter(l => l.status === FoodStatus.PENDING);
  const myClaims = listings.filter(l => l.claimedBy === user.id);
  const activeClaimsCount = myClaims.filter(l => l.status === FoodStatus.CLAIMED).length;
  const displayListings = activeTab === 'BROWSE' ? availableListings : myClaims;

  return (
    <div className="flex flex-col min-h-screen relative bg-slate-50/30">
      {/* Toast Notifications */}
      <div className="fixed top-24 left-4 z-[250] space-y-3 pointer-events-none max-w-[calc(100vw-32px)] sm:max-w-sm w-full">
        {alerts.slice(0, 3).map(alert => (
          <div key={alert.id} className={`pointer-events-auto p-5 rounded-[1.5rem] shadow-2xl border backdrop-blur-md animate-fade-up duration-500 flex gap-4 items-start ${
            alert.type === 'cancel' ? 'bg-red-600 text-white border-red-400' : 'bg-white/90 border-slate-200 text-slate-800'
          }`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${alert.type === 'cancel' ? 'bg-red-500' : 'bg-emerald-100 text-emerald-600'}`}>
              <i className={`fas ${alert.type === 'cancel' ? 'fa-triangle-exclamation' : 'fa-bell'}`}></i>
            </div>
            <div className="flex-grow">
              <p className={`text-[11px] font-black leading-tight mb-1 ${alert.type === 'cancel' ? 'text-white' : 'text-slate-800'}`}>{alert.message}</p>
              <p className={`text-[9px] font-bold opacity-60 ${alert.type === 'cancel' ? 'text-red-100' : 'text-slate-400'}`}>{alert.timestamp}</p>
            </div>
            <button onClick={() => setAlerts(prev => prev.filter(a => a.id !== alert.id))} className="opacity-40 hover:opacity-100 transition-opacity">
              <i className="fas fa-times text-[10px]"></i>
            </button>
          </div>
        ))}
      </div>

      {/* Cancellation High-Urgency Modal */}
      {cancellationModal && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in" onClick={() => setCancellationModal(null)}></div>
          <div className="relative bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl text-center animate-in zoom-in-95">
            <div className="w-20 h-20 bg-red-100 text-red-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-red-100 animate-pulse">
              <i className="fas fa-calendar-xmark text-3xl"></i>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">Rescue Cancelled</h2>
            <p className="text-slate-500 font-medium leading-relaxed mb-8">
              We're sorry! The donor of <span className="text-red-600 font-black">"{cancellationModal.dishName}"</span> has cancelled this rescue. This item is no longer available for pickup.
            </p>
            <button 
              onClick={() => setCancellationModal(null)}
              className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 uppercase tracking-widest text-xs"
            >
              Acknowledged
            </button>
          </div>
        </div>
      )}

      {/* Interactive Map Modal */}
      {mapModalListing && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xl animate-in fade-in" onClick={() => setMapModalListing(null)}></div>
          <div className="relative bg-white w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 flex flex-col">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <i className="fas fa-map-location-dot text-xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 leading-tight">Pickup Destination</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest truncate max-w-[250px] sm:max-w-md">{mapModalListing.location}</p>
                </div>
              </div>
              <button onClick={() => setMapModalListing(null)} className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 transition-colors flex items-center justify-center">
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="flex-grow aspect-video sm:aspect-auto sm:h-[60vh] bg-slate-100 relative">
              <iframe 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                loading="lazy" 
                allowFullScreen 
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapModalListing.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                title={`Map for ${mapModalListing.dishName}`}
                className="grayscale-[0.1]"
              ></iframe>
            </div>

            <div className="p-8 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 text-xs">
                    <i className="fas fa-route"></i>
                 </div>
                 <p className="text-xs font-bold text-slate-500">Fastest route usually avoids Main Boulevard during peak hours.</p>
              </div>
              <a 
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapModalListing.location)}`} 
                target="_blank" 
                rel="noreferrer"
                className="w-full sm:w-auto bg-emerald-600 text-white px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-200"
              >
                <i className="fas fa-diamond-turn-right text-sm"></i>
                Get Directions
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white rounded-3xl shadow-sm border flex items-center justify-center text-emerald-600 text-2xl">
              <i className="fas fa-hand-holding-heart"></i>
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Rescue Hub</h1>
              <div className="flex items-center gap-2 mt-1">
                 <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                 <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                    {activeClaimsCount} Active Rescues In Progress
                 </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-1.5 rounded-[1.8rem] shadow-sm border border-slate-100 flex gap-1 w-full md:w-auto overflow-x-auto no-scrollbar relative">
            {[
              { id: 'BROWSE', label: 'Explore surplus', count: availableListings.length },
              { id: 'CLAIMS', label: 'My rescues', count: activeClaimsCount },
              { id: 'PROFILE', label: 'NGO Profile', count: 0 }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative flex-grow md:flex-none px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center justify-center gap-3 ${activeTab === tab.id ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[8px] font-black shadow-sm transition-all ${
                    activeTab === tab.id 
                      ? 'bg-white text-emerald-600 scale-110' 
                      : 'bg-slate-100 text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
                {/* Visual pulse for active rescues tab */}
                {tab.id === 'CLAIMS' && activeClaimsCount > 0 && activeTab !== 'CLAIMS' && (
                   <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                   </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {activeTab !== 'PROFILE' && (
          <div className="mb-12 animate-fade-up [animation-delay:0.1s]">
            <UserImpactChart user={user} listings={listings} language={language} />
          </div>
        )}

        {activeTab !== 'PROFILE' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayListings.length === 0 ? (
              <div className="col-span-full py-40 text-center bg-white rounded-[4rem] border-2 border-dashed border-slate-100 animate-fade-up">
                <div className="w-24 h-24 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-8">
                  <i className="fas fa-box-open text-4xl"></i>
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Nothing here yet</h3>
                <p className="text-slate-400 font-bold">New donations appear in real-time. Stay tuned!</p>
              </div>
            ) : (
              displayListings.map((item, idx) => (
                <div 
                  key={item.id} 
                  className={`bg-white rounded-[1.5rem] sm:rounded-[3rem] shadow-sm border p-4 sm:p-8 flex flex-col hover-lift animate-fade-up overflow-hidden relative group transition-all duration-300 ${
                    item.status === FoodStatus.CANCELLED ? 'grayscale opacity-70 border-red-100 bg-red-50/10' : 
                    errorId === item.id ? 'border-red-500 animate-shake' :
                    'border-slate-100'
                  }`}
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex items-center gap-2">
                      <div className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                        item.status === FoodStatus.CLAIMED ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                        item.status === FoodStatus.COLLECTED ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        item.status === FoodStatus.CANCELLED ? 'bg-red-50 text-red-600 border-red-100' :
                        'bg-slate-50 text-slate-400 border-slate-100'
                      }`}>
                        {item.status}
                      </div>
                      {item.status === FoodStatus.PENDING && (Date.now() - item.createdAt) > 4 * 60 * 60 * 1000 && (
                        <div className="animate-pulse bg-rose-500 text-white border border-rose-400 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm shadow-rose-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                          {language === 'ur' ? 'اہم / فوری' : 'Urgent'}
                        </div>
                      )}
                    </div>
                    <div className="text-[10px] font-black text-slate-300">#{item.id.slice(-4)}</div>
                  </div>
                  
                  <h3 className={`text-2xl font-black mb-8 leading-tight tracking-tight transition-colors ${
                    item.status === FoodStatus.CANCELLED ? 'text-slate-400 line-through' : 'text-slate-900 group-hover:text-emerald-600'
                  }`}>{item.dishName}</h3>
                  
                  <div className="space-y-5 mb-10 flex-grow">
                    {[
                      { icon: 'fa-cubes', val: item.quantity, label: 'Portions', bg: item.status === FoodStatus.CANCELLED ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-600' },
                      { icon: 'fa-clock', val: `Pickup by ${item.lastPickupTime}`, label: 'Deadline', bg: item.status === FoodStatus.CANCELLED ? 'bg-slate-100 text-slate-400' : 'bg-amber-50 text-amber-600' },
                      { 
                        icon: 'fa-location-dot', 
                        val: item.location, 
                        label: 'Location', 
                        bg: item.status === FoodStatus.CANCELLED ? 'bg-slate-100 text-slate-400' : 'bg-blue-50 text-blue-600', 
                        click: item.status !== FoodStatus.CANCELLED ? () => setMapModalListing(item) : undefined 
                      }
                    ].map((row, i) => (
                      <div key={i} className={`flex items-center gap-4 text-xs font-bold ${item.status === FoodStatus.CANCELLED ? 'text-slate-400' : 'text-slate-600'} ${row.click ? 'cursor-pointer hover:opacity-70 group/row' : ''}`} onClick={row.click}>
                        <div className={`w-10 h-10 rounded-2xl ${row.bg} flex items-center justify-center shadow-inner transition-transform ${row.click ? 'group-hover/row:scale-110' : ''}`}><i className={`fas ${row.icon}`}></i></div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="text-[8px] uppercase tracking-widest text-slate-400 font-black">{row.label}</span>
                          <span className="truncate max-w-[180px]">{row.val}</span>
                        </div>
                      </div>
                    ))}
                    
                    <div className="pt-6 border-t border-slate-50 mt-6 flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-black text-[10px]">{item.donorName.charAt(0)}</div>
                          <div className="flex flex-col">
                             <span className="text-[8px] uppercase tracking-widest text-slate-400 font-black">Donor</span>
                             <span className="text-xs font-black text-slate-800">{item.donorName}</span>
                          </div>
                       </div>
                       {item.donorPhone && item.status !== FoodStatus.CANCELLED && (
                          <a 
                            href={`tel:${item.donorPhone}`} 
                            className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-sm group/call"
                            title={`Call ${item.donorName}`}
                          >
                            <i className="fas fa-phone-alt text-[11px] group-hover/call:animate-bounce"></i>
                          </a>
                       )}
                    </div>
                  </div>

                  <div className="pt-2">
                    {item.status === FoodStatus.PENDING ? (
                      <button 
                        onClick={() => handleClaim(item.id)}
                        disabled={claimingId === item.id}
                        className={`w-full font-black py-5 rounded-[1.8rem] transition shadow-xl flex items-center justify-center gap-3 text-sm ${
                          errorId === item.id 
                            ? 'bg-red-600 text-white shadow-red-100' 
                            : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-100'
                        } disabled:opacity-70`}
                      >
                        {claimingId === item.id ? (
                          <i className="fas fa-spinner fa-spin"></i>
                        ) : errorId === item.id ? (
                          <>
                            <i className="fas fa-exclamation-circle"></i>
                            Claim Failed
                          </>
                        ) : (
                          <>
                            <i className="fas fa-handshake-angle"></i>
                            Claim Rescue
                          </>
                        )}
                      </button>
                    ) : (item.status === FoodStatus.CLAIMED || item.status === FoodStatus.VOLUNTEER_ASSIGNED || item.status === FoodStatus.PICKUP_STARTED) ? (
                      <div className="space-y-4">
                        <div className="bg-slate-900 p-6 rounded-[2rem] text-center shadow-2xl relative overflow-hidden group/otp">
                          <div className="absolute top-0 right-0 p-4 opacity-10"><i className="fas fa-shield-halved text-4xl text-white"></i></div>
                          <p className="text-[10px] font-black uppercase text-emerald-400 tracking-[0.3em] mb-2">Handshake Code</p>
                          <p className="text-4xl font-black text-white tracking-[0.4em] font-mono leading-none">{item.otp}</p>
                          <p className="text-[9px] text-white/40 mt-3 font-bold">Show this to the donor</p>
                        </div>

                        <button
                          onClick={() => setChatListing(item)}
                          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition shadow-md shadow-blue-100 cursor-pointer"
                        >
                          <i className="fas fa-comments"></i> 💬 Open Live Chat
                        </button>
                      </div>
                    ) : item.status === FoodStatus.CANCELLED ? (
                      <div className="bg-red-50 border border-red-100 p-6 rounded-[2rem] text-center">
                        <i className="fas fa-ban text-red-500 text-2xl mb-2"></i>
                        <p className="text-[10px] font-black uppercase text-red-600 tracking-widest">Rescue Cancelled</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2rem] text-center">
                          <i className="fas fa-circle-check text-emerald-500 text-2xl mb-2"></i>
                          <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">Rescued Successfully</p>
                        </div>

                        <button
                          onClick={() => setRatingListing(item)}
                          className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition shadow-md shadow-amber-100 cursor-pointer"
                        >
                          <i className="fas fa-star"></i> ⭐ Rate Food Quality
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto grid lg:grid-cols-12 gap-8 animate-fade-up">
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white p-4 sm:p-12 rounded-[1.5rem] sm:rounded-[3.5rem] shadow-xl border border-slate-100">
                <div className="flex items-center gap-6 mb-12">
                   <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center text-2xl shadow-inner">
                      <i className="fas fa-building-circle-check"></i>
                   </div>
                   <div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">Organization Profile</h2>
                      <p className="text-slate-500 font-medium text-xs">Manage your NGO's public information.</p>
                   </div>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-8">
                  <div className="grid sm:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Organization Name</label>
                      <input 
                        type="text" 
                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold outline-none focus:ring-4 focus:ring-emerald-50 transition-all text-sm" 
                        value={profileForm.name} 
                        onChange={e => setProfileForm({...profileForm, name: e.target.value})} 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Contact Phone</label>
                      <input 
                        type="tel" 
                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold outline-none focus:ring-4 focus:ring-emerald-50 transition-all text-sm" 
                        value={profileForm.phone} 
                        onChange={e => setProfileForm({...profileForm, phone: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Physical Address</label>
                    <input 
                      type="text" 
                      className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold outline-none focus:ring-4 focus:ring-emerald-50 transition-all text-sm" 
                      value={profileForm.address} 
                      onChange={e => setProfileForm({...profileForm, address: e.target.value})} 
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Organization Type</label>
                    <select 
                      className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold outline-none focus:ring-4 focus:ring-emerald-50 transition-all appearance-none text-sm"
                      value={profileForm.organizationType}
                      onChange={e => setProfileForm({...profileForm, organizationType: e.target.value})}
                    >
                      <option value="NGO">Non-Profit Organization</option>
                      <option value="Shelter">Local Shelter</option>
                      <option value="Religious">Religious Institution</option>
                      <option value="Food Bank">Food Bank</option>
                      <option value="School">Public School / Orphanage</option>
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isUpdatingProfile}
                    className="w-full bg-slate-900 text-white font-black py-6 rounded-[2rem] hover:bg-black transition-all shadow-2xl shadow-slate-200 uppercase tracking-widest text-sm mt-4 disabled:opacity-50"
                  >
                    {isUpdatingProfile ? <i className="fas fa-spinner fa-spin mr-2"></i> : null}
                    {isUpdatingProfile ? "Saving..." : "Update Profile"}
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <div className="bg-emerald-600 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[3.5rem] shadow-xl text-white relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                <h3 className="text-xl font-black mb-4">Rescue Impact</h3>
                <div className="space-y-6 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold opacity-80 uppercase tracking-widest">Meals Rescued</span>
                    <span className="text-2xl font-black">{listings.filter(l => l.claimedBy === user.id && l.status === FoodStatus.COLLECTED).length * 40}+</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold opacity-80 uppercase tracking-widest">NGO Status</span>
                    <span className="bg-white/20 px-4 py-1 rounded-full text-[10px] font-black">{user.status}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[3.5rem] shadow-xl border border-slate-100">
                <h3 className="text-sm font-black mb-6 uppercase tracking-widest text-slate-400">Security</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                       <i className="fas fa-shield-check text-emerald-500 text-[10px]"></i>
                       <span className="text-[10px] font-bold text-slate-600">Account Verified</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                       <i className="fas fa-lock text-slate-400 text-[10px]"></i>
                       <span className="text-[10px] font-bold text-slate-600">Two-Factor Auth</span>
                    </div>
                    <div className="w-8 h-4 rounded-full bg-slate-200"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {chatListing && (
          <DirectChat
            currentUser={user}
            activeListing={chatListing}
            onClose={() => setChatListing(null)}
          />
        )}

        {ratingListing && (
          <FoodQualityRating
            listing={ratingListing}
            onClose={() => setRatingListing(null)}
            onSubmitRating={(stars, feedback) => {
              console.log("Rating submitted:", stars, feedback);
            }}
          />
        )}

        <Footer language={language} />
      </div>
    </div>
  );
}
