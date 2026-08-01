
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

const QUICK_ACTIONS = [
  { label: "How to donate?", icon: "fa-utensils" },
  { label: "NGO Verification", icon: "fa-shield-check" },
  { label: "Safety Rules", icon: "fa-temperature-high" },
  { label: "Handshake OTP", icon: "fa-key" }
];

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: "Assalam-o-Alaikum! I'm Rizq, your digital concierge. I can help you list surplus food, explain our safety protocols, or guide you through the Handshake OTP process. What's on your mind?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Fix: Removed undefined messagesEndRef as scrolling is handled via messagesContainerRef
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(scrollToBottom, 100);
      if (window.innerWidth < 640) {
        document.body.style.overflow = 'hidden';
      }
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = 'unset';
      };
    }
  }, [messages, isOpen, isLoading]);

  const handleSend = async (textOverride?: string) => {
    const messageToSend = textOverride || input.trim();
    if (!messageToSend || isLoading) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: messageToSend, timestamp }]);
    setIsLoading(true);

    try {
      // Fix: Create new GoogleGenAI instance for each request to ensure latest API key
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: messageToSend,
        config: {
          systemInstruction: `You are "Rizq", the high-end AI Concierge for the Rizq-Share platform in Pakistan.
          Tagline: "Zaya nahi, Khilayein" (Don't waste, feed).
          Official Email: rizqshare.pk@gmail.com.
          Tone: Professional, empathetic, and culturally respectful. Use occasional Urdu phrases like "JazakAllah" or "Beshak".
          Knowledge: Donations, NGO Verification, Safety, OTP (4-digit handshake).
          Be concise (max 60 words).`,
        },
      });

      const responseTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: response.text || "I apologize, I missed that. Could you please rephrase?", 
        timestamp: responseTimestamp 
      }]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: "Maaf kijiyega, I'm having some technical trouble. Please try again soon.", 
        timestamp: errorTimestamp 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[200] flex flex-col items-end pointer-events-none">
      {/* Chat Window */}
      {isOpen && (
        <div className="pointer-events-auto mb-4 sm:mb-6 w-[calc(100vw-32px)] sm:w-[380px] md:w-[420px] h-[500px] sm:h-[650px] max-h-[85vh] bg-white rounded-[3rem] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.4)] border border-slate-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 zoom-in-95 duration-500">
          
          {/* Header */}
          <div className="flex-shrink-0 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900 p-6 text-white relative shadow-sm z-10">
            <div className="relative z-20 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/30 shadow-inner">
                    <i className="fas fa-leaf text-emerald-100 text-xl"></i>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
                <div>
                  <h3 className="font-black text-lg tracking-tight leading-none">Rizq Concierge</h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300">Support Online</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            {/* Aesthetic Wave Overlay */}
            <div className="absolute bottom-0 left-0 w-full opacity-10 pointer-events-none select-none overflow-hidden">
               <svg viewBox="0 0 500 150" preserveAspectRatio="none" className="h-20 w-full"><path d="M0.00,49.98 C149.99,150.00 349.20,-49.98 500.00,49.98 L500.00,150.00 L0.00,150.00 Z" className="fill-white"></path></svg>
            </div>
          </div>

          {/* Messages Area */}
          <div 
            ref={messagesContainerRef}
            className="flex-grow overflow-y-auto p-6 space-y-6 no-scrollbar bg-slate-50/30"
          >
            {messages.map((m, i) => (
              <div 
                key={i} 
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} animate-fade-up`}
              >
                <div className={`max-w-[85%] p-4 rounded-3xl shadow-sm text-sm font-medium leading-relaxed transition-all duration-300 ${
                  m.role === 'user' 
                    ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                }`}>
                  {m.text}
                </div>
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-2 px-1">
                  {m.timestamp}
                </span>
              </div>
            ))}

            {isLoading && (
              <div className="flex flex-col items-start animate-fade-up">
                <div className="bg-white border border-slate-100 p-4 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
                </div>
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-2 px-1">
                  Rizq is thinking...
                </span>
              </div>
            )}
          </div>

          {/* Actions & Input */}
          <div className="flex-shrink-0 p-6 bg-white border-t border-slate-100">
            {messages.length < 3 && !isLoading && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6 pb-2">
                {QUICK_ACTIONS.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(action.label)}
                    className="flex-shrink-0 px-4 py-2.5 bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 rounded-xl border border-slate-100 hover:border-emerald-200 text-[10px] font-black uppercase tracking-widest transition-all hover-lift flex items-center gap-2"
                  >
                    <i className={`fas ${action.icon}`}></i>
                    {action.label}
                  </button>
                ))}
              </div>
            )}
            
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="relative flex items-center"
            >
              <input 
                type="text" 
                placeholder="Ask Rizq anything..."
                className="w-full pl-6 pr-16 py-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] font-bold text-sm outline-none focus:ring-4 focus:ring-emerald-50 focus:bg-white focus:border-emerald-500 transition-all placeholder:text-slate-300"
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={isLoading}
              />
              <button 
                type="submit"
                disabled={!input.trim() || isLoading}
                className="absolute right-2 w-11 h-11 bg-emerald-600 text-white rounded-xl flex items-center justify-center hover:bg-emerald-700 disabled:opacity-30 disabled:hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 active:scale-90"
              >
                <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'} text-xs`}></i>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Launcher Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto w-16 h-16 sm:w-20 sm:h-20 bg-slate-900 text-white rounded-[2rem] shadow-[0_24px_48px_-8px_rgba(0,0,0,0.3)] flex items-center justify-center hover:scale-110 active:scale-90 transition-all group relative"
      >
        {isOpen ? (
          <i className="fas fa-chevron-down text-xl"></i>
        ) : (
          <>
            <i className="fas fa-comment-dots text-2xl group-hover:rotate-12 transition-transform"></i>
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 border-4 border-slate-50 rounded-full animate-pulse"></span>
          </>
        )}
      </button>
    </div>
  );
}
