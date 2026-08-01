import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserRole } from '../types';

interface VolunteerRegistrationProps {
  onRegisterRider: (riderData: any) => void;
  onClose: () => void;
}

export default function VolunteerRegistration({ onRegisterRider, onClose }: VolunteerRegistrationProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Lahore');
  const [vehicleType, setVehicleType] = useState('Motorbike');
  const [cnic, setCnic] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !cnic || !password) return;

    setSuccess(true);
    setTimeout(() => {
      onRegisterRider({
        name,
        phone,
        password,
        city,
        vehicleType,
        cnic,
        role: UserRole.VOLUNTEER
      });
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white rounded-[2.5rem] w-full max-w-lg p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 flex items-center justify-center transition cursor-pointer z-10"
            aria-label="Close modal"
          >
            <i className="fas fa-times text-base"></i>
          </button>

          {success ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full mx-auto flex items-center justify-center text-3xl animate-bounce">
                <i className="fas fa-motorcycle"></i>
              </div>
              <h3 className="text-2xl font-black text-slate-900">Rider Registered!</h3>
              <p className="text-xs text-slate-500 font-bold">
                Welcome to Rizq Rescue Logistics. You will now receive nearby pickup dispatch notifications!
              </p>
            </div>
          ) : (
            <>
              <div className="text-center mb-6 pt-2">
                <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full inline-block mb-3">
                  Logistics Network
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Become a Rescue Rider</h2>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Deliver surplus wedding meals from caterers to nearby shelters & orphanages.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ali Hassan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="03001234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">CNIC Number</label>
                    <input
                      type="text"
                      required
                      placeholder="35202-XXXXXXX-X"
                      value={cnic}
                      onChange={(e) => setCnic(e.target.value)}
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">Account Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">Vehicle Type</label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Motorbike">Motorbike 🛵</option>
                      <option value="Rickshaw">Auto Rickshaw 🛺</option>
                      <option value="Pickup Van">Pickup Van 🚐</option>
                      <option value="Foot Volunteer">Foot / On-Call 🚶</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">Primary City</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Lahore">Lahore</option>
                      <option value="Karachi">Karachi</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Rawalpindi">Rawalpindi</option>
                      <option value="Faisalabad">Faisalabad</option>
                      <option value="Multan">Multan</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition shadow-lg shadow-blue-200 mt-4 cursor-pointer"
                >
                  JOIN RESCUE LOGISTICS TEAM
                </button>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
