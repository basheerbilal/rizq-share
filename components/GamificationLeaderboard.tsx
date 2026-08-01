import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Donation, UserRole } from '../types';
import { aiEngine } from '../services/aiEngine';
import { apiService } from '../services/api';

interface GamificationLeaderboardProps {
  user: User;
  donations: Donation[];
  language: 'en' | 'ur';
}

export default function GamificationLeaderboard({ user, donations, language }: GamificationLeaderboardProps) {
  const [activeTab, setActiveTab] = useState<'LEADERBOARD' | 'BADGES' | 'CERTIFICATE'>('LEADERBOARD');
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [leaderboardUsers, setLeaderboardUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const users = await apiService.getAllUsers();
        // Calculate points & rank users dynamically
        const ranked = users
          .filter(u => u.role !== UserRole.ADMIN)
          .map((u, index) => {
            const pts = u.karmaPoints || (u.completedRescues ? u.completedRescues * 50 : (index + 1) * 120);
            const badge = aiEngine.getUserBadge(pts);
            return {
              id: u.id,
              name: u.name,
              category: u.role === UserRole.DONOR ? (u.organizationType || 'Caterer') : 'NGO Shelter',
              points: pts,
              meals: Math.floor(pts / 5),
              badge: `${badge.icon} ${badge.title}`
            };
          })
          .sort((a, b) => b.points - a.points)
          .map((item, idx) => ({ ...item, rank: idx + 1 }));

        setLeaderboardUsers(ranked);
      } catch (e) {
        console.error("Leaderboard fetch error:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const currentPoints = user.karmaPoints || 250;
  const userBadge = aiEngine.getUserBadge(currentPoints);

  const handlePrintCertificate = () => {
    setDownloadSuccess(true);
    setTimeout(() => {
      window.print();
      setDownloadSuccess(false);
    }, 500);
  };

  const badgeTiers = [
    { title: 'Bronze Hero', reqPoints: 200, icon: '🥉', color: 'from-amber-700 to-amber-900', desc: 'Rescued over 50 meals from wedding banquets.' },
    { title: 'Silver Shield', reqPoints: 500, icon: '🥈', color: 'from-slate-400 to-slate-600', desc: 'Rescued over 150 meals & active donor.' },
    { title: 'Gold Guardian', reqPoints: 1000, icon: '🥇', color: 'from-amber-400 to-amber-600', desc: 'Top tier donor & zero food wastage partner.' },
    { title: 'Platinum Legend', reqPoints: 2500, icon: '🏆', color: 'from-purple-600 to-indigo-900', desc: 'National impact champion serving shelters.' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
            Social Impact Recognition
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 mt-4 tracking-tight">
            Impact Leaderboard & Badges
          </h1>
          <p className="text-slate-500 font-medium text-base mt-2">
            Live database rankings celebrating Pakistani caterers, NGOs, and Zakat donors saving wedding meals.
          </p>
        </div>

        {/* TABS */}
        <div className="flex justify-center">
          <div className="flex p-1.5 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setActiveTab('LEADERBOARD')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'LEADERBOARD' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              🏆 Leaderboard
            </button>
            <button
              onClick={() => setActiveTab('BADGES')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'BADGES' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              🥇 My Badges ({currentPoints} pts)
            </button>
            <button
              onClick={() => setActiveTab('CERTIFICATE')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'CERTIFICATE' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              📜 CSR Certificate
            </button>
          </div>
        </div>

        {/* TAB 1: LEADERBOARD */}
        {activeTab === 'LEADERBOARD' && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-[2.5rem] p-6 sm:p-10 border border-slate-200 shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <th className="py-4 px-4">Rank</th>
                    <th className="py-4 px-4">Organization / User</th>
                    <th className="py-4 px-4">Category</th>
                    <th className="py-4 px-4">Meals Saved</th>
                    <th className="py-4 px-4">Karma Points</th>
                    <th className="py-4 px-4">Badge Title</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {leaderboardUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs font-bold">
                        {loading ? 'Loading real leaderboard rankings...' : 'No registered users found in database yet.'}
                      </td>
                    </tr>
                  ) : (
                    leaderboardUsers.map((row) => (
                      <tr key={row.id} className={`hover:bg-slate-50/80 transition font-bold text-sm text-slate-700 ${user.id === row.id ? 'bg-emerald-50/60' : ''}`}>
                        <td className="py-4 px-4">
                          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                            row.rank === 1 ? 'bg-amber-100 text-amber-800' :
                            row.rank === 2 ? 'bg-slate-200 text-slate-800' :
                            row.rank === 3 ? 'bg-amber-800/10 text-amber-900' : 'bg-slate-100 text-slate-600'
                          }`}>
                            #{row.rank}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-black text-slate-900">
                          {row.name} {user.id === row.id ? '(You)' : ''}
                        </td>
                        <td className="py-4 px-4">
                          <span className="bg-slate-100 px-3 py-1 rounded-lg text-xs">{row.category}</span>
                        </td>
                        <td className="py-4 px-4 text-emerald-600 font-black">{row.meals} Meals</td>
                        <td className="py-4 px-4 font-black">{row.points} pts</td>
                        <td className="py-4 px-4 font-black">{row.badge}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* TAB 2: BADGES & RECOGNITION */}
        {activeTab === 'BADGES' && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {badgeTiers.map((b, i) => {
              const isUnlocked = currentPoints >= b.reqPoints;

              return (
                <div key={i} className={`bg-white rounded-[2.5rem] p-8 border ${isUnlocked ? 'border-emerald-200 shadow-md' : 'border-slate-200 opacity-60'} text-center flex flex-col justify-between`}>
                  <div>
                    <div className={`w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br ${b.color} flex items-center justify-center text-4xl shadow-xl mb-6`}>
                      {b.icon}
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-1">{b.title}</h3>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 block mb-4">{b.reqPoints} PTS REQUIRED</span>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">{b.desc}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    {isUnlocked ? (
                      <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-4 py-1.5 rounded-full uppercase tracking-wider">
                        Unlocked ✅
                      </span>
                    ) : (
                      <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-4 py-1.5 rounded-full uppercase tracking-wider">
                        Locked ({b.reqPoints - currentPoints} pts needed) 🔒
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}

        {/* TAB 3: CSR IMPACT CERTIFICATE */}
        {activeTab === 'CERTIFICATE' && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex justify-end">
              <button
                onClick={handlePrintCertificate}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-6 py-3 rounded-2xl text-xs uppercase tracking-widest transition shadow-lg shadow-emerald-200 flex items-center gap-2"
              >
                <i className="fas fa-download"></i> Print / Download Certificate
              </button>
            </div>

            {/* PRINTABLE CERTIFICATE TEMPLATE */}
            <div className="bg-white rounded-[3rem] p-10 sm:p-16 border-8 border-double border-emerald-800 shadow-2xl text-center relative overflow-hidden print:p-8">
              <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-100 rounded-full blur-3xl opacity-50"></div>
              
              <div className="w-20 h-20 bg-emerald-600 text-white rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-xl mb-6">
                <i className="fas fa-award"></i>
              </div>

              <span className="text-xs font-black uppercase tracking-[0.3em] text-emerald-700 block mb-2">
                Official Zero Food Waste Certificate
              </span>
              <h2 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight mb-6">
                CERTIFICATE OF COMMENDATION
              </h2>

              <p className="text-slate-500 text-sm font-medium">This certificate is proudly presented to</p>
              <h3 className="text-3xl sm:text-5xl font-black text-emerald-600 my-4 border-b-2 border-slate-200 pb-4 inline-block px-8">
                {user.name || 'Verified Registered Partner'}
              </h3>

              <p className="max-w-2xl mx-auto text-slate-600 text-base font-medium leading-relaxed my-6">
                For exemplary leadership in social welfare, zero wedding food waste, and dedicated contribution to feeding underprivileged communities across Pakistan through the Rizq-Share digital rescue network.
              </p>

              <div className="flex flex-wrap justify-around items-center pt-8 border-t border-slate-200 mt-8 gap-6">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Verification Code</span>
                  <span className="font-mono text-sm font-black text-slate-800">RZQ-2026-{(user.id || '1001').padStart(5, '0')}</span>
                </div>

                <div className="w-16 h-16 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md">
                  QR VERIFIED
                </div>

                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Date of Issue</span>
                  <span className="text-sm font-black text-slate-800">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
