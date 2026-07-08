import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout({ user, onLogout, onProfileUpdate }) {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans">
      <Header user={user} onLogout={onLogout} onProfileUpdate={onProfileUpdate} />
      <div className="flex flex-1">
        <Sidebar user={user} />
        <main className="flex-1 p-8 overflow-y-auto h-[calc(100vh-4rem)] bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
