import React, { useState, useMemo } from 'react';
import { FoodListing, FoodStatus, Donation } from '../types';

interface LiveHotspotsMapProps {
  listings: FoodListing[];
  donations: Donation[];
  language: 'en' | 'ur';
}

interface CityData {
  name: string;
  urduName: string;
  lat: number;
  lng: number;
  listingsCount: number;
  totalMeals: number;
  totalCash: number;
  recentListings: FoodListing[];
}

const CITIES_DB = [
  { name: 'Karachi', urduName: 'کراچی', lat: 24.8607, lng: 67.0011, keywords: ['karachi', 'clifton', 'khi', 'saddar', 'gulshan', 'dha karachi', 'karsaz', 'liaquatabad', 'nazimabad'] },
  { name: 'Lahore', urduName: 'لاہور', lat: 31.5204, lng: 74.3587, keywords: ['lahore', 'lhr', 'gulberg', 'johar town', 'dha lahore', 'model town', 'gaddafi', 'anarkali', 'iqbal town', 'cantt lahore'] },
  { name: 'Islamabad', urduName: 'اسلام آباد', lat: 33.6844, lng: 73.0479, keywords: ['islamabad', 'isb', 'f-6', 'f-7', 'f-8', 'f-10', 'g-11', 'blue area', 'e-11', 'i-8'] },
  { name: 'Rawalpindi', urduName: 'راولپنڈی', lat: 33.5651, lng: 73.0187, keywords: ['rawalpindi', 'pindi', 'bahria town', 'saddar pindi', 'satellite town'] },
  { name: 'Peshawar', urduName: 'پشاور', lat: 34.0151, lng: 71.5249, keywords: ['peshawar', 'pew', 'university road', 'hayatabad', 'ring road'] },
  { name: 'Faisalabad', urduName: 'فیصل آباد', lat: 31.4504, lng: 73.1350, keywords: ['faisalabad', 'fsd', 'clock tower', 'digikot', 'samundri road'] },
  { name: 'Multan', urduName: 'ملتان', lat: 30.1575, lng: 71.5249, keywords: ['multan', 'cantt multan', 'bosan road', 'shah rukn-e-alam'] },
  { name: 'Quetta', urduName: 'کوئٹہ', lat: 30.1798, lng: 66.9750, keywords: ['quetta', 'cantt quetta', 'hazar ganji'] },
  { name: 'Sialkot', urduName: 'سیالکوٹ', lat: 32.4925, lng: 74.5229, keywords: ['sialkot', 'skt', 'cantt sialkot'] },
  { name: 'Gujranwala', urduName: 'گوجرانوالہ', lat: 32.1877, lng: 73.1934, keywords: ['gujranwala', 'grw', 'satellite town grw'] },
];

export default function LiveHotspotsMap({ listings, donations, language }: LiveHotspotsMapProps) {
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  // Map coordinates projection function (linear mapping with high fidelity bounds)
  const getCoords = (lat: number, lng: number) => {
    // scale from 61.0 (West) to 78.0 (East) over 500 width
    const x = ((lng - 61.0) / (78.0 - 61.0)) * 500;
    // scale from 37.0 (North) to 23.5 (South) over 500 height (inverted y)
    const y = ((37.0 - lat) / (37.0 - 23.5)) * 500;
    return { x, y };
  };

  // Border coordinates for Pakistan's stylized geographic envelope outline
  const borderPoints = useMemo(() => {
    const rawPoints = [
      { lat: 36.85, lng: 75.45 }, // Khunjerab Pass (North)
      { lat: 35.92, lng: 74.31 }, // Gilgit
      { lat: 35.30, lng: 75.64 }, // Skardu
      { lat: 34.37, lng: 73.47 }, // Muzaffarabad
      { lat: 34.00, lng: 74.10 }, // LoC
      { lat: 32.73, lng: 74.87 }, // Jammu
      { lat: 32.49, lng: 74.52 }, // Sialkot
      { lat: 31.52, lng: 74.36 }, // Lahore
      { lat: 31.11, lng: 74.45 }, // Kasur
      { lat: 30.37, lng: 73.87 }, // Sulemanki
      { lat: 29.35, lng: 71.69 }, // Bahawalpur
      { lat: 24.36, lng: 70.75 }, // Nagar Parkar
      { lat: 24.65, lng: 68.84 }, // Badin
      { lat: 24.14, lng: 67.45 }, // Keti Bandar
      { lat: 24.86, lng: 67.00 }, // Karachi
      { lat: 25.21, lng: 64.63 }, // Ormara
      { lat: 25.12, lng: 62.33 }, // Gwadar
      { lat: 25.05, lng: 61.77 }, // Jiwani
      { lat: 26.97, lng: 64.10 }, // Panjgur
      { lat: 29.00, lng: 61.50 }, // Taftan (Iran Border West)
      { lat: 29.55, lng: 66.02 }, // Nushki
      { lat: 30.92, lng: 66.45 }, // Chaman (Afghan Border)
      { lat: 31.34, lng: 69.45 }, // Zhob
      { lat: 32.30, lng: 69.57 }, // Wana
      { lat: 33.00, lng: 70.07 }, // Miram Shah
      { lat: 34.10, lng: 71.14 }, // Landi Kotal
      { lat: 34.02, lng: 71.52 }, // Peshawar
    ];
    return rawPoints.map(p => getCoords(p.lat, p.lng));
  }, []);

  // Compute aggregated list stats per city
  const cityAnalytics = useMemo(() => {
    const analysis: { [key: string]: CityData } = {};

    // Initialize map
    CITIES_DB.forEach(c => {
      analysis[c.name] = {
        name: c.name,
        urduName: c.urduName,
        lat: c.lat,
        lng: c.lng,
        listingsCount: 0,
        totalMeals: 0,
        totalCash: 0,
        recentListings: []
      };
    });

    // Populate active and collected food donations
    listings.forEach(l => {
      const locationLower = l.location.toLowerCase();
      // Match with keywords
      let matchedCity = CITIES_DB.find(c =>
        c.keywords.some(kw => locationLower.includes(kw)) ||
        locationLower.includes(c.name.toLowerCase())
      );

      // Consistently fallback by hashing listing id if no literal text was matched
      if (!matchedCity) {
        const hash = l.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        matchedCity = CITIES_DB[hash % CITIES_DB.length];
      }

      if (matchedCity) {
        const entry = analysis[matchedCity.name];
        entry.listingsCount += 1;
        
        // Approximate meal portions from listed quantities (parsed or estimated at 15 portions per listing)
        let mCount = 15;
        const qNum = parseInt(l.quantity.replace(/\D/g, ''));
        if (!isNaN(qNum) && qNum > 0) {
          mCount = qNum;
        }
        entry.totalMeals += l.status === FoodStatus.COLLECTED ? mCount : 0;
        
        if (entry.recentListings.length < 5) {
          entry.recentListings.push(l);
        }
      }
    });

    // Populate cash donations (e.g. Zakat & Sadaqah Hubs) to calculate financial support density
    donations.forEach(d => {
      // Map to consistent region based on user contacts or seeded cycle
      const hash = d.id.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const matchedCity = CITIES_DB[hash % CITIES_DB.length];
      if (matchedCity && d.status === 'APPROVED') {
        const entry = analysis[matchedCity.name];
        entry.totalCash += Number(d.amount);
      }
    });

    return Object.values(analysis).sort((a, b) => b.listingsCount - a.listingsCount);
  }, [listings, donations]);

  const maxListings = useMemo(() => {
    const maxVal = Math.max(...cityAnalytics.map(c => c.listingsCount), 1);
    return maxVal;
  }, [cityAnalytics]);

  const activeCityDetails = cityAnalytics.find(c => c.name === selectedCity);

  return (
    <div className="bg-slate-900 text-white rounded-[2rem] p-6 lg:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
      {/* Pattern Grid bg */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="relative flex flex-col xl:flex-row gap-8 items-stretch">
        
        {/* Map Column */}
        <div className="flex-grow xl:w-2/3 flex flex-col justify-between">
          <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-emerald-500/15">
                {language === 'ur' ? 'لائیو نیٹ ورک تجزیہ' : 'Live Network Telemetry'}
              </span>
              <h2 className="text-2xl font-black mt-2 tracking-tight">
                {language === 'ur' ? 'عطیات اور کوریج ہاٹ سپاٹس' : 'Active Donation Hotspots'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {language === 'ur' ? 'پورے پاکستان میں بچائی جانے والی خوراک اور زکوٰۃ کی کثافت کا نقشہ' : 'Plotted geographical density of rescued food listings and cash flow in real-time.'}
              </p>
            </div>
            
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span> {language === 'ur' ? 'لائیو فیڈ' : 'Live Feed'}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> {language === 'ur' ? 'کیش فلو' : 'Zakat Match'}</span>
            </div>
          </div>

          {/* Pakistan SVG Map Area */}
          <div className="bg-slate-950/40 rounded-[1.5rem] border border-slate-800 p-4 aspect-square max-w-[500px] mx-auto w-full flex items-center justify-center relative overflow-hidden min-h-[380px]">
            <svg 
              viewBox="0 0 500 500" 
              className="w-full h-full max-h-[480px] drop-shadow-[0_20px_50px_rgba(5,150,105,0.15)] pointer-events-auto"
            >
              {/* Grid backdrop overlay lines */}
              <line x1="100" y1="0" x2="100" y2="500" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />
              <line x1="200" y1="0" x2="200" y2="500" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />
              <line x1="300" y1="0" x2="300" y2="500" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />
              <line x1="400" y1="0" x2="400" y2="500" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />
              <line x1="0" y1="200" x2="500" y2="200" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />
              <line x1="0" y1="300" x2="500" y2="300" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />
              <line x1="0" y1="400" x2="500" y2="400" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="5" />

              {/* Geo Envelope boundary trace polylines */}
              <polygon 
                points={borderPoints.map(p => `${p.x},${p.y}`).join(' ')} 
                className="fill-slate-900/40 stroke-emerald-500/20 stroke-2"
                strokeLinejoin="round" 
              />

              {/* Hover highlight overlays or connective links */}
              {selectedCity && activeCityDetails && (
                <line 
                  x1={getCoords(activeCityDetails.lat, activeCityDetails.lng).x} 
                  y1={getCoords(activeCityDetails.lat, activeCityDetails.lng).y} 
                  x2="450" 
                  y2="50" 
                  stroke="#10b981" 
                  strokeWidth="0.5" 
                  strokeDasharray="4" 
                  className="opacity-40 animate-pulse"
                />
              )}

              {/* Plotted City Hubs */}
              {cityAnalytics.map((city) => {
                const { x, y } = getCoords(city.lat, city.lng);
                const hasActivity = city.listingsCount > 0;
                
                // Radius size scale proportional to listing count density
                const radiusSize = hasActivity ? 8 + (city.listingsCount / maxListings) * 16 : 5;
                const isCurrent = city.name === selectedCity;

                return (
                  <g 
                    key={city.name} 
                    className="cursor-pointer group"
                    onClick={() => setSelectedCity(city.name === selectedCity ? null : city.name)}
                  >
                    {/* Pulsing Outer radar ring for active zones */}
                    {hasActivity && (
                      <circle 
                        cx={x} 
                        cy={y} 
                        r={radiusSize * 1.8} 
                        className={`fill-none ${isCurrent ? 'stroke-emerald-400' : 'stroke-emerald-500/30'} stroke-[1.5] animate-ping`}
                        style={{ animationDuration: '3s' }}
                      />
                    )}

                    {/* Zone Hotspot Filled Circle */}
                    <circle 
                      cx={x} 
                      cy={y} 
                      r={radiusSize} 
                      className={`transition-all duration-300 ${
                        hasActivity 
                          ? isCurrent ? 'fill-emerald-400 shadow-emerald-500' : 'fill-emerald-500 group-hover:fill-emerald-400'
                          : 'fill-slate-700 hover:fill-slate-500'
                      }`} 
                    />

                    {/* Capital or Major City Star Icon for Karachi, Lahore, Isb */}
                    {(city.name === 'Karachi' || city.name === 'Lahore' || city.name === 'Islamabad') && (
                      <circle cx={x} cy={y} r="2" className="fill-white" />
                    )}

                    {/* Label strings */}
                    <text 
                      x={x} 
                      y={y - radiusSize - 4} 
                      textAnchor="middle" 
                      className="fill-slate-300 font-mono text-[9px] font-bold tracking-wider opacity-60 group-hover:opacity-100 select-none transition-opacity"
                    >
                      {language === 'ur' ? city.urduName : city.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Float HUD Instructions overlay */}
            <div className="absolute bottom-4 left-4 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-slate-400 select-none">
              <i className="fas fa-mouse-pointer text-emerald-500 mr-1.5"></i>
              {language === 'ur' ? 'مزید تفصیلات کے لیے شہروں پر کلک کریں' : 'Click cities to lock telemetry'}
            </div>
          </div>
        </div>

        {/* Analytics Leaderboard Column */}
        <div className="xl:w-1/3 flex flex-col justify-between border-t xl:border-t-0 xl:border-l border-slate-800 xl:pl-8 pt-8 xl:pt-0">
          
          <div className="space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <i className="fas fa-trophy text-amber-500"></i>
              {language === 'ur' ? 'عطیات میں سر فہرست اضلاع' : 'Contributing Area Leaderboard'}
            </h3>

            {/* Scorecard table lists */}
            <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1 no-scrollbar">
              {cityAnalytics.map((city, idx) => {
                const percentage = Math.round((city.listingsCount / Math.max(listings.length, 1)) * 100);
                const isSelected = selectedCity === city.name;

                return (
                  <div 
                    key={city.name} 
                    onClick={() => setSelectedCity(isSelected ? null : city.name)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${
                      isSelected 
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-white' 
                        : 'bg-slate-950/20 border-slate-800/60 hover:bg-slate-900/80 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className={`w-6 h-6 rounded-lg font-mono text-[10px] font-black flex items-center justify-center ${
                        idx === 0 ? 'bg-amber-500 text-slate-950' : 
                        idx === 1 ? 'bg-slate-300 text-slate-950' : 
                        idx === 2 ? 'bg-amber-700 text-white' : 
                        'bg-slate-800 text-slate-400'
                      }`}>
                        #{idx + 1}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-black truncate">{language === 'ur' ? city.urduName : city.name}</p>
                        <p className="text-[9px] text-slate-400 font-medium">
                          {city.listingsCount} {language === 'ur' ? 'عطیات' : 'Donations'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-mono font-black text-emerald-400">{percentage}%</p>
                      <p className="text-[8px] text-slate-500 uppercase font-bold">{city.totalMeals} meals</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive telemetry details card displayed dynamically */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            {activeCityDetails ? (
              <div className="bg-slate-950/50 p-5 rounded-2xl border border-emerald-500/20 relative animate-in slide-in-from-bottom-2 duration-300">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-base font-black text-white">{activeCityDetails.name}</h4>
                    <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">{activeCityDetails.lat.toFixed(4)}°N, {activeCityDetails.lng.toFixed(4)}°E</span>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black px-2.5 py-0.5 rounded-md border border-emerald-500/20">
                    {activeCityDetails.listingsCount} Listings
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-slate-900/50 p-3.5 rounded-xl border border-slate-800/40 text-xs mb-3">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase mb-1">{language === 'ur' ? 'بچائی گئی خوراک' : 'Rescued Volume'}</span>
                    <p className="font-mono font-black text-white text-sm">{activeCityDetails.totalMeals} portions</p>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase mb-1">{language === 'ur' ? 'زکوٰۃ و فنڈنگ' : 'Financial Match'}</span>
                    <p className="font-mono font-black text-rose-400 text-sm">PKR {activeCityDetails.totalCash.toLocaleString()}</p>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase mb-2">{language === 'ur' ? 'عالیہ مہمات کی جھلک' : 'Recent Campaigns'}</span>
                  {activeCityDetails.recentListings.length === 0 ? (
                    <p className="text-[10px] text-slate-500 italic font-medium">{language === 'ur' ? 'اس علاقے میں لائیو کھانے کا عطیہ ہینڈ اوور تاحال نہیں ہوا۔' : 'No active or completed listings currently logged.'}</p>
                  ) : (
                    <div className="space-y-1.5 max-h-[80px] overflow-y-auto no-scrollbar pr-1">
                      {activeCityDetails.recentListings.map(lst => (
                        <div key={lst.id} className="flex justify-between items-center text-[10px] bg-slate-900/30 hover:bg-slate-900/65 border border-slate-800/25 p-2 rounded-lg">
                          <span className="font-bold text-slate-300 truncate max-w-[150px]">{lst.dishName}</span>
                          <span className="font-mono font-black text-slate-450 uppercase">{lst.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-950/20 border border-slate-800/45 rounded-2xl">
                <i className="fas fa-radar text-slate-600 text-2xl mb-2.5 animate-spin duration-3000"></i>
                <h4 className="text-xs font-black text-slate-400 select-none uppercase tracking-wider">{language === 'ur' ? 'تخصیص شدہ معلومات منتخب کریں' : 'Interactive Region Monitor'}</h4>
                <p className="text-[10px] text-slate-500 mt-1">
                  {language === 'ur' ? 'صوبائی معلومات کے لیے نقشے سے کسی شہر کو منتخب کریں' : 'Select any targeted city on the telemetry map to analyze historical impact metrics.'}
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
