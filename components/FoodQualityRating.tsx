import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FoodListing } from '../types';

interface FoodQualityRatingProps {
  listing: FoodListing;
  onClose: () => void;
  onSubmitRating: (stars: number, feedback: string) => void;
}

export default function FoodQualityRating({ listing, onClose, onSubmitRating }: FoodQualityRatingProps) {
  const [rating, setRating] = useState<number>(5);
  const [feedback, setFeedback] = useState<string>('');
  const [packagingGood, setPackagingGood] = useState<boolean>(true);
  const [tempWarm, setTempWarm] = useState<boolean>(true);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      onSubmitRating(rating, feedback);
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl border border-slate-200 text-center relative overflow-hidden"
        >
          {submitted ? (
            <div className="py-12 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center text-3xl animate-bounce">
                <i className="fas fa-check"></i>
              </div>
              <h3 className="text-2xl font-black text-slate-900">Rating Submitted!</h3>
              <p className="text-xs text-slate-500 font-bold">
                JazakAllah! Your feedback awarded +50 Karma Points to {listing.donorName || 'the donor'}.
              </p>
            </div>
          ) : (
            <>
              <button
                onClick={onClose}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 flex items-center justify-center transition"
              >
                <i className="fas fa-times"></i>
              </button>

              <span className="bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full inline-block mb-4">
                Food Safety Inspection
              </span>
              <h2 className="text-2xl font-black text-slate-900 mb-2">Rate Quality & Freshness</h2>
              <p className="text-xs text-slate-500 font-medium mb-6">
                How was the condition of "{listing.dishName}" received from {listing.donorName || 'Donor'}?
              </p>

              {/* STAR RATING */}
              <div className="flex justify-center gap-3 my-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`text-3xl transition-transform hover:scale-125 ${
                      star <= rating ? 'text-amber-400' : 'text-slate-200'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>

              {/* CHECKBOXES */}
              <div className="space-y-3 text-left my-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <label className="flex items-center gap-3 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tempWarm}
                    onChange={(e) => setTempWarm(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Food served warm & fresh 🍲</span>
                </label>
                <label className="flex items-center gap-3 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={packagingGood}
                    onChange={(e) => setPackagingGood(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Sealed in clean degs/packaging 📦</span>
                </label>
              </div>

              {/* FEEDBACK INPUT */}
              <textarea
                placeholder="Add optional notes for the donor..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full p-4 bg-slate-100 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500 mb-6"
                rows={3}
              />

              {/* SUBMIT BUTTON */}
              <button
                onClick={handleSubmit}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition shadow-lg shadow-emerald-200"
              >
                SUBMIT QUALITY RATING
              </button>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
