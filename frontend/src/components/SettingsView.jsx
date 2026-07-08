import { useState } from 'react';
import { User, Bell, Key, Moon, Globe, CheckCircle } from 'lucide-react';

export default function SettingsView({ user, onProfileUpdate }) {
  const [activeTab, setActiveTab] = useState('profile');

  // Profile Form State
  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    company: user?.company || '' // Add company if needed
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });
      const data = await res.json();
      if (!res.ok || data.statusCode) throw new Error(data.message || 'Failed to update profile');
      setSaveMessage({ type: 'success', text: 'Profile updated successfully!' });
      onProfileUpdate();
    } catch (err) {
      setSaveMessage({ type: 'error', text: err.message });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <img src="/logo.png" alt="RotriDASH Icon" className="h-10 w-auto object-contain mb-6" />
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 mt-2 text-sm">Manage your account, preferences, and API access.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Sidebar */}
        <div className="w-full md:w-64 space-y-1 border-r-2 border-slate-200 pr-6">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-4 font-mono text-xs uppercase tracking-widest font-semibold transition-colors border-r-[3px] -mr-[26px] ${
              activeTab === 'profile' ? 'border-slate-900 text-slate-900 bg-transparent' : 'border-transparent text-slate-400 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            My Profile
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`w-full flex items-center gap-3 px-4 py-4 font-mono text-xs uppercase tracking-widest font-semibold transition-colors border-r-[3px] -mr-[26px] ${
              activeTab === 'preferences' ? 'border-slate-900 text-slate-900 bg-transparent' : 'border-transparent text-slate-400 hover:text-slate-900'
            }`}
          >
            <Globe className="w-4 h-4" />
            Preferences
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-4 font-mono text-xs uppercase tracking-widest font-semibold transition-colors border-r-[3px] -mr-[26px] ${
              activeTab === 'notifications' ? 'border-slate-900 text-slate-900 bg-transparent' : 'border-transparent text-slate-400 hover:text-slate-900'
            }`}
          >
            <Bell className="w-4 h-4" />
            Notifications
          </button>
          <button
            onClick={() => setActiveTab('api')}
            className={`w-full flex items-center gap-3 px-4 py-4 font-mono text-xs uppercase tracking-widest font-semibold transition-colors border-r-[3px] -mr-[26px] ${
              activeTab === 'api' ? 'border-slate-900 text-slate-900 bg-transparent' : 'border-transparent text-slate-400 hover:text-slate-900'
            }`}
          >
            <Key className="w-4 h-4" />
            API & Security
          </button>
        </div>

        {/* Settings Content */}
        <div className="flex-1 bg-white border-l-[5px] border-blue-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] min-h-[500px]">
          {activeTab === 'profile' && (
            <div className="p-8 sm:p-12">
              <h2 className="text-lg font-semibold text-slate-900 mb-8">Profile Information</h2>
              <form onSubmit={handleProfileSubmit} className="max-w-md space-y-8">
                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Email Address</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 text-slate-400 font-mono text-sm cursor-not-allowed outline-none"
                  />
                  <p className="font-mono text-xs uppercase tracking-widest text-slate-400 mt-2">Email cannot be changed directly. Contact support.</p>
                </div>
                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileData.full_name}
                    onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                    className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={profileData.company}
                    onChange={(e) => setProfileData({ ...profileData, company: e.target.value })}
                    className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
                  />
                </div>

                <div className="pt-6 flex flex-col sm:flex-row items-center gap-6">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full sm:w-auto px-6 py-4 bg-slate-900 text-white font-mono text-xs uppercase tracking-widest hover:bg-slate-800 font-semibold transition-colors disabled:opacity-50 flex items-center justify-between group"
                  >
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                    <span className="ml-4 font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
                  </button>
                  {saveMessage && (
                    <span className={`font-mono text-xs uppercase tracking-widest font-semibold flex items-center gap-2 ${saveMessage.type === 'error' ? 'text-red-600' : 'text-green-600'}`}>
                      {saveMessage.type === 'success' && <CheckCircle className="w-4 h-4" />}
                      {saveMessage.text}
                    </span>
                  )}
                </div>
              </form>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="p-8 sm:p-12">
              <h2 className="text-lg font-semibold text-slate-900 mb-8">Application Preferences</h2>
              <div className="space-y-8 max-w-md">
                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Theme</label>
                  <select className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm cursor-pointer pr-6">
                    <option>System Default</option>
                    <option>Light Mode</option>
                    <option>Dark Mode</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Unit System</label>
                  <select className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm cursor-pointer pr-6">
                    <option>Metric (g, kg, cm)</option>
                    <option>Imperial (oz, lbs, in)</option>
                  </select>
                  <p className="font-mono text-xs uppercase tracking-widest text-slate-400 mt-2">Changes how calculator results are displayed.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="p-8 sm:p-12 flex flex-col items-center justify-center h-full text-center mt-12">
              <div className="w-16 h-16 bg-slate-50 text-slate-400 mb-6 flex items-center justify-center">
                <Bell className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Email Notifications</h3>
              <p className="text-slate-500 max-w-sm mt-2 font-mono text-sm">Notification preferences will be available in a future update.</p>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="p-8 sm:p-12 flex flex-col items-center justify-center h-full text-center mt-12">
              <div className="w-16 h-16 bg-slate-50 text-slate-400 mb-6 flex items-center justify-center">
                <Key className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">API Access</h3>
              <p className="text-slate-500 max-w-sm mt-2 font-mono text-sm">API key generation and webhooks are currently restricted to Enterprise organizations.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
