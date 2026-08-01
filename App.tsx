import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import LandingPage from './components/LandingPage';
import DonorDashboard from './components/DonorDashboard';
import ReceiverDashboard from './components/ReceiverDashboard';
import AdminDashboard from './components/AdminDashboard';
import ContactUs from './components/ContactUs';
import AIChatbot from './components/AIChatbot';
import AuthPage from './components/AuthPage';
import SafetyGuidelines from './components/SafetyGuidelines';
import AboutUs from './components/AboutUs';
import HelpCenter from './components/HelpCenter';
import TermsPrivacy from './components/TermsPrivacy';
import VolunteerDashboard from './components/VolunteerDashboard';
import GamificationLeaderboard from './components/GamificationLeaderboard';
import { User, UserRole, FoodListing, FoodStatus, UserStatus } from './types';
import { apiService } from './services/api';
import { Language } from './translations';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const INITIAL_USER: User = {
  id: 'guest',
  name: 'Guest User',
  role: UserRole.GUEST,
  verified: false,
  status: UserStatus.APPROVED
};

const App: React.FC = () => {
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('rizq_user');
    try {
      return saved ? JSON.parse(saved) : INITIAL_USER;
    } catch {
      return INITIAL_USER;
    }
  });

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('rizq_lang');
    // Safety Reset: If someone has "sd" (Sindhi) in their local storage from the old version, reset them to "en"
    if (saved !== 'en' && saved !== 'ur') {
      localStorage.setItem('rizq_lang', 'en');
      return 'en';
    }
    return (saved as Language) || 'en';
  });

  const [listings, setListings] = useState<FoodListing[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [prevListingsCount, setPrevListingsCount] = useState<number | null>(null);

  const triggerLocalNotification = useCallback(async (title: string, body: string) => {
    if (Capacitor.isNativePlatform()) {
      try {
        await LocalNotifications.schedule({
          notifications: [
            {
              title,
              body,
              id: Math.floor(Math.random() * 100000),
              schedule: { at: new Date(Date.now() + 1000) },
              sound: 'default',
              smallIcon: 'ic_stat_logo',
              iconColor: '#059669'
            }
          ]
        });
      } catch (e) {
        console.error("Local notification trigger error:", e);
      }
    }
  }, []);

  // Request notifications permission on app mount
  useEffect(() => {
    const requestNotificationPermission = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          const perm = await LocalNotifications.checkPermissions();
          if (perm.display !== 'granted') {
            await LocalNotifications.requestPermissions();
          }
        } catch (e) {
          console.warn("Notifications permission request failed:", e);
        }
      }
    };
    requestNotificationPermission();
  }, []);

  // Monitor food listings to trigger native notifications on new items
  useEffect(() => {
    if (listings.length > 0) {
      if (prevListingsCount !== null && listings.length > prevListingsCount) {
        if (user && user.role === UserRole.RECEIVER) {
          // Assuming newest is first in the list
          const latest = listings[0];
          if (latest) {
            triggerLocalNotification(
              "New Surplus Food Available!",
              `${latest.dishName} at ${latest.location} (Qty: ${latest.quantity})`
            );
          }
        }
      }
      setPrevListingsCount(listings.length);
    } else if (listings.length === 0 && prevListingsCount !== 0) {
      setPrevListingsCount(0);
    }
  }, [listings, user, prevListingsCount, triggerLocalNotification]);

  const fetchData = useCallback(async () => {
    try {
      const data = await apiService.getListings(user.role !== UserRole.GUEST ? user : undefined);
      setListings(Array.isArray(data) ? data : []);
      if (user.role === UserRole.ADMIN) {
        const users = await apiService.getAllUsers();
        setRegisteredUsers(Array.isArray(users) ? users : []);
      }
    } catch (err) {
      console.warn("API Error:", err);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('rizq_user', JSON.stringify(user));
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [user, fetchData]);

  useEffect(() => {
    localStorage.setItem('rizq_lang', language);
  }, [language]);

  const handleLogin = async (requestedRole: UserRole, credentials?: {email: string, pass: string}) => {
    try {
      if (credentials) {
        const loggedUser = await apiService.login(credentials.email, credentials.pass);
        setUser(loggedUser);
        localStorage.setItem('rizq_user', JSON.stringify(loggedUser));
        showNotification("Success!", 'success');

        // Immediate hash navigation based on actual authenticated role
        if (loggedUser.role === UserRole.ADMIN) {
          window.location.hash = '#/admin';
        } else if (loggedUser.role === UserRole.VOLUNTEER) {
          window.location.hash = '#/volunteer';
        } else if (loggedUser.role === UserRole.DONOR) {
          window.location.hash = '#/donor';
        } else if (loggedUser.role === UserRole.RECEIVER) {
          window.location.hash = '#/receiver';
        }

        return true;
      }
      return false;
    } catch (err: any) {
      showNotification(err.message, "error");
      return false;
    }
  };

  const handleGoogleLogin = async (email: string, name: string, requestedRole: UserRole) => {
    try {
      const loggedUser = await apiService.googleAuth(email, name, requestedRole);
      setUser(loggedUser);
      localStorage.setItem('rizq_user', JSON.stringify(loggedUser));
      showNotification("Successfully logged in with Google!", 'success');

      if (loggedUser.role === UserRole.ADMIN) {
        window.location.hash = '#/admin';
      } else if (loggedUser.role === UserRole.VOLUNTEER) {
        window.location.hash = '#/volunteer';
      } else if (loggedUser.role === UserRole.DONOR) {
        window.location.hash = '#/donor';
      } else if (loggedUser.role === UserRole.RECEIVER) {
        window.location.hash = '#/receiver';
      }

      return true;
    } catch (err: any) {
      showNotification(err.message || "Google Authentication failed.", "error");
      return false;
    }
  };

  const handleRegister = async (userData: any) => {
    try {
      await apiService.register(userData);
      showNotification("Pending admin approval.", "success");
      return true;
    } catch (err: any) {
      showNotification(err.message || "Registration failed.", "error");
      return false;
    }
  };

  const handleForgotPassword = async (email: string) => {
    try {
      await apiService.forgotPassword(email);
      showNotification("Password sent to your email!", "success");
      return true;
    } catch (err: any) {
      showNotification(err.message, "error");
      return false;
    }
  };

  const handleAddListing = async (data: any) => {
    try {
      await apiService.addListing(data);
      showNotification("Food listed!", "success");
      fetchData();
    } catch (err) {
      showNotification("Failed to post.", "error");
    }
  };

  const handleUpdateProfile = async (updates: Partial<User>) => {
    try {
      await apiService.updateProfile(user.id, updates);
      setUser(prev => {
        const updatedUser = { ...prev, ...updates };
        localStorage.setItem('rizq_user', JSON.stringify(updatedUser));
        return updatedUser;
      });
      showNotification("Profile updated!", "success");
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch (err) {
      showNotification("Update failed.", "error");
    }
  };

  const handleUpdateStatus = async (listingId: string, status: FoodStatus, otp?: string) => {
    try {
      if (status === FoodStatus.CLAIMED) {
        await apiService.claimListing(listingId, user.id);
        showNotification("Claimed!", "success");
      } else if (status === FoodStatus.COLLECTED && otp) {
        const listing = listings.find(l => l.id === listingId);
        await apiService.verifyListing(listingId, otp);
        showNotification("Verified!", "success");

        if (listing) {
          try {
            let donorEmail = user.role === UserRole.DONOR ? user.email : '';
            let donorName = listing.donorName || user.name || 'Donor';

            if (!donorEmail && listing.donorId) {
              const allUsers = await apiService.getAllUsers();
              const foundDonor = allUsers.find(u => u.id === listing.donorId);
              if (foundDonor && foundDonor.email) {
                donorEmail = foundDonor.email;
                donorName = foundDonor.name;
              }
            }

            if (donorEmail) {
              await apiService.sendListingCollectedEmail({
                donorEmail,
                donorName,
                dishName: listing.dishName,
                quantity: listing.quantity,
                status: 'COLLECTED'
              });
            } else {
              console.warn("Could not find donor email for real-time notification.");
            }
          } catch (emailErr) {
            console.error("Failed to dispatch collected/verified notification email:", emailErr);
          }
        }
      } else if (status === FoodStatus.CANCELLED) {
        await apiService.cancelListing(listingId);
        showNotification("Cancelled.", "info");
      }
      fetchData();
    } catch (err: any) {
      showNotification(err.message, "error");
      throw err;
    }
  };

  const handleLogout = () => {
    setUser(INITIAL_USER);
    localStorage.removeItem('rizq_user');
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  };

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col relative text-slate-900">
        <Navbar 
          user={user} 
          onLogout={handleLogout} 
          onLogin={handleLogin} 
          language={language} 
        />
        
        <div className="fixed top-24 right-4 z-[300] space-y-3 pointer-events-none max-w-sm w-full">
          {notifications.map(notif => (
            <div key={`notif-${notif.id}`} className={`${notif.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'} text-white px-5 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-right-full pointer-events-auto flex items-center gap-3`}>
              <i className={`fas ${notif.type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}`}></i>
              <p className="text-xs font-bold">{notif.message}</p>
            </div>
          ))}
        </div>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage listings={listings} language={language} />} />
            <Route path="/auth" element={<AuthPage onLogin={handleLogin} onRegister={handleRegister} onForgotPassword={handleForgotPassword} onGoogleLogin={handleGoogleLogin} language={language} />} />
            <Route path="/donor" element={(user.role === UserRole.DONOR || user.role === UserRole.GUEST) ? <DonorDashboard user={user} listings={listings} onAddListing={handleAddListing} onUpdateStatus={handleUpdateStatus} onUpdateProfile={handleUpdateProfile} language={language} /> : <Navigate to="/auth?role=DONOR" />} />
            <Route path="/receiver" element={(user.role === UserRole.RECEIVER || user.role === UserRole.GUEST) ? <ReceiverDashboard user={user} listings={listings} onUpdateStatus={handleUpdateStatus} onUpdatePreferences={()=>{}} onUpdateProfile={handleUpdateProfile} language={language} /> : <Navigate to="/auth?role=RECEIVER" />} />
            <Route path="/admin" element={user.role === UserRole.ADMIN ? <AdminDashboard user={user} listings={listings} registeredUsers={registeredUsers} onVerifyUser={(id, s) => apiService.verifyUser(id, s)} onAdminUpdateUser={(id, d) => apiService.updateProfile(id, d)} language={language} /> : <Navigate to="/" />} />
            <Route path="/leaderboard" element={<GamificationLeaderboard user={user} donations={[]} language={language} />} />
            <Route path="/volunteer" element={(user.role === UserRole.VOLUNTEER || user.role === UserRole.ADMIN) ? <VolunteerDashboard user={user} listings={listings} onUpdateStatus={handleUpdateStatus} language={language} /> : <Navigate to="/auth?role=VOLUNTEER" />} />
            <Route path="/contact" element={<ContactUs showNotification={showNotification} language={language} />} />
            <Route path="/safety" element={<SafetyGuidelines language={language} />} />
            <Route path="/about" element={<AboutUs language={language} />} />
            <Route path="/help" element={<HelpCenter language={language} />} />
            <Route path="/terms" element={<TermsPrivacy language={language} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <AIChatbot />
      </div>
    </Router>
  );
};

export default App;