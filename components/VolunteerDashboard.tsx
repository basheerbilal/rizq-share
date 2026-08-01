import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FoodListing, FoodStatus, User } from '../types';
import { aiEngine } from '../services/aiEngine';
import DirectChat from './DirectChat';

interface VolunteerDashboardProps {
  user: User;
  listings: FoodListing[];
  onUpdateStatus: (listingId: string, newStatus: FoodStatus) => void;
  language: 'en' | 'ur';
}

export default function VolunteerDashboard({ user, listings, onUpdateStatus, language }: VolunteerDashboardProps) {
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'MY_ASSIGNED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeListingForQr, setActiveListingForQr] = useState<FoodListing | null>(null);
  const [chatListing, setChatListing] = useState<FoodListing | null>(null);
  const [scannedOtp, setScannedOtp] = useState('');

  const activeDeliveries = listings.filter(l => 
    l.status === FoodStatus.PENDING ||
    l.status === FoodStatus.CLAIMED || 
    l.status === FoodStatus.VOLUNTEER_ASSIGNED || 
    l.status === FoodStatus.PICKUP_STARTED
  );

  const filteredListings = activeDeliveries.filter(item => {
    if (selectedFilter === 'MY_ASSIGNED') {
      return item.volunteerId === user.id;
    }
    const query = searchQuery.toLowerCase();
    return item.dishName.toLowerCase().includes(query) || item.location.toLowerCase().includes(query);
  });

  const handleStartPickup = (item: FoodListing) => {
    onUpdateStatus(item.id, FoodStatus.PICKUP_STARTED);
  };

  const handleCompleteDelivery = (item: FoodListing) => {
    onUpdateStatus(item.id, FoodStatus.DELIVERED);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* HERO BANNER */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-900 via-slate-900 to-emerald-900 rounded-[2.5rem] p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden"
        >
          <div className="relative z-10 max-w-2xl">
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 inline-block">
              Rizq Logistics Dispatch
            </span>
            <h1 className="text-3xl sm:text-5xl font-black mb-4 tracking-tight">
              Volunteer Delivery Portal
            </h1>
            <p className="text-slate-300 font-medium text-sm sm:text-base leading-relaxed">
              Bridge the distance between surplus wedding caterers and shelters. Track routes, update live statuses, and perform verified QR code handovers.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10">
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block">Active Tasks</span>
                <span className="text-2xl font-black">{activeDeliveries.length}</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10">
                <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block">Karma Rank</span>
                <span className="text-2xl font-black">Gold Hero 🥇</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* SEARCH & FILTERS */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex p-1.5 bg-white rounded-2xl border border-slate-200 shadow-sm w-full sm:w-auto">
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${selectedFilter === 'ALL' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
            >
              All Available Handovers ({activeDeliveries.length})
            </button>
            <button
              onClick={() => setSelectedFilter('MY_ASSIGNED')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${selectedFilter === 'MY_ASSIGNED' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
            >
              My Active Routes
            </button>
          </div>

          <div className="relative w-full sm:w-80">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="text"
              placeholder="Search dishes or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-slate-100 transition-all"
            />
          </div>
        </div>

        {/* LISTINGS GRID */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.length === 0 ? (
            <div className="col-span-full bg-white p-12 rounded-[2.5rem] text-center border border-slate-200 shadow-sm">
              <i className="fas fa-route text-4xl text-slate-300 mb-4 block"></i>
              <p className="font-black text-slate-700 text-lg">No Active Volunteer Tasks</p>
              <p className="text-slate-400 text-xs font-medium mt-1">All current food rescues have been completed or claimed!</p>
            </div>
          ) : (
            filteredListings.map(item => {
              const freshness = aiEngine.predictFreshness(item.dishName, item.cookedHoursAgo || 2);
              
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -4 }}
                  className="bg-white rounded-[2rem] p-6 border border-slate-200/80 shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 block">Food Rescue Task</span>
                        <h3 className="text-xl font-black text-slate-900">{item.dishName}</h3>
                      </div>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                        item.status === FoodStatus.PICKUP_STARTED ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="space-y-2 mb-6">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                        <i className="fas fa-weight-hanging text-slate-400 w-4"></i>
                        <span>Quantity: {item.quantity}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                        <i className="fas fa-map-marker-alt text-slate-400 w-4"></i>
                        <span>Pickup: {item.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                        <i className="fas fa-clock text-slate-400 w-4"></i>
                        <span>Deadline: {item.lastPickupTime}</span>
                      </div>
                    </div>

                    {/* AI FRESHNESS INDICATOR */}
                    <div className="p-4 rounded-2xl mb-6" style={{ backgroundColor: freshness.badgeBg }}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: freshness.color }}>
                          AI Freshness Rating
                        </span>
                        <span className="text-xs font-black" style={{ color: freshness.color }}>
                          {freshness.score}% ({freshness.label})
                        </span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-600">{freshness.aiAdvice}</p>
                    </div>
                  </div>

                  {/* ROUTE & ACTIONS */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <a
                      href={`https://maps.google.com/maps?q=${encodeURIComponent(item.location)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition"
                    >
                      <i className="fas fa-directions text-emerald-600"></i> Open Maps Route
                    </a>

                    <button
                      onClick={() => setChatListing(item)}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition shadow-md shadow-blue-100 cursor-pointer"
                    >
                      <i className="fas fa-comments"></i> 💬 Open Live Chat
                    </button>

                    {item.status !== FoodStatus.PICKUP_STARTED ? (
                      <button
                        onClick={() => handleStartPickup(item)}
                        className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md shadow-amber-200"
                      >
                        Start Pickup Route 🚚
                      </button>
                    ) : (
                      <button
                        onClick={() => handleCompleteDelivery(item)}
                        className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md shadow-emerald-200"
                      >
                        Mark Delivered & Verify OTP ✅
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {chatListing && (
        <DirectChat
          currentUser={user}
          activeListing={chatListing}
          onClose={() => setChatListing(null)}
        />
      )}
    </div>
  );
}
