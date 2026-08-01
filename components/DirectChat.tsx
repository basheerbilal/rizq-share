import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, FoodListing } from '../types';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isRider?: boolean;
}

interface DirectChatProps {
  currentUser: User;
  activeListing: FoodListing | null;
  onClose: () => void;
}

export default function DirectChat({ currentUser, activeListing, onClose }: DirectChatProps) {
  const storageKey = activeListing?.id ? `rizq_chat_messages_${activeListing.id}` : 'rizq_chat_messages_default';

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: '1',
        senderId: 'system',
        senderName: 'Rizq Coordinator AI',
        text: `Chat initialized for "${activeListing?.dishName || 'Food Rescue'}". Donor, NGO, and Volunteer Rider connected.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: '2',
        senderId: activeListing?.donorId || 'donor_1',
        senderName: activeListing?.donorName || 'Caterer Team',
        text: 'Salam! Food is packed in hygienic degs and ready for pickup at main hall gate.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, storageKey]);

  const [inputMessage, setInputMessage] = useState('');

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: inputMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputMessage('');
  };

  const quickReplies = [
    'Rider is at location 🚚',
    'Food is packed in degs 📦',
    'Please confirm handover OTP 🔑',
    'Arriving in 10 minutes 🕒'
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white rounded-[2.5rem] w-full max-w-lg h-[600px] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        >
          {/* CHAT HEADER */}
          <div className="bg-slate-900 text-white p-6 flex justify-between items-center border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-black text-lg">
                <i className="fas fa-comments"></i>
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-100">In-App Live Chat</h3>
                <span className="text-[10px] font-bold text-emerald-400 block">
                  {activeListing ? activeListing.dishName : 'Food Rescue Coordination'}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>

          {/* MESSAGES LIST */}
          <div className="flex-grow p-6 overflow-y-auto space-y-4 bg-slate-50">
            {messages.map((msg) => {
              const isMe = msg.senderId === currentUser.id;
              const isSystem = msg.senderId === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} className="text-center my-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-4 py-1.5 rounded-full inline-block">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] font-bold text-slate-400 mb-1 px-1">{msg.senderName} • {msg.timestamp}</span>
                  <div
                    className={`max-w-[80%] px-5 py-3 rounded-2xl text-xs font-bold shadow-sm ${
                      isMe ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* QUICK REPLIES */}
          <div className="p-2 bg-slate-100/80 border-t border-slate-200 flex gap-2 overflow-x-auto">
            {quickReplies.map((reply, i) => (
              <button
                key={i}
                onClick={() => setInputMessage(reply)}
                className="whitespace-nowrap bg-white hover:bg-emerald-50 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-full text-[10px] font-bold transition"
              >
                {reply}
              </button>
            ))}
          </div>

          {/* INPUT BAR */}
          <div className="p-4 bg-white border-t border-slate-200 flex gap-2 items-center">
            <input
              type="text"
              placeholder="Type message to Donor / Rider..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-grow py-3 px-4 bg-slate-100 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            <button
              onClick={handleSendMessage}
              className="w-12 h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition shadow-lg shadow-emerald-200"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
