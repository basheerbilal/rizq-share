
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, FoodListing, FoodStatus, UserStatus, UserRole, Donation } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Footer from './Footer';
import { apiService } from '../services/api';
import LiveHotspotsMap from './LiveHotspotsMap';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

interface AdminDashboardProps {
  user: User;
  listings: FoodListing[];
  registeredUsers: User[];
  onVerifyUser: (userId: string, status: UserStatus) => Promise<void>;
  onAdminUpdateUser: (userId: string, data: Partial<User>) => Promise<void>;
  language: 'en' | 'ur';
}

export default function AdminDashboard({ listings, registeredUsers, onVerifyUser, language }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'USERS' | 'MESSAGES' | 'DONATIONS'>('USERS');
  const [activeUserFilter, setActiveUserFilter] = useState<UserStatus | 'ALL'>(UserStatus.PENDING);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Donations specific state
  const [donations, setDonations] = useState<Donation[]>([]);
  const [isLoadingDonations, setIsLoadingDonations] = useState(false);
  const [activeDonationFilter, setActiveDonationFilter] = useState<'ALL' | 'PENDING' | 'APPROVED'>('ALL');

  const fetchDonations = async () => {
    setIsLoadingDonations(true);
    try {
      const data = await apiService.getAllDonations();
      setDonations(data);
    } catch (err) {
      console.error("Failed to load donations");
    } finally {
      setIsLoadingDonations(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  useEffect(() => {
    const fetchMessages = async () => {
      setIsLoadingMessages(true);
      try {
        const data = await apiService.getAdminMessages();
        setMessages(data);
      } catch (err) {
        console.error("Failed to load messages");
      } finally {
        setIsLoadingMessages(false);
      }
    };
    if (activeTab === 'MESSAGES') fetchMessages();
  }, [activeTab]);

  const stats = {
    pendingListings: listings.filter(l => l.status === FoodStatus.PENDING).length,
    claimed: listings.filter(l => l.status === FoodStatus.CLAIMED).length,
    collected: listings.filter(l => l.status === FoodStatus.COLLECTED).length,
    totalUsers: registeredUsers.length,
    pendingUsers: registeredUsers.filter(u => u.status === UserStatus.PENDING).length,
    totalMeals: listings.filter(l => l.status === FoodStatus.COLLECTED).length * 10
  };

  const chartData = [
    { name: 'Pending', value: stats.pendingListings, color: '#f59e0b' },
    { name: 'Claimed', value: stats.claimed, color: '#3b82f6' },
    { name: 'Collected', value: stats.collected, color: '#10b981' }
  ];

  const filteredUsers = registeredUsers.filter(u => 
    activeUserFilter === 'ALL' ? true : u.status === activeUserFilter
  );

  const handleVerifyAction = async (userId: string, status: UserStatus) => {
    setLoadingIds(prev => new Set(prev).add(userId));
    try {
      await onVerifyUser(userId, status);
      // Data will refresh via parent App polling
    } catch (err) {
      alert("Action failed. Please try again.");
    } finally {
      setLoadingIds(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const handleVerifyDonation = async (donationId: string, status: 'PENDING' | 'APPROVED') => {
    setLoadingIds(prev => new Set(prev).add(`don-${donationId}`));
    try {
      await apiService.verifyDonation(donationId, status);
      await fetchDonations(); // refresh
    } catch (err) {
      alert("Action failed. Please try again.");
    } finally {
      setLoadingIds(prev => {
        const next = new Set(prev);
        next.delete(`don-${donationId}`);
        return next;
      });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 mb-2 inline-block">System Control</span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Admin Dashboard</h1>
          </div>
          <div className="bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-sm w-full md:w-auto">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Impact</p>
            <p className="text-xl font-black text-emerald-600">{stats.totalMeals.toLocaleString()} Rescued Meals</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
          {[
            { label: 'Live Food', val: stats.pendingListings, icon: 'fa-box', color: 'text-amber-500', bg: 'bg-amber-50' },
            { label: 'Rescues', val: stats.claimed, icon: 'fa-handshake', color: 'text-blue-500', bg: 'bg-blue-50' },
            { label: 'Total Members', val: stats.totalUsers, icon: 'fa-users', color: 'text-slate-500', bg: 'bg-slate-50' },
            { label: 'New Apps', val: stats.pendingUsers, icon: 'fa-user-clock', color: 'text-purple-500', bg: 'bg-purple-50' }
          ].map((s, index) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1, ease: [0.21, 1.02, 0.43, 1.01] }}
              className="bg-white p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 sm:gap-6 hover:shadow-md transition-shadow duration-300"
            >
              <div className={`w-10 h-10 sm:w-14 sm:h-14 ${s.bg} ${s.color} rounded-xl flex items-center justify-center text-sm sm:text-xl shadow-inner flex-shrink-0`}><i className={`fas ${s.icon}`}></i></div>
              <div>
                <p className="text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{s.label}</p>
                <p className="text-lg sm:text-2xl font-black text-slate-900 tracking-tighter">{s.val}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Live Donation Hotspots Map */}
        <div className="mb-12 animate-fade-up">
          <LiveHotspotsMap listings={listings} donations={donations} language={language} />
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-12">
            <div className="bg-white p-4 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100 w-full sm:w-auto overflow-x-auto no-scrollbar">
                  <button onClick={() => setActiveTab('USERS')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all min-w-[100px] text-center ${activeTab === 'USERS' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>
                    {language === 'ur' ? 'ممبرز' : 'Members'}
                  </button>
                  <button onClick={() => setActiveTab('MESSAGES')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all min-w-[100px] text-center ${activeTab === 'MESSAGES' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>
                    {language === 'ur' ? 'پیغامات' : 'Messages'}
                  </button>
                  <button onClick={() => setActiveTab('DONATIONS')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all min-w-[100px] text-center ${activeTab === 'DONATIONS' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>
                    {language === 'ur' ? 'عطیات' : 'Donations'}
                  </button>
                </div>
                
                {activeTab === 'USERS' && (
                  <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 overflow-x-auto no-scrollbar w-full sm:w-auto">
                    {[UserStatus.PENDING, UserStatus.APPROVED, 'ALL'].map((f) => (
                      <button key={f} onClick={() => setActiveUserFilter(f as any)} className={`px-4 py-2 rounded-lg text-[8px] sm:text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeUserFilter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>{f}</button>
                    ))}
                  </div>
                )}

                {activeTab === 'DONATIONS' && (
                  <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 overflow-x-auto no-scrollbar w-full sm:w-auto">
                    {['ALL', 'PENDING', 'APPROVED'].map((f) => (
                      <button key={f} onClick={() => setActiveDonationFilter(f as any)} className={`px-4 py-2 rounded-lg text-[8px] sm:text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeDonationFilter === f ? 'bg-white/80 text-slate-900 shadow-sm' : 'text-slate-400'}`}>{f}</button>
                    ))}
                  </div>
                )}
              </div>

              {activeTab === 'USERS' && (
                <div className="space-y-4">
                  {/* Table for Desktop */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50/50 border-b border-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <tr>
                          <th className="px-8 py-4">{language === 'ur' ? 'تنظیم / نام' : 'Organization / Name'}</th>
                          <th className="px-8 py-4">{language === 'ur' ? 'کردار' : 'Role'}</th>
                          <th className="px-8 py-4">{language === 'ur' ? 'حیثیت' : 'Status'}</th>
                          <th className="px-8 py-4">{language === 'ur' ? 'اقدامات' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredUsers.length === 0 ? (
                          <tr><td colSpan={4} className="px-8 py-20 text-center text-slate-400 font-bold">No users in this queue.</td></tr>
                        ) : (
                          filteredUsers.map((u) => (
                            <tr key={u.id} className="hover:bg-slate-50/30 transition-colors">
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-black text-xs text-slate-500">{u.name.substring(0, 2).toUpperCase()}</div>
                                  <div><p className="text-sm font-black text-slate-900">{u.name}</p><p className="text-[10px] text-slate-400 font-medium">{u.email}</p></div>
                                </div>
                              </td>
                              <td className="px-8 py-6"><span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{u.role}</span></td>
                              <td className="px-8 py-6"><span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${u.status === UserStatus.APPROVED ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{u.status}</span></td>
                              <td className="px-8 py-6">
                                {u.status === UserStatus.PENDING ? (
                                  <div className="flex gap-2">
                                    <button disabled={loadingIds.has(u.id)} onClick={() => handleVerifyAction(u.id, UserStatus.APPROVED)} className="w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center hover:bg-emerald-700 disabled:opacity-50 transition"><i className={`fas ${loadingIds.has(u.id) ? 'fa-spinner fa-spin' : 'fa-check'} text-xs`}></i></button>
                                    <button disabled={loadingIds.has(u.id)} onClick={() => handleVerifyAction(u.id, UserStatus.REJECTED)} className="w-8 h-8 bg-red-50 text-red-600 rounded-lg flex items-center justify-center hover:bg-red-100 disabled:opacity-50 transition"><i className={`fas ${loadingIds.has(u.id) ? 'fa-spinner fa-spin' : 'fa-times'} text-xs`}></i></button>
                                  </div>
                                ) : (
                                  <button onClick={() => handleVerifyAction(u.id, UserStatus.PENDING)} className="text-[9px] font-black uppercase text-slate-400 hover:text-red-500">{language === 'ur' ? 'منسوخ کریں' : 'Revoke'}</button>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Card-based layout for Mobile */}
                  <div className="md:hidden space-y-4">
                    {filteredUsers.map(u => (
                      <div key={u.id} className="p-5 rounded-3xl bg-slate-50 border border-slate-100 flex flex-col gap-4">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-emerald-600 shadow-sm border border-slate-100">{u.name.substring(0, 2).toUpperCase()}</div>
                             <div>
                               <p className="font-black text-slate-900 text-sm">{u.name}</p>
                               <p className="text-[9px] text-slate-400 font-bold uppercase">{u.role}</p>
                             </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${u.status === UserStatus.APPROVED ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{u.status}</span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                           <p className="text-[9px] text-slate-400 font-bold truncate pr-4">{u.email}</p>
                           {u.status === UserStatus.PENDING && (
                             <div className="flex gap-2">
                               <button onClick={() => handleVerifyAction(u.id, UserStatus.APPROVED)} className="h-8 px-4 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">{language === 'ur' ? 'منظور کریں' : 'Approve'}</button>
                               <button onClick={() => handleVerifyAction(u.id, UserStatus.REJECTED)} className="h-8 px-4 bg-red-50 text-red-500 rounded-xl text-[9px] font-black uppercase tracking-widest">{language === 'ur' ? 'مسترد کریں' : 'Deny'}</button>
                             </div>
                           )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'MESSAGES' && (
                <div className="space-y-6">
                  {isLoadingMessages ? (
                    <div className="py-20 text-center"><i className="fas fa-spinner fa-spin text-emerald-600 text-3xl"></i></div>
                  ) : messages.length === 0 ? (
                    <div className="py-20 text-center text-slate-400 font-bold">No messages received.</div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                      {messages.map(m => (
                        <div key={m.id} className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100 flex flex-col gap-4">
                          <div className="flex justify-between items-start">
                            <h4 className="font-black text-slate-900">{m.subject}</h4>
                            <span className="text-[9px] text-slate-400 font-black">{new Date(m.created_at || (m as any).createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed italic">"{m.message}"</p>
                          <div className="pt-4 border-t border-slate-200 flex flex-col">
                            <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{m.name}</p>
                            <a href={`mailto:${m.email}`} className="text-[10px] font-bold text-emerald-600 hover:underline">{m.email}</a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'DONATIONS' && (
                <div className="space-y-6">
                  {isLoadingDonations ? (
                    <div className="py-20 text-center"><i className="fas fa-spinner fa-spin text-emerald-600 text-3xl"></i></div>
                  ) : donations.length === 0 ? (
                    <div className="py-20 text-center text-slate-400 font-bold">No donation submissions found.</div>
                  ) : (
                    <div className="space-y-4">
                      {/* Table for Desktop */}
                      <div className="hidden lg:block overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50/50 border-b border-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <tr>
                              <th className="px-6 py-4">{language === 'ur' ? 'مخیر کا نام' : 'Donor Info'}</th>
                              <th className="px-6 py-4">{language === 'ur' ? 'عطیہ کی قسم' : 'Type'}</th>
                              <th className="px-6 py-4">{language === 'ur' ? 'رقم (روپے)' : 'Amount'}</th>
                              <th className="px-6 py-4">{language === 'ur' ? 'طریقہ کار' : 'Method'}</th>
                              <th className="px-6 py-4">{language === 'ur' ? 'ٹرانزیکشن ریفرنس' : 'Trx ID'}</th>
                              <th className="px-6 py-4">{language === 'ur' ? 'تاریخ' : 'Date'}</th>
                              <th className="px-6 py-4">{language === 'ur' ? 'حیثیت' : 'Status'}</th>
                              <th className="px-6 py-4">{language === 'ur' ? 'اقدامات' : 'Action'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 text-xs">
                            {donations
                              .filter(d => activeDonationFilter === 'ALL' ? true : d.status === activeDonationFilter)
                              .map((d) => (
                                <tr key={d.id} className="hover:bg-slate-50/30 transition-colors">
                                  <td className="px-6 py-5">
                                    <div>
                                      <p className="font-black text-slate-900">{d.donorName}</p>
                                      <p className="text-[10px] text-slate-400 font-medium">{d.donorEmail}</p>
                                      <p className="text-[10px] text-slate-400 font-bold">{d.donorPhone}</p>
                                    </div>
                                  </td>
                                  <td className="px-6 py-5">
                                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase ${
                                      d.type === 'ZAKAT' ? 'bg-purple-50 text-purple-600 border border-purple-100' :
                                      d.type === 'SADAQAH' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                                      'bg-slate-100 text-slate-600 border border-slate-200'
                                    }`}>
                                      {d.type}
                                    </span>
                                  </td>
                                  <td className="px-6 py-5 font-black text-slate-900">PKR {parseFloat(d.amount as any).toLocaleString()}</td>
                                  <td className="px-6 py-5 font-bold text-slate-500 uppercase">{d.method}</td>
                                  <td className="px-6 py-5 font-mono text-slate-600">
                                    <div className="flex items-center gap-2">
                                      <span>{d.trxId}</span>
                                      <button 
                                        onClick={() => {
                                          navigator.clipboard.writeText(d.trxId);
                                        }}
                                        className="text-slate-400 hover:text-emerald-600 transition"
                                        title="Copy Transaction ID"
                                      >
                                        <i className="far fa-copy text-[10px]"></i>
                                      </button>
                                    </div>
                                  </td>
                                  <td className="px-6 py-5 text-slate-400 font-medium">
                                    {new Date(d.createdAt).toLocaleDateString()}
                                  </td>
                                  <td className="px-6 py-5">
                                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                      d.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                    }`}>
                                      {d.status}
                                    </span>
                                  </td>
                                  <td className="px-6 py-5">
                                    {d.status === 'PENDING' ? (
                                      <button
                                        disabled={loadingIds.has(`don-${d.id}`)}
                                        onClick={() => handleVerifyDonation(d.id, 'APPROVED')}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                                      >
                                        {loadingIds.has(`don-${d.id}`) ? (
                                          <i className="fas fa-spinner fa-spin"></i>
                                        ) : (
                                          <>
                                            <i className="fas fa-check"></i>
                                            <span>{language === 'ur' ? 'تصدیق کریں' : 'Verify'}</span>
                                          </>
                                        )}
                                      </button>
                                    ) : (
                                      <button
                                        disabled={loadingIds.has(`don-${d.id}`)}
                                        onClick={() => handleVerifyDonation(d.id, 'PENDING')}
                                        className="text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition cursor-pointer"
                                      >
                                        {language === 'ur' ? 'ریووک' : 'Revoke'}
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Card layout for Mobile / Tablets */}
                      <div className="lg:hidden space-y-4">
                        {donations
                          .filter(d => activeDonationFilter === 'ALL' ? true : d.status === activeDonationFilter)
                          .map((d) => (
                            <div key={d.id} className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-black text-slate-900 text-sm">{d.donorName}</p>
                                  <p className="text-[10px] text-slate-400 font-bold leading-none mt-1">{d.donorPhone} | {d.donorEmail}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                  d.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                }`}>
                                  {d.status}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-3 text-xs border-y border-dashed border-slate-250 py-3 my-2">
                                <div>
                                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Contributions:</span>
                                  <p className="font-black text-emerald-700 text-sm">PKR {parseFloat(d.amount as any).toLocaleString()}</p>
                                </div>
                                <div>
                                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Category / gateway:</span>
                                  <p className="font-bold text-slate-700"><span className="text-[9px] uppercase font-black bg-slate-200/60 px-1.5 py-0.5 rounded mr-1 inline-block text-slate-600">{d.type}</span> {d.method}</p>
                                </div>
                                <div className="col-span-2">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-1">Transaction Ref:</span>
                                  <p className="font-mono text-slate-600 break-all">{d.trxId}</p>
                                </div>
                              </div>

                              <div className="flex justify-between items-center pt-1">
                                <span className="text-[10px] text-slate-400 font-extrabold">{new Date(d.createdAt).toLocaleDateString()}</span>
                                <div>
                                  {d.status === 'PENDING' ? (
                                    <button
                                      disabled={loadingIds.has(`don-${d.id}`)}
                                      onClick={() => handleVerifyDonation(d.id, 'APPROVED')}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest disabled:opacity-50 cursor-pointer"
                                    >
                                      {language === 'ur' ? 'تصدیق کریں' : 'Verify'}
                                    </button>
                                  ) : (
                                    <button
                                      disabled={loadingIds.has(`don-${d.id}`)}
                                      onClick={() => handleVerifyDonation(d.id, 'PENDING')}
                                      className="text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 cursor-pointer"
                                    >
                                      {language === 'ur' ? 'ریووک کریں' : 'Revoke'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer language={language} />
    </div>
  );
}
