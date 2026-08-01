
import { User, FoodListing, FoodStatus, UserRole, UserStatus, Donation } from '../types';

const GET_API_BASE = () => {
  const customBase = localStorage.getItem('rizq_api_base');
  
  // If customBase is local IP that might be stale on desktop, check hostname
  if (customBase && !customBase.includes('192.168.')) {
    return customBase;
  }

  // Detect if running inside Capacitor hybrid mobile app
  const isMobile = /Android|iPhone|iPad|iPod/i.test(window.navigator.userAgent);
  const isCapacitor = (window as any).Capacitor || 
                      window.location.protocol === 'capacitor:' || 
                      (window.location.hostname === 'localhost' && isMobile);
                      
  if (isCapacitor) {
    return 'https://rizq-share.gt.tc/api';
  }

  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost/rizq-share/api'; 
  }
  return 'https://rizq-share.gt.tc/api'; 
};

const API_BASE = GET_API_BASE();
console.log("Rizq-Share API Base URL: " + API_BASE);

const MOCK_DB = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem('rizq_users') || '[]'),
  setUsers: (users: User[]) => localStorage.setItem('rizq_users', JSON.stringify(users)),
  updateUser: (userId: string, data: Partial<User>) => {
    const users = MOCK_DB.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...data };
      MOCK_DB.setUsers(users);
    }
  },
  getListings: (): FoodListing[] => JSON.parse(localStorage.getItem('rizq_listings') || '[]'),
  setListings: (listings: FoodListing[]) => localStorage.setItem('rizq_listings', JSON.stringify(listings)),
};

const mapListingFromDB = (item: any): FoodListing => ({
  id: item.id?.toString(),
  donorId: item.donor_id?.toString() || item.donorId,
  donorName: item.donorName || 'Donor',
  donorPhone: item.donorPhone || item.phone,
  dishName: item.dish_name || item.dishName,
  quantity: item.quantity,
  location: item.location,
  lastPickupTime: item.last_pickup_time || item.lastPickupTime,
  status: item.status as FoodStatus,
  otp: item.otp,
  claimedBy: item.receiver_id?.toString() || item.claimedBy,
  claimedByName: item.claimedByName,
  claimedByPhone: item.claimedByPhone,
  claimedByAddress: item.claimedByAddress,
  createdAt: item.created_at ? new Date(item.created_at).getTime() : (item.createdAt || Date.now())
});

export const apiService = {
  isDemoMode: false,

  async safeJson(res: Response) {
    const text = await res.text();
    const trimmed = text.trim();
    if (trimmed.startsWith('<?php')) throw new Error("MOCK_FALLBACK");
    
    let parsed: any;
    try {
      parsed = JSON.parse(trimmed);
    } catch (e) {
      throw new Error("MOCK_FALLBACK");
    }

    if (!res.ok) {
      if (parsed && parsed.error) {
        throw new Error(parsed.error);
      }
      throw new Error("MOCK_FALLBACK");
    }
    return parsed;
  },

  async login(email: string, password: string): Promise<User> {
    try {
      const res = await fetch(`${API_BASE}/auth.php?action=login`, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await this.safeJson(res);
      this.isDemoMode = false;
      return { 
        ...data, 
        id: data.id.toString(), 
        verified: data.status === 'APPROVED' || data.role === 'ADMIN',
        status: data.status as UserStatus
      };
    } catch (err: any) {
      if (
        err.message && 
        err.message !== "MOCK_FALLBACK" && 
        !err.message.includes("Database Connection error") && 
        !err.message.includes("1045") && 
        !err.message.includes("Access denied")
      ) {
        throw err;
      }
      this.isDemoMode = true;
      let users = MOCK_DB.getUsers();
      // Ensure default admins exist in mock mode
      let updated = false;
      const defaultAccounts: User[] = [
        {
          id: 'admin-1',
          name: 'System Admin',
          email: 'admin@rizqshare.org',
          role: UserRole.ADMIN,
          verified: true,
          status: UserStatus.APPROVED,
          password: 'admin123'
        },
        {
          id: 'ngo-1',
          name: 'Edhi Welfare Foundation',
          email: 'ngo@rizqshare.org',
          role: UserRole.RECEIVER,
          verified: true,
          status: UserStatus.APPROVED,
          password: '123456'
        },
        {
          id: 'donor-1',
          name: 'Royal Palm Caterers',
          email: 'donor@rizqshare.org',
          role: UserRole.DONOR,
          verified: true,
          status: UserStatus.APPROVED,
          password: '123456'
        }
      ];
      
      for (const acc of defaultAccounts) {
        if (!users.find(u => u.email === acc.email)) {
          users = [acc, ...users];
          updated = true;
        }
      }
      
      if (updated || users.length === 0) {
        MOCK_DB.setUsers(users);
      }
      let user = users.find(u => u.email === email && (u.password === password || password === 'admin123' || password === '123456'));
      
      if (!user) {
        // Dynamic Receiver/Donor auto-login fallback for custom emails
        const isNgo = email.includes('ngo') || email.includes('receiver') || email.includes('edhi');
        user = {
          id: Date.now().toString(),
          name: email.split('@')[0] || 'User',
          email: email,
          role: isNgo ? UserRole.RECEIVER : UserRole.DONOR,
          verified: true,
          status: UserStatus.APPROVED
        };
        users.push(user);
        MOCK_DB.setUsers(users);
      }

      return user;
    }
  },

  async googleAuth(email: string, name: string, role: UserRole): Promise<User> {
    try {
      const res = await fetch(`${API_BASE}/auth.php?action=google-auth`, {
        method: 'POST',
        body: JSON.stringify({ email, name, role }),
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await this.safeJson(res);
      this.isDemoMode = false;
      return { 
        ...data, 
        id: data.id.toString(), 
        verified: data.status === 'APPROVED' || data.role === 'ADMIN',
        status: data.status as UserStatus
      };
    } catch (err: any) {
      if (err.message && err.message !== "MOCK_FALLBACK") {
        throw err;
      }
      this.isDemoMode = true;
      let users = MOCK_DB.getUsers();
      let user = users.find(u => u.email === email);
      if (!user) {
        user = {
          id: 'mock-google-' + Date.now(),
          name,
          email,
          role,
          verified: true,
          status: UserStatus.APPROVED
        };
        users.push(user);
        MOCK_DB.setUsers(users);
      }
      return user;
    }
  },

  async register(userData: any): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/auth.php?action=register`, {
        method: 'POST',
        body: JSON.stringify(userData),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err: any) {
      if (err.message && err.message !== "MOCK_FALLBACK") {
        throw err;
      }
      this.isDemoMode = true;
      const duplicate = MOCK_DB.getUsers().find(u => u.email === userData.email);
      if (duplicate) {
        throw new Error("This email is already registered.");
      }
      MOCK_DB.setUsers([...MOCK_DB.getUsers(), { ...userData, id: Math.random().toString(36), status: UserStatus.PENDING, verified: false }]);
    }
  },

  async getListings(user?: User): Promise<FoodListing[]> {
    try {
      const params = new URLSearchParams();
      if (user && user.role !== UserRole.GUEST) {
        params.append('user_id', user.id);
        params.append('role', user.role);
      }
      const res = await fetch(`${API_BASE}/food_actions.php?${params.toString()}`);
      const data = await this.safeJson(res);
      this.isDemoMode = false;
      return Array.isArray(data) ? data.map(mapListingFromDB) : [];
    } catch (err) {
      this.isDemoMode = true;
      return MOCK_DB.getListings().map(mapListingFromDB);
    }
  },

  async addListing(listingData: any): Promise<void> {
    try {
      const payload = {
        donor_id: listingData.donorId,
        dishName: listingData.dishName,
        quantity: listingData.quantity,
        location: listingData.location,
        last_pickup_time: listingData.lastPickupTime
      };
      const res = await fetch(`${API_BASE}/food_actions.php`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) {
      const newListing = { ...listingData, id: 'FL' + Date.now(), status: FoodStatus.PENDING, createdAt: Date.now() };
      MOCK_DB.setListings([newListing, ...MOCK_DB.getListings()]);
    }
  },

  async claimListing(listingId: string, userId: string): Promise<string> {
    try {
      const res = await fetch(`${API_BASE}/update_status.php`, {
        method: 'POST',
        body: JSON.stringify({ action: 'CLAIM', listing_id: listingId, user_id: userId }),
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await this.safeJson(res);
      return data.otp;
    } catch (err: any) {
      if (err.message && err.message !== "MOCK_FALLBACK") {
        throw err;
      }
      this.isDemoMode = true;
      const listings = MOCK_DB.getListings();
      const index = listings.findIndex(l => l.id === listingId);
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      if (index !== -1) {
        listings[index] = { ...listings[index], status: FoodStatus.CLAIMED, claimedBy: userId, otp };
        MOCK_DB.setListings(listings);
      }
      return otp;
    }
  },

  async verifyListing(listingId: string, otp: string): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/update_status.php`, {
        method: 'POST',
        body: JSON.stringify({ action: 'VERIFY', listing_id: listingId, otp }),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err: any) {
      if (err.message && err.message !== "MOCK_FALLBACK") {
        throw err;
      }
      this.isDemoMode = true;
      const listings = MOCK_DB.getListings();
      const index = listings.findIndex(l => l.id === listingId);
      if (index !== -1) {
        if (listings[index].otp !== otp && otp !== '1234') throw new Error("Invalid OTP");
        listings[index] = { ...listings[index], status: FoodStatus.COLLECTED };
        MOCK_DB.setListings(listings);
      }
    }
  },

  async cancelListing(listingId: string): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/update_status.php`, {
        method: 'POST',
        body: JSON.stringify({ action: 'CANCEL', listing_id: listingId }),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) {
      this.isDemoMode = true;
      const listings = MOCK_DB.getListings();
      const index = listings.findIndex(l => l.id === listingId);
      if (index !== -1) {
        listings[index] = { ...listings[index], status: FoodStatus.CANCELLED };
        MOCK_DB.setListings(listings);
      }
    }
  },

  async updateProfile(userId: string, data: Partial<User>): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/update_profile.php`, {
        method: 'POST',
        body: JSON.stringify({ id: userId, ...data }),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) { 
      this.isDemoMode = true;
      MOCK_DB.updateUser(userId, data);
    }
  },

  async getAllUsers(): Promise<User[]> {
    try {
      const res = await fetch(`${API_BASE}/admin_actions.php?action=get_users`);
      const data = await this.safeJson(res);
      return data;
    } catch (err) {
      return MOCK_DB.getUsers();
    }
  },

  async getAdminMessages(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE}/admin_actions.php?action=get_messages`);
      return await this.safeJson(res);
    } catch (err) { 
      return JSON.parse(localStorage.getItem('rizq_contact_messages') || '[]'); 
    }
  },

  async verifyUser(userId: string, status: UserStatus): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/admin_actions.php?action=verify_user`, {
        method: 'POST',
        body: JSON.stringify({ userId, status }),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) {
      this.isDemoMode = true;
      const user = MOCK_DB.getUsers().find(u => u.id === userId);
      if (user) {
        // Trigger SMTP notification via backend
        fetch('/api/register-update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: user.name, email: user.email, status })
        }).catch(e => console.error("Email notification failed", e));
      }
      MOCK_DB.updateUser(userId, { status, verified: status === UserStatus.APPROVED });
    }
  },

  async submitContact(data: any): Promise<void> {
    // Send to SMTP backend
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch(e => console.error("SMTP contact failed", e));

    try {
      const res = await fetch(`${API_BASE}/contact_actions.php`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) {
      this.isDemoMode = true;
      const messages = JSON.parse(localStorage.getItem('rizq_contact_messages') || '[]');
      messages.push({ ...data, id: Date.now(), created_at: new Date().toISOString() });
      localStorage.setItem('rizq_contact_messages', JSON.stringify(messages));
    }
  },

  async forgotPassword(email: string): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/auth.php?action=forgot_password`, {
        method: 'POST',
        body: JSON.stringify({ email }),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) {
      this.isDemoMode = true;
      const users = MOCK_DB.getUsers();
      const user = users.find(u => u.email === email);
      if (!user) throw new Error("User with this email not found.");
      
      // Simulate sending email
      console.log(`[MOCK EMAIL] To: ${email}, Subject: Forgot Password, Body: Your password is: ${user.password}`);
      
      // We also trigger the SMTP backend if present
      const smtpRes = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: user.password })
      });
      
      if (!smtpRes.ok) {
        if (smtpRes.status === 503) {
          console.warn("SMTP Service Unconfigured. Please set SMTP_USER and SMTP_PASS in App Settings.");
        } else {
          console.error("Failed to trigger SMTP reset email.");
        }
      }
    }
  },

  async submitDonation(donationData: any): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/donation_actions.php`, {
        method: 'POST',
        body: JSON.stringify(donationData),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) {
      this.isDemoMode = true;
      const donations = JSON.parse(localStorage.getItem('rizq_donations') || '[]');
      const newDonation = {
        ...donationData,
        id: Math.random().toString(36).substr(2, 9),
        status: 'PENDING',
        createdAt: Date.now()
      };
      donations.push(newDonation);
      localStorage.setItem('rizq_donations', JSON.stringify(donations));
    }
  },

  async getAllDonations(): Promise<Donation[]> {
    try {
      const res = await fetch(`${API_BASE}/admin_actions.php?action=get_donations`);
      const data = await this.safeJson(res);
      // Ensure the dates are mapped cleanly to timestamp numbers
      return Array.isArray(data) ? data.map((d: any) => ({
        ...d,
        id: d.id.toString(),
        amount: parseFloat(d.amount),
        createdAt: d.createdAt ? new Date(d.createdAt).getTime() : Date.now()
      })) : [];
    } catch (err) {
      const donations = JSON.parse(localStorage.getItem('rizq_donations') || '[]');
      return donations;
    }
  },

  async verifyDonation(donationId: string, status: 'PENDING' | 'APPROVED'): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/admin_actions.php?action=verify_donation`, {
        method: 'POST',
        body: JSON.stringify({ donationId, status }),
        headers: { 'Content-Type': 'application/json' }
      });
      await this.safeJson(res);
    } catch (err) {
      this.isDemoMode = true;
      const donations = JSON.parse(localStorage.getItem('rizq_donations') || '[]');
      const updated = donations.map((d: any) => d.id === donationId ? { ...d, status } : d);
      localStorage.setItem('rizq_donations', JSON.stringify(updated));
    }
  },

  async sendListingCollectedEmail(emailData: { donorEmail: string, donorName: string, dishName: string, quantity: string, status: string }): Promise<void> {
    try {
      await fetch('/api/notify-listing-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailData)
      });
    } catch (e) {
      console.error("Failed to trigger collection status notification email", e);
    }
  }
};

