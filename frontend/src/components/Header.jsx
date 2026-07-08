import { User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Header({ user, onLogout, onProfileUpdate }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="bg-white border-b-2 border-slate-200 h-16 flex items-center justify-between px-8 sticky top-0 z-50">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
               <img src="/logo.png" alt="RotriDASH Logo" className="h-8 w-auto object-contain brightness-0 hover:opacity-80 transition-opacity" />
               <div className="font-bold text-lg text-slate-900 tracking-widest ml-2">RotriDASH</div>
            </div>
            <div className="h-6 w-[2px] bg-slate-200"></div>
            <nav className="hidden md:flex gap-4">
              {['Dashboard', 'Analysis', 'Reports'].map((t, i) => (
                <Link key={i} to={t==='Dashboard'?'/':`/${t.toLowerCase()}`} className={`px-2 py-2 text-xs font-mono uppercase tracking-widest font-semibold transition-colors border-b-[3px] -mb-[2px] ${i===0 ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-900'}`}>{t}</Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 py-1 px-2 transition-colors border-0"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-xs uppercase tracking-widest font-bold text-slate-900 leading-tight">{user?.full_name || user?.email?.split('@')[0] || 'Analyst'}</div>
                  <div className="text-xs uppercase tracking-widest text-slate-400 font-mono font-semibold">{user?.role?.replace('_', ' ') || 'OPERATOR'}</div>
                </div>
                <div className="w-9 h-9 bg-slate-900 text-white flex items-center justify-center font-bold font-mono">
                  {user?.full_name?.charAt(0) || user?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 py-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)]">
                  <Link to="/settings" onClick={() => setDropdownOpen(false)} className="w-full text-left px-4 py-3 text-xs font-mono uppercase tracking-widest font-semibold text-slate-500 hover:text-slate-900 hover:bg-slate-50 flex items-center gap-3 transition-colors">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button onClick={onLogout} className="w-full text-left px-4 py-3 text-xs font-mono uppercase tracking-widest font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors mt-1 border-t-2 border-slate-100 pt-3">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
    </header>
  );
}
