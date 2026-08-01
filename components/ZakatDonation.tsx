import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { Language } from '../translations';
import { apiService } from '../services/api';
import { generateDonationReceiptPDF } from '../services/receipt';

interface ZakatDonationProps {
  language: Language;
}

const LOCAL_T: Record<'en' | 'ur', Record<string, string>> = {
  en: {
    secTitle: "Zakat & Sadaqah Hub",
    secSub: "Purify your wealth with 'Zaya Nahi, Khilayein'. Transform your Zakat into hot nutritious meals for those experiencing extreme hunger in Pakistan.",
    calcTab: "Zakat Calculator",
    sponsorTab: "Sponsor Meal Deliveries",
    fieldCash: "Cash (At Home & Bank)",
    fieldCashHelp: "Enter cash in hand, bank deposits, and cash savings.",
    fieldGold: "Gold Value",
    fieldGoldHelp: "Enter total value of jewelry or gold reserves.",
    fieldSilver: "Silver Value",
    fieldSilverHelp: "Enter total value of silver reserves.",
    fieldInvestments: "Stocks & Investments",
    fieldInvestmentsHelp: "Value of shares, business assets, and rental income.",
    fieldLiabilities: "Deductible Liabilities",
    fieldLiabilitiesHelp: "Enter debts, pending bills, or obligations.",
    nisabTitle: "Silver Nisab Threshold (Base)",
    nisabValue: "PKR 150,000",
    yourAssets: "Total Net Assets",
    zakatIs: "Your Calculated Zakat (2.5%)",
    belowNisab: "Your wealth is below the Silver Nisab threshold (PKR 150,000). Zakat is not mandatory, but optional Sadaqah is always welcome!",
    eligibleNisab: "MashaAllah, your net assets meet the Nisab. Your estimated Zakat is outstanding.",
    donateZakatBtn: "Donate This Zakat Amount",
    p1Title: "Feed a Wedding Salvage Match",
    p1Desc: "Sponsor fuel and safety packs for NGOs to rescue 50 wedding surplus meals.",
    p2Title: "Sponsor Transit Van Fuel",
    p2Desc: "Sponsor cooling crates and logistics to rescue 150 meals daily for a week.",
    p3Title: "Surplus Food Rescue Champion",
    p3Desc: "Cover comprehensive delivery runs, safety testing kits, and distribution for 500+ meals.",
    customPlaceholder: "Or Enter Custom Sadaqah/Zakat (PKR)",
    proceedBtn: "Proceed to Contribution",
    modalTitle: "Secure Zakat & Sadaqah Distribution",
    modalSub: "Your path to transparent, direct, and zero-waste charity.",
    selectMethod: "Select Your Payment Method",
    paymentTitle: "Rizq-Share Pakistan Trust Accounts",
    payUrduInfo: "Note: Ensure you transfer exactly this amount to secure your impact receipt.",
    labelName: "Your Full Name",
    labelEmail: "Your Email Address",
    labelPhone: "Active Phone Number",
    labelTrxId: "Transaction ID / Ref (From Easypaisa/JazzCash)",
    trxPlaceholder: "e.g., 20261103-9582",
    submitTrx: "Confirm Donation & Fetch Receipt",
    cancel: "Cancel",
    successTitle: "JazakAllah Khair!",
    successDesc: "Your submission has been filed. Together, we ensure zero wedding surplus goes to waste. Underprivileged communities appreciate your purifiers of wealth.",
    downloadReceiptBtn: "Download PDF Receipt",
    mealsSalvagedEstimate: "Estimated meals salvaged by your donation:"
  },
  ur: {
    secTitle: "زکوٰۃ اور صدقہ مرکز",
    secSub: "اپنے مال کو پاک کریں۔ زکوٰۃ کو پاکستان کے غریب اور مستحق ترین خاندانوں کے لیے لذیذ اور غذائیت سے بھرپور کھانے کی فراہمی میں بدلیے۔",
    calcTab: "زکوٰۃ کیلکولیٹر",
    sponsorTab: "کھانے کی فراہمی اسپانسر کریں",
    fieldCash: "نقد رقم (گھر اور بینک)",
    fieldCashHelp: "اپنے پاس موجود نقد رقم، بچت اور کرنٹ اکاؤنٹس کے بیلنس درج کریں۔",
    fieldGold: "سونے کی کل مالیت",
    fieldGoldHelp: "سونے یا زیورات کے ذخائر کی موجودہ مارکیٹ ویلیو۔",
    fieldSilver: "چاندی کی کل مالیت",
    fieldSilverHelp: "چاندی کے ذخائر کی موجودہ مارکیٹ ویلیو۔",
    fieldInvestments: "حصص اور سرمایہ کاری",
    fieldInvestmentsHelp: "شیئرز، کاروباری اثاثوں یا کرایے سے حاصل ہونے والی کاروباری آمدنی۔",
    fieldLiabilities: "منہا کرنے والے واجبات",
    fieldLiabilitiesHelp: "قرضے، واجب الادا بلز، یا دیگر مالیاتی ذمہ داریاں درج کریں۔",
    nisabTitle: "چاندی کا نصاب (متبادل)",
    nisabValue: "روپے 150,000",
    yourAssets: "کل خالص اثاثے",
    zakatIs: "آپ کی واجب الادا زکوٰۃ (2.5%)",
    belowNisab: "آپ کی دولت چاندی کے نصاب سے کم ہے۔ زکوٰۃ لازمی نہیں ہے تاہم آپ نفلی صدقہ کر سکتے ہیں!",
    eligibleNisab: "ماشاءاللہ، آپ کے خالص اثاثے نصاب پر پورا اترتے ہیں۔ آپ کی زکوٰۃ کا تخمینہ درج ذیل ہے۔",
    donateZakatBtn: "یہ زکوٰۃ عطیہ کریں",
    p1Title: "ایک شادی بچاؤ مہم اسپانسر کریں",
    p1Desc: "50 مستحقین تک شادی کا اضافی کھانا بحفاظت پہنچانے کے ایندھن کا خرچہ۔",
    p2Title: "ٹرانسپورٹ وین سروس کا ایندھن",
    p2Desc: "ایک ہفتے کے دوران 150 سے زائد وافر کھانے منتقلی کی ترسیل کے اخراجات۔",
    p3Title: "فوڈ ریسکیو چیمپئن اسپانسرشپ",
    p3Desc: "500 سے زائد لقموں کی تصدیق، کولنگ کریٹس اور تقسیم کی مکمل لاجسٹکس سپورٹ۔",
    customPlaceholder: "یا کسٹم رقم درج کریں (روپے)",
    proceedBtn: "عطیہ مکمل کریں",
    modalTitle: "محفوظ زکوٰۃ اور صدقہ منتقلی",
    modalSub: "شفاف اور صفر ضیاع پر مبنی ترسیل کا بہترین ذریعہ۔",
    selectMethod: "ادائیگی کا طریقہ منتخب کریں",
    paymentTitle: "رزق-شیئر پاکستان ٹرسٹ اکاؤنٹس",
    payUrduInfo: "نوٹ: آفیشل رسید حاصل کرنے کے لیے ٹھیک ٹھیک یہی رقم منتقل کریں۔",
    labelName: "آپ کا مکمل نام",
    labelEmail: "ای میل ایڈریس",
    labelPhone: "موبائل نمبر",
    labelTrxId: "ٹرانزیکشن آئی ڈی (ایزی پیسہ یا جاز کیش رسید سے)",
    trxPlaceholder: "مثلاً 20261103-9582",
    submitTrx: "عطیہ کی تصدیق اور رسید حاصل کریں",
    cancel: "منسوخ کریں",
    successTitle: "جزاک اللہ خیراً!",
    successDesc: "آپ کی درخواست موصول ہو چکی ہے۔ شادیوں کا اب کوئی کھانا ضائع نہیں ہوگا۔ مستحقین آپ کے اس جذبے کے لیے شکر گزار ہیں۔",
    downloadReceiptBtn: "پی ڈی ایف رسید ڈاؤن لوڈ کریں",
    mealsSalvagedEstimate: "آپ کے عطیہ سے محفوظ کھانے کا تخمینہ:"
  }
};

export default function ZakatDonation({ language }: ZakatDonationProps) {
  const currentT = language === 'ur' ? LOCAL_T.ur : LOCAL_T.en;

  const [activeTab, setActiveTab] = useState<'calc' | 'preset'>('calc');
  
  // Calculator States
  const [cash, setCash] = useState<number>(0);
  const [gold, setGold] = useState<number>(0);
  const [silver, setSilver] = useState<number>(0);
  const [investments, setInvestments] = useState<number>(0);
  const [liabilities, setLiabilities] = useState<number>(0);

  // Fiqh-e-Jafaria (Shia) States
  const [fiqh, setFiqh] = useState<'hanafi' | 'jafaria'>('hanafi');
  const [shiaTab, setShiaTab] = useState<'khums' | 'zakat'>('khums');
  const [khumsSavings, setKhumsSavings] = useState<number>(0);
  const [shiaGold, setShiaGold] = useState<number>(0);
  const [shiaSilver, setShiaSilver] = useState<number>(0);
  const [shiaCrops, setShiaCrops] = useState<number>(0);
  const [shiaCropsIrrigation, setShiaCropsIrrigation] = useState<'natural' | 'artificial'>('natural');
  const [shiaLivestock, setShiaLivestock] = useState<number>(0);

  // General States
  const [customAmount, setCustomAmount] = useState<string>('');
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [donationSuccess, setDonationSuccess] = useState(false);

  // Form States
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [trxId, setTrxId] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'easypaisa' | 'jazzcash' | 'al-falah' | 'sadapay'>('easypaisa');

  // Interactive Calculations (Hanafi/Sunni)
  const totalAssets = Math.max(0, cash + gold + silver + investments - liabilities);
  const nisabLimit = 150000;
  const isEligible = totalAssets >= nisabLimit;
  const estimatedZakat = isEligible ? Math.round(totalAssets * 0.025) : 0;

  // Interactive Calculations (Jafaria/Shia)
  const estimatedKhums = Math.round(khumsSavings * 0.20);
  const shiaGoldNisab = 345600; // Estimated 15 Mithqal gold coin value
  const shiaSilverNisab = 25000; // Estimated 105 Mithqal silver coin value
  const shiaGoldZakat = shiaGold >= shiaGoldNisab ? Math.round(shiaGold * 0.025) : 0;
  const shiaSilverZakat = shiaSilver >= shiaSilverNisab ? Math.round(shiaSilver * 0.025) : 0;
  const shiaCropsZakat = Math.round(shiaCrops * (shiaCropsIrrigation === 'natural' ? 0.10 : 0.05));
  const estimatedShiaZakat = shiaGoldZakat + shiaSilverZakat + shiaCropsZakat + shiaLivestock;

  // Selected Amount for Payment
  const getDonationAmount = () => {
    if (activeTab === 'calc') {
      if (fiqh === 'jafaria') {
        return shiaTab === 'khums' ? estimatedKhums : estimatedShiaZakat;
      }
      return estimatedZakat > 0 ? estimatedZakat : (parseFloat(customAmount) || 0);
    }
    if (selectedPreset !== null) {
      return selectedPreset;
    }
    return parseFloat(customAmount) || 0;
  };

  const currentAmountToDonate = getDonationAmount();
  // PKR 100 estimated transport and coordination cost saves 1 meal from wedding venue
  const mealsSalvaged = Math.round(currentAmountToDonate / 100);

  const handleOpenDonate = () => {
    if (currentAmountToDonate <= 0) return;
    setIsModalOpen(true);
    setDonationSuccess(false);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName || !donorEmail || !donorPhone || !trxId) return;
    
    setIsSubmitting(true);
    try {
      const donationData = {
        donorName,
        donorEmail,
        donorPhone,
        amount: currentAmountToDonate,
        type: activeTab === 'calc' ? 'ZAKAT' : 'SADAQAH',
        method: selectedMethod,
        trxId
      };
      await apiService.submitDonation(donationData);
      setDonationSuccess(true);
      // Automatically generate & download the receipt upon successful submit
      generateDonationReceiptPDF({
        donorName,
        donorEmail,
        donorPhone,
        amount: currentAmountToDonate,
        type: activeTab === 'calc' ? 'ZAKAT' : 'SADAQAH',
        method: selectedMethod,
        trxId,
        createdAt: Date.now()
      });
    } catch (err) {
      console.error("Donation submission failed:", err);
      alert("Submission error. Please verify your internet connection or try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Modern jsPDF Receipt Generation
  const generateReceiptPDF = () => {
    generateDonationReceiptPDF({
      donorName,
      donorEmail,
      donorPhone,
      amount: currentAmountToDonate,
      type: activeTab === 'calc' ? 'ZAKAT' : 'SADAQAH',
      method: selectedMethod,
      trxId,
      createdAt: Date.now()
    });
  };

  const presetTiers = [
    { amount: 5000, title: currentT.p1Title, desc: currentT.p1Desc, meals: 50 },
    { amount: 15000, title: currentT.p2Title, desc: currentT.p2Desc, meals: 150 },
    { amount: 50000, title: currentT.p3Title, desc: currentT.p3Desc, meals: 500 },
  ];

  const payInfo = {
    easypaisa: {
      account: "0344-9584102",
      title: "Bilal Basheer (Rizq-Share Team)",
      bankName: "Telenor Microfinance Bank (Easypaisa App)"
    },
    jazzcash: {
      account: "0304-1823122",
      title: "Basheer Bilal (Rizq-Share Trust)",
      bankName: "Mobilink Microfinance Bank (JazzCash App)"
    },
    'al-falah': {
      account: "5521-1290380129",
      title: "Rizq-Share Pakistan Trust",
      bankName: "Bank Al-Falah Custom Web Charity Route"
    },
    sadapay: {
      account: "0313-1928420",
      title: "SadaPay Charity Bridge",
      bankName: "SadaPay (ID: rizqshare@sadapay)"
    }
  };

  return (
    <section className="py-24 px-6 md:px-12 bg-gradient-to-b from-slate-50 relative to-white/50 border-t border-slate-100 overflow-hidden leading-relaxed" id="zakat-donation-section">
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] -translate-y-12"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-600/5 rounded-full blur-[100px] translate-y-24"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <span className="bg-emerald-100 text-emerald-800 px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest inline-flex items-center gap-2 shadow-sm">
            <i className="fas fa-hand-holding-dollar text-emerald-700"></i>
            Purifier of Wealth • طہارتِ مال
          </span>
          <h2 className={`text-4xl md:text-6xl font-black text-slate-900 mt-6 mb-4 tracking-tight ${language !== 'en' ? 'font-urdu' : ''}`}>
            {currentT.secTitle}
          </h2>
          <p className="text-slate-500 font-medium text-lg max-w-2xl mx-auto">
            {currentT.secSub}
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex justify-center max-w-md mx-auto bg-slate-100 p-2 rounded-2xl mb-12 shadow-inner">
          <button
            onClick={() => { setActiveTab('calc'); setSelectedPreset(null); }}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'calc'
                ? 'bg-white text-emerald-700 shadow-md transform scale-[1.02]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <i className="fas fa-calculator mr-2"></i>
            {currentT.calcTab}
          </button>
          <button
            onClick={() => { setActiveTab('preset'); setCustomAmount(''); }}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'preset'
                ? 'bg-white text-emerald-700 shadow-md transform scale-[1.02]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <i className="fas fa-hand-holding-heart mr-2"></i>
            {currentT.sponsorTab}
          </button>
        </div>

        {/* Active Content Grid */}
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 bg-white p-6 sm:p-10 rounded-[3rem] shadow-xl border border-slate-100 relative">
            
            {activeTab === 'calc' ? (
              <div className="space-y-6">
                {/* Fiqh Selection Toggle */}
                <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 mb-8 max-w-md mx-auto shadow-inner">
                  <button
                    type="button"
                    onClick={() => setFiqh('hanafi')}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      fiqh === 'hanafi'
                        ? 'bg-white text-emerald-800 shadow-md transform scale-[1.02]'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Fiqh-e-Hanafi (Sunni)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiqh('jafaria')}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      fiqh === 'jafaria'
                        ? 'bg-white text-emerald-800 shadow-md transform scale-[1.02]'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Fiqh-e-Jafaria (Shia)
                  </button>
                </div>

                {fiqh === 'hanafi' ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Cash */}
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                        {currentT.fieldCash} (PKR)
                      </label>
                      <input
                        type="number"
                        value={cash || ''}
                        onChange={(e) => setCash(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                        placeholder="0"
                      />
                      <span className="text-[10px] text-slate-400 font-bold block mt-1">{currentT.fieldCashHelp}</span>
                    </div>

                    {/* Gold */}
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                        {currentT.fieldGold} (PKR)
                      </label>
                      <input
                        type="number"
                        value={gold || ''}
                        onChange={(e) => setGold(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                        placeholder="0"
                      />
                      <span className="text-[10px] text-slate-400 font-bold block mt-1">{currentT.fieldGoldHelp}</span>
                    </div>

                    {/* Silver */}
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                        {currentT.fieldSilver} (PKR)
                      </label>
                      <input
                        type="number"
                        value={silver || ''}
                        onChange={(e) => setSilver(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                        placeholder="0"
                      />
                      <span className="text-[10px] text-slate-400 font-bold block mt-1">{currentT.fieldSilverHelp}</span>
                    </div>

                    {/* Investments */}
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                        {currentT.fieldInvestments} (PKR)
                      </label>
                      <input
                        type="number"
                        value={investments || ''}
                        onChange={(e) => setInvestments(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                        placeholder="0"
                      />
                      <span className="text-[10px] text-slate-400 font-bold block mt-1">{currentT.fieldInvestmentsHelp}</span>
                    </div>

                    {/* Liabilities */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                        {currentT.fieldLiabilities} (PKR)
                      </label>
                      <input
                        type="number"
                        value={liabilities || ''}
                        onChange={(e) => setLiabilities(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-red-500 outline-none rounded-2xl font-black text-slate-800 transition"
                        placeholder="0"
                      />
                      <span className="text-[10px] text-red-400 font-bold block mt-1">{currentT.fieldLiabilitiesHelp}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex bg-slate-50 p-1.5 rounded-xl border border-slate-200 mb-6 max-w-sm mx-auto shadow-sm">
                      <button
                        type="button"
                        onClick={() => setShiaTab('khums')}
                        className={`flex-1 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          shiaTab === 'khums'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        Khums Calculator (20%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setShiaTab('zakat')}
                        className={`flex-1 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          shiaTab === 'zakat'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        Zakat (9 Items)
                      </button>
                    </div>

                    {shiaTab === 'khums' ? (
                      <div className="space-y-4">
                        <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
                          <p className="text-xs text-emerald-800 font-bold leading-relaxed">
                            <i className="fas fa-info-circle mr-2"></i>
                            <strong>Fiqh-e-Jafaria Rulings on Khums:</strong> Khums (One-Fifth) is obligatory on the surplus of your annual earnings after deducting all your standard household, business, and debt expenses. It is calculated at 20% on your net surplus savings at the end of your annual Khums year.
                          </p>
                        </div>
                        <div>
                          <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                            Annual Surplus Savings (PKR)
                          </label>
                          <input
                            type="number"
                            value={khumsSavings || ''}
                            onChange={(e) => setKhumsSavings(Math.max(0, parseFloat(e.target.value) || 0))}
                            className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                            placeholder="0"
                          />
                          <span className="text-[10px] text-slate-400 font-bold block mt-1">Enter your cash savings, bank balance, stocks, and assets value left at the end of your year.</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
                          <p className="text-xs text-emerald-800 font-bold leading-relaxed">
                            <i className="fas fa-info-circle mr-2"></i>
                            <strong>Fiqh-e-Jafaria Rulings on Zakat:</strong> In Shia Fiqh, Zakat is only obligatory (Wajib) on 9 specific items: Crops (Wheat, Barley, Dates, Raisins), Minted Gold & Silver Coins, and Livestock (Camels, Cows, Sheep/Goats). Paper currency (cash savings) is subject to Khums, not Zakat.
                          </p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                              Minted Gold Coins Value (PKR)
                            </label>
                            <input
                              type="number"
                              value={shiaGold || ''}
                              onChange={(e) => setShiaGold(Math.max(0, parseFloat(e.target.value) || 0))}
                              className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                              placeholder="0"
                            />
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">Nisab is 15 Mithqal (~72g). Zakat is 2.5% if above Nisab.</span>
                          </div>

                          <div>
                            <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                              Minted Silver Coins Value (PKR)
                            </label>
                            <input
                              type="number"
                              value={shiaSilver || ''}
                              onChange={(e) => setShiaSilver(Math.max(0, parseFloat(e.target.value) || 0))}
                              className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                              placeholder="0"
                            />
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">Nisab is 105 Mithqal (~504g). Zakat is 2.5% if above Nisab.</span>
                          </div>

                          <div>
                            <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                              Crops/Grain Value (Wheat, Barley, Dates, Raisins)
                            </label>
                            <input
                              type="number"
                              value={shiaCrops || ''}
                              onChange={(e) => setShiaCrops(Math.max(0, parseFloat(e.target.value) || 0))}
                              className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                              placeholder="0"
                            />
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">Enter total market value of crop yields.</span>
                          </div>

                          <div>
                            <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                              Irrigation Method
                            </label>
                            <select
                              value={shiaCropsIrrigation}
                              onChange={(e) => setShiaCropsIrrigation(e.target.value as 'natural' | 'artificial')}
                              className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 bg-white transition"
                            >
                              <option value="natural">Natural (Rain/River) - 10% Zakat</option>
                              <option value="artificial">Artificial (Well/Pump) - 5% Zakat</option>
                            </select>
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">Shia Zakat rates differ by irrigation source.</span>
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                              Livestock (Sheep/Goats/Cows/Camels) Zakat Contribution (PKR)
                            </label>
                            <input
                              type="number"
                              value={shiaLivestock || ''}
                              onChange={(e) => setShiaLivestock(Math.max(0, parseFloat(e.target.value) || 0))}
                              className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                              placeholder="Enter value of mandatory livestock charity contribution"
                            />
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">Enter calculated livestock zakat based on herd sizes.</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-text information */}
                <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl gap-2 mt-6">
                  <span className="text-xs font-black text-slate-600 uppercase tracking-widest">
                    {fiqh === 'jafaria' 
                      ? (shiaTab === 'khums' ? 'Khums Rate:' : 'Zakat Status:')
                      : `${currentT.nisabTitle}:`
                    }
                  </span>
                  <span className="bg-emerald-50 text-emerald-800 px-4 py-1.5 rounded-full font-black text-sm border border-emerald-100">
                    {fiqh === 'jafaria'
                      ? (shiaTab === 'khums' ? '20% of net surplus' : '9 items applicable')
                      : currentT.nisabValue
                    }
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-4">
                  {presetTiers.map((tier) => (
                    <div
                      key={tier.amount}
                      onClick={() => { setSelectedPreset(tier.amount); setCustomAmount(''); }}
                      className={`p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                        selectedPreset === tier.amount
                          ? 'border-emerald-600 bg-emerald-500/5 shadow-md shadow-emerald-500/10'
                          : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex gap-4 items-start">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          selectedPreset === tier.amount ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                          <i className="fas fa-bowl-food text-lg"></i>
                        </div>
                        <div>
                          <h4 className="font-black text-slate-800 mb-1">{tier.title}</h4>
                          <p className="text-xs text-slate-500 font-medium">{tier.desc}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-lg font-black text-slate-900 block">PKR {tier.amount.toLocaleString()}</span>
                        <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">
                          Saves ~{tier.meals} Meals
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="relative flex items-center justify-center py-2 h-12">
                  <div className="absolute w-full h-[1px] bg-slate-100"></div>
                  <span className="relative bg-white px-4 text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">OR GIVE CUSTOM CONTRIBUTION</span>
                </div>

                <div>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setSelectedPreset(null);
                    }}
                    className="w-full px-5 py-4 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 outline-none rounded-2xl font-black text-slate-800 transition"
                    placeholder={currentT.customPlaceholder}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Quick Stats sidebar Card */}
          <div className="lg:col-span-4 bg-slate-950 p-6 sm:p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden self-stretch flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] -translate-y-12 translate-x-12 z-0"></div>
            
            <div className="relative z-10 space-y-8">
              {fiqh === 'hanafi' ? (
                <>
                  <div className="border-b border-white/10 pb-6">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{currentT.yourAssets}</span>
                    <p className="text-4xl font-black tracking-tight mt-1">PKR {totalAssets.toLocaleString()}</p>
                  </div>

                  {activeTab === 'calc' && (
                    <div className="border-b border-white/10 pb-6">
                      {isEligible ? (
                        <div className="space-y-4">
                          <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 text-emerald-300 text-xs font-bold leading-relaxed flex gap-3 items-center">
                            <i className="fas fa-check-circle text-lg"></i>
                            <span>{currentT.eligibleNisab}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{currentT.zakatIs}</span>
                            <p className="text-4xl font-black text-emerald-400 tracking-tight mt-1">PKR {estimatedZakat.toLocaleString()}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-slate-400 text-xs font-bold leading-relaxed flex gap-3 items-start">
                          <i className="fas fa-info-circle text-lg text-slate-300 mt-0.5"></i>
                          <span>{currentT.belowNisab}</span>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {shiaTab === 'khums' ? (
                    <div className="border-b border-white/10 pb-6">
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Surplus Yearly Savings</span>
                      <p className="text-4xl font-black tracking-tight mt-1">PKR {khumsSavings.toLocaleString()}</p>
                      <div className="mt-4">
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Estimated Khums (20%)</span>
                        <p className="text-4xl font-black text-emerald-400 tracking-tight mt-1">PKR {estimatedKhums.toLocaleString()}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="border-b border-white/10 pb-6 space-y-4">
                      <div>
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Total Shia Zakat Due</span>
                        <p className="text-4xl font-black text-emerald-400 tracking-tight mt-1">PKR {estimatedShiaZakat.toLocaleString()}</p>
                      </div>
                      <div className="text-[10px] text-slate-400 space-y-1">
                        <div>Gold Coins Zakat: PKR {shiaGoldZakat.toLocaleString()}</div>
                        <div>Silver Coins Zakat: PKR {shiaSilverZakat.toLocaleString()}</div>
                        <div>Crops Zakat: PKR {shiaCropsZakat.toLocaleString()}</div>
                        <div>Livestock Zakat: PKR {shiaLivestock.toLocaleString()}</div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Dynamic Impact Metric */}
              {currentAmountToDonate > 0 && (
                <div className="bg-white/5 p-5 rounded-3xl border border-white/10 animate-fade-in">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
                    {currentT.mealsSalvagedEstimate}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black text-emerald-400 tracking-tighter">
                      {mealsSalvaged.toLocaleString()}
                    </span>
                    <span className="font-black text-xs uppercase tracking-widest text-slate-300">meals</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold leading-relaxed mt-2 uppercase tracking-wide">
                    {language === 'ur' 
                      ? "شادی ہالز سے بچا ہوا اضافی کھانا مستحقین تک بحفاظت ترسیل کو ممکن بناتا ہے۔" 
                      : "Directly funds coordination, packaging & secure logistics from wedding tables to plates of those in need."}
                  </p>
                </div>
              )}
            </div>

            <div className="relative z-10 mt-12">
              <button
                disabled={currentAmountToDonate <= 0}
                onClick={handleOpenDonate}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-widest py-5 rounded-2xl shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
              >
                <i className="fas fa-hand-holding-dollar"></i>
                {currentT.proceedBtn} (PKR {currentAmountToDonate.toLocaleString()})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Simulated Handle & Certificate Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[500] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[3rem] w-full max-w-2xl mx-auto shadow-2xl border border-slate-100 overflow-hidden relative"
            >
              <div className="bg-slate-950 p-6 sm:p-10 text-white relative">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-4 right-4 sm:top-8 sm:right-8 text-white/60 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition cursor-pointer"
                >
                  <i className="fas fa-times text-md"></i>
                </button>
                <div className="relative z-10 flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-emerald-500/20">
                    <i className="fas fa-mosque"></i>
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black">{currentT.modalTitle}</h3>
                    <p className="text-slate-400 font-medium text-xs sm:text-sm">{currentT.modalSub}</p>
                  </div>
                </div>
              </div>

              {!donationSuccess ? (
                <form onSubmit={handleFormSubmit} className="p-6 sm:p-10 space-y-6 max-h-[60vh] overflow-y-auto">
                  
                  {/* Total donation display */}
                  <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Calculated Contribution:</span>
                    <span className="text-2xl font-black text-emerald-700">PKR {currentAmountToDonate.toLocaleString()}</span>
                  </div>

                  {/* Payment Methods Selector Row */}
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wide text-slate-700 mb-2">
                      {currentT.selectMethod}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { key: 'easypaisa', label: 'Easypaisa' },
                        { key: 'jazzcash', label: 'JazzCash' },
                        { key: 'sadapay', label: 'SadaPay' },
                        { key: 'al-falah', label: 'Bank AlFalah' }
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setSelectedMethod(item.key as any)}
                          className={`p-3 rounded-xl border-2 text-xs font-black uppercase tracking-wide transition cursor-pointer ${
                            selectedMethod === item.key
                              ? 'border-emerald-600 bg-emerald-50/50 text-emerald-700'
                              : 'border-slate-100 text-slate-500 hover:border-slate-200'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Specific Account details box */}
                  <div className="bg-emerald-50/50 border border-emerald-100 rounded-3xl p-5 sm:p-6 text-slate-800 space-y-3">
                    <h4 className="text-xs font-black uppercase text-emerald-800 tracking-wider flex items-center gap-2">
                      <i className="fas fa-building-columns"></i>
                      {currentT.paymentTitle}
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-4 text-xs font-medium border-t border-emerald-100/60 pt-3">
                      <div>
                        <span className="text-slate-500">Account Bank:</span>
                        <p className="font-black text-slate-800">{payInfo[selectedMethod].bankName}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Account Title:</span>
                        <p className="font-black text-slate-800">{payInfo[selectedMethod].title}</p>
                      </div>
                      <div className="sm:col-span-2 bg-white/80 p-3 rounded-xl border border-emerald-100 flex justify-between items-center mt-1">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Recipient Number / Account Key:</span>
                          <p className="font-black text-emerald-800 text-sm tracking-widest">{payInfo[selectedMethod].account}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(payInfo[selectedMethod].account)}
                          className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 py-1 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">{currentT.labelName}</label>
                      <input
                        type="text"
                        required
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-200 focus:border-emerald-500 rounded-xl outline-none text-sm font-bold"
                        placeholder="e.g., Bilal Basheer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">{currentT.labelEmail}</label>
                      <input
                        type="email"
                        required
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-200 focus:border-emerald-500 rounded-xl outline-none text-sm font-bold"
                        placeholder="e.g., user@domain.pk"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">{currentT.labelPhone}</label>
                      <input
                        type="text"
                        required
                        value={donorPhone}
                        onChange={(e) => setDonorPhone(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-200 focus:border-emerald-500 rounded-xl outline-none text-sm font-bold"
                        placeholder="e.g., 03331234567"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">{currentT.labelTrxId}</label>
                      <input
                        type="text"
                        required
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-200 focus:border-emerald-500 rounded-xl outline-none text-sm font-bold"
                        placeholder={currentT.trxPlaceholder}
                      />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-slate-100 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider text-slate-500 hover:text-slate-800 transition cursor-pointer"
                    >
                      {currentT.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg transition cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <i className="fas fa-spinner fa-spin"></i>
                          {language === 'ur' ? 'عرصہ لگ رہا ہے...' : 'Submitting...'}
                        </span>
                      ) : (
                        currentT.submitTrx
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-8 sm:p-12 text-center space-y-6">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner text-2xl">
                    <i className="fas fa-heart-circle-check"></i>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">{currentT.successTitle}</h3>
                  <p className="text-slate-500 font-medium text-sm max-w-md mx-auto leading-relaxed">
                    {currentT.successDesc}
                  </p>
                  
                  {/* Micro Certificate receipt block */}
                  <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] max-w-sm mx-auto text-left space-y-3">
                    <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200/50 pb-2">
                      <span>Rizq Fund Match</span>
                      <span>Verified Recipient</span>
                    </div>
                    <div className="text-xs">
                      <span className="text-slate-500">Donor Name:</span>
                      <p className="font-black text-slate-900">{donorName}</p>
                    </div>
                    <div className="text-xs">
                      <span className="text-slate-500">Match Volume:</span>
                      <p className="font-black text-emerald-700 text-md">PKR {currentAmountToDonate.toLocaleString()}</p>
                    </div>
                    <div className="text-xs">
                      <span className="text-slate-500">Transaction Ref:</span>
                      <p className="font-mono text-slate-600 truncate">{trxId}</p>
                    </div>
                  </div>

                  <div className="flex gap-4 justify-center pt-4">
                    <button
                      type="button"
                      onClick={generateReceiptPDF}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition cursor-pointer shadow-lg"
                    >
                      <i className="fas fa-file-pdf"></i>
                      {currentT.downloadReceiptBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

// End of file
