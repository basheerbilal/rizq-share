import React, { useMemo } from 'react';
import { User, FoodListing, FoodStatus, UserRole } from '../types';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface UserImpactChartProps {
  user: User;
  listings: FoodListing[];
  language: 'en' | 'ur';
}

const LOCAL_T = {
  en: {
    title: "Your Impact Footprint",
    sub: "Real-time analytics showing how much wedding surplus you have successfully rescued from getting wasted in Pakistan's urban centers.",
    cumulativeTitle: "Cumulative Food Saved Over Time",
    portionsSaved: "Total Portions Saved",
    portionsUnit: "Servings",
    rescuesCount: "Verified Rescues",
    weeklyGoal: "Weekly Target Progression",
    weeklyGoalDesc: "Aiming to maintain 150+ portion transfers weekly to optimize food rescue.",
    goalCompleted: "Weekly Target Exceeded! 🎉",
    goalOutstanding: "Portions remaining for weekly goal",
    latestImpact: "Recent Life Saving Landmarks",
    emptyImpact: "No items completely rescued yet. Match listings and complete secure OTP verifications to start mapping your impact!",
    timelineLabel: "Date Range",
    cumulativeLabel: "Cumulative Portions Saved",
    singleRescueLabel: "Portions Added",
    dishLabel: "Dish",
    impactTitleStat: "Portions Shared",
    rescuesCompletedStat: "Verified Pickups"
  },
  ur: {
    title: "آپ کے اثرات کا نقشہ",
    sub: "شادی بیاہ کے اضافی کھانے کو ضائع ہونے سے بچانے اور ضرورت مندوں تک بحفاظت پہنچانے کے اعدادوشمار۔",
    cumulativeTitle: "وقت کے ساتھ ساتھ بچایا گیا مجموعی کھانا",
    portionsSaved: "کل محفوظ کردہ حصے (کھانے)",
    portionsUnit: "سرونگز",
    rescuesCount: "کامیاب مہمات",
    weeklyGoal: "ہفتہ وار ہدف کی صورتحال",
    weeklyGoalDesc: "ہفتہ وار کم از کم 150 حصوں کی کامیاب منتقلی کا ٹارگٹ تاکہ ضیاع کم سے کم ہو۔",
    goalCompleted: "ہفتہ وار ہدف کامیابی سے مکمل! 🎉",
    goalOutstanding: "ہفتہ وار ہدف کیلئے درکار مزید کھانا",
    latestImpact: "مستحقین تک پہنچائی گئی تازہ ترین خوراک",
    emptyImpact: "ابھی تک کوئی بچایا ہوا کھانا موجود نہیں ہے۔ اپ لوڈ کردہ کھانا کامیابی سے وصول ہونے پر یہاں گراف ظاہر ہوگا!",
    timelineLabel: "تاریخ",
    cumulativeLabel: "مجموعی محفوظ حصے",
    singleRescueLabel: "شامل کردہ حصے",
    dishLabel: "ڈش کا نام",
    impactTitleStat: "بچایا گیا کھانا",
    rescuesCompletedStat: "کامیاب منتقلی"
  }
};

export default function UserImpactChart({ user, listings, language }: UserImpactChartProps) {
  const currentT = language === 'ur' ? LOCAL_T.ur : LOCAL_T.en;

  // Filter listings based on user role and whether they are collected/rescued
  const userListings = useMemo(() => {
    return listings.filter(l => {
      const isCollected = l.status === FoodStatus.COLLECTED;
      if (user.role === UserRole.DONOR) {
        return l.donorId === user.id && isCollected;
      } else if (user.role === UserRole.RECEIVER) {
        return l.claimedBy === user.id && isCollected;
      }
      return false;
    });
  }, [listings, user]);

  // Parse portion count from quantity string robustly (e.g. "50 servings", "40-50 portions" => 50)
  const parseQuantityToPortions = (qtyStr: string): number => {
    const digits = qtyStr.match(/\d+/g);
    if (digits && digits.length > 0) {
      const val = parseInt(digits[0], 10);
      return isNaN(val) ? 40 : val;
    }
    return 40; // Default fallback serving size per list
  };

  // Compile chronological chart data
  const chartData = useMemo(() => {
    const sorted = [...userListings].sort((a, b) => a.createdAt - b.createdAt);
    
    let runningTotal = 0;
    const items = sorted.map((lst) => {
      const portions = parseQuantityToPortions(lst.quantity);
      runningTotal += portions;
      
      const dateObj = new Date(lst.createdAt);
      const formattedDate = dateObj.toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-US', {
        month: 'short',
        day: 'numeric'
      });

      return {
        date: formattedDate,
        portions,
        cumulative: runningTotal,
        dishName: lst.dishName,
        rawTime: lst.createdAt
      };
    });

    if (items.length === 0) {
      // Backfill with starting milestones to let them visualize layout even with zero data
      const welcomeTime = Date.now() - 15 * 24 * 60 * 60 * 1000;
      return [
        {
          date: language === 'ur' ? 'آغازِ سفر' : 'Joined',
          portions: 0,
          cumulative: 0,
          dishName: 'Platform Verification Complete',
          rawTime: welcomeTime
        }
      ];
    } else if (items.length < 3) {
      // Pad with a starting zero baseline 1 week prior to their first event
      const startingPoint = {
        date: language === 'ur' ? 'آغاز' : 'Start',
        portions: 0,
        cumulative: 0,
        dishName: 'Initial Access Activated',
        rawTime: items[0].rawTime - 7 * 24 * 60 * 60 * 1000
      };
      return [startingPoint, ...items];
    }

    return items;
  }, [userListings, language]);

  // Overall impact aggregates
  const totalMealsSaved = useMemo(() => {
    return userListings.reduce((sum, current) => sum + parseQuantityToPortions(current.quantity), 0);
  }, [userListings]);

  const verifiedRescuesCount = userListings.length;

  // Weekly Goal settings (e.g. 150 Portions target)
  const weeklyGoalTarget = 150;
  const isGoalMet = totalMealsSaved >= weeklyGoalTarget;
  const goalProgressPercent = Math.min(100, Math.round((totalMealsSaved / weeklyGoalTarget) * 100));

  // Custom styling for the tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-white shadow-2xl font-sans">
          <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">{data.date}</p>
          <p className="text-sm font-black">{data.dishName}</p>
          <div className="border-t border-white/10 mt-2 pt-2 space-y-1">
            <p className="text-xs text-slate-300 font-bold">
              {currentT.singleRescueLabel}: <span className="text-emerald-300 font-black">+{data.portions}</span>
            </p>
            <p className="text-xs text-slate-300 font-bold">
              {currentT.cumulativeLabel}: <span className="text-emerald-400 font-black">{data.cumulative}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-[1.5rem] sm:rounded-[3rem] border border-slate-100 p-4 sm:p-10 shadow-sm relative overflow-hidden leading-relaxed" id="user-impact-visualization-dashboard">
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-[80px] -translate-y-8 translate-x-12"></div>
      
      {/* Overview header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8 sm:mb-12 relative z-10 border-b border-slate-50 pb-6 sm:pb-8">
        <div>
          <span className="bg-emerald-50 text-emerald-800 text-[9px] sm:text-[10px] font-black uppercase tracking-widest px-3 py-1.5 sm:px-4 sm:py-2 rounded-full inline-flex items-center gap-2 border border-emerald-100/50 mb-3 shadow-[0_1px_2px_rgba(16,185,129,0.05)]">
            <i className="fas fa-chart-line text-[9px] sm:text-[10px]"></i>
            {language === 'ur' ? 'حقیقی اثرات کی ٹریکنگ' : 'Live Social Impact Metrics'}
          </span>
          <h2 className={`text-xl sm:text-3.5xl font-black text-slate-900 tracking-tight ${language === 'ur' ? 'font-urdu' : ''}`}>
            {currentT.title}
          </h2>
          <p className="text-slate-500 font-semibold text-[10px] sm:text-xs mt-1.5 max-w-2xl">
            {currentT.sub}
          </p>
        </div>

        {/* Dynamic score summary */}
        <div className="flex gap-3 sm:gap-4 self-stretch sm:self-auto">
          <div className="bg-emerald-600 text-white p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] px-5 sm:px-8 shadow-xl shadow-emerald-600/10 flex-1 sm:flex-initial text-center md:text-left">
            <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-emerald-200 block mb-1">
              {currentT.impactTitleStat}
            </span>
            <span className="text-xl sm:text-3xl font-black tracking-tight">{totalMealsSaved.toLocaleString()}</span>
            <span className="text-[10px] font-black uppercase text-emerald-100 ml-1 block sm:inline">portions</span>
          </div>

          <div className="bg-slate-950 text-white p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] px-5 sm:px-8 shadow-xl flex-1 sm:flex-initial text-center md:text-left">
            <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 block mb-1">
              {currentT.rescuesCompletedStat}
            </span>
            <span className="text-xl sm:text-3xl font-black tracking-tight">{verifiedRescuesCount}</span>
            <span className="text-[10px] font-black uppercase text-slate-400 ml-1 block sm:inline">rescues</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Recharts Area Frame */}
        <div className="lg:col-span-8 bg-slate-50 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-100 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
              <i className="fas fa-wave-square text-emerald-600"></i>
              {currentT.cumulativeTitle}
            </h3>
          </div>

          <div className="w-full h-80 min-h-[300px] mt-2 relative">
            {userListings.length === 0 && (
              <div className="absolute inset-0 z-10 bg-slate-50/70 backdrop-blur-[1px] flex items-center justify-center p-6 text-center">
                <div className="max-w-md p-6 bg-white rounded-3xl border shadow-sm">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-hand-holding-heart text-lg"></i>
                  </div>
                  <h4 className="font-black text-slate-800 text-sm mb-1">{language === 'ur' ? 'ابھی مہم مکمل نہیں ہوئی' : 'No rescues complete yet'}</h4>
                  <p className="text-xs text-slate-500 font-bold leading-relaxed">{currentT.emptyImpact}</p>
                </div>
              </div>
            )}
            
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="impactGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '900', fontFamily: 'monospace' }}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '900', fontFamily: 'monospace' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="cumulative" 
                  stroke="#10b981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#impactGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Goal Progress Sidebar */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-6">
          
          {/* Weekly goal meter */}
          <div className="bg-slate-900 border border-slate-950 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] text-white flex-1 flex flex-col justify-between relative overflow-hidden shadow-xl shadow-slate-900/10">
            <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/15 rounded-full blur-2xl -translate-y-8 translate-x-8"></div>
            
            <div className="relative z-10 mb-8">
              <span className="text-[8px] font-black uppercase text-emerald-400 tracking-[0.25em] block mb-2">Weekly Objective</span>
              <h3 className="text-lg font-black leading-tight">{currentT.weeklyGoal}</h3>
              <p className="text-slate-400 font-bold text-[11px] mt-1.5 leading-relaxed">{currentT.weeklyGoalDesc}</p>
            </div>

            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-baseline">
                <span className="text-3xl font-black text-white tracking-tight">
                  {totalMealsSaved} <span className="text-xs text-slate-400 font-bold">/ {weeklyGoalTarget}</span>
                </span>
                <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border border-emerald-500/20">
                  {goalProgressPercent}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-white/5 h-4 rounded-full overflow-hidden p-0.5 border border-white/10">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${goalProgressPercent}%` }}
                ></div>
              </div>

              <div className="pt-2 text-[10px] text-slate-400 font-bold flex gap-2 items-center">
                {isGoalMet ? (
                  <span className="text-emerald-400 font-black uppercase leading-none">{currentT.goalCompleted}</span>
                ) : (
                  <>
                    <i className="fas fa-hourglass-half text-emerald-500 animate-spin-slow"></i>
                    <span>
                      {weeklyGoalTarget - totalMealsSaved} {currentT.goalOutstanding}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Mini landmarks chronological box */}
          <div className="bg-white border select-none border-slate-100 p-6 sm:p-8 rounded-[2rem] flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
                {currentT.latestImpact}
              </h3>
              
              <div className="space-y-3.5 max-h-[140px] overflow-y-auto pr-1 no-scrollbar">
                {userListings.length === 0 ? (
                  <p className="text-[11px] text-slate-400 font-bold italic py-2">
                    {language === 'ur' ? 'محفوظ کردہ کھانا یہاں تاریخ وار ظاہر ہوگا۔' : 'Start verifying pickups to record historic milestones.'}
                  </p>
                ) : (
                  [...userListings]
                    .reverse()
                    .slice(0, 3)
                    .map((item, idx) => (
                      <div key={item.id} className="flex gap-3.5 items-start text-xs border-b border-slate-50 last:border-0 pb-3 last:pb-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 text-[10px] shadow-inner font-bold">
                          +{parseQuantityToPortions(item.quantity)}
                        </div>
                        <div className="overflow-hidden flex-grow">
                          <p className="font-black text-slate-800 truncate leading-snug">{item.dishName}</p>
                          <p className="text-[9px] text-slate-400 font-bold mt-0.5">
                            {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {item.location.split(',')[0]}
                          </p>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
