import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Activity,
  Bell,
  LogOut,
  UserCheck,
  Menu,
  X,
} from 'lucide-react';
import { useClinicStore } from '../store/useClinicStore';

export default function Navbar() {
  const {
    currentUser,
    notifications,
    logoutUser,
    markNotificationsRead,
  } = useClinicStore();

  const navigate = useNavigate();
  const location = useLocation();
  const [showNotifs, setShowNotifs] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const userNotifications = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id)
    : [];
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const handleOpenNotifs = () => {
    setShowNotifs(!showNotifs);
    if (!showNotifs && currentUser && unreadCount > 0) {
      markNotificationsRead(currentUser.id);
    }
  };

  const dashboardPath = currentUser ? `/${currentUser.role}` : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm transition group-hover:bg-teal-800">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              CareSync<span className="text-teal-700">Clinic</span>
            </span>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Outpatient Appointment &amp; Schedule Portal
            </p>
          </div>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/"
            className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
              location.pathname === '/'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            Home
          </Link>

          {!currentUser ? (
            <>
              <Link
                to="/login"
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  location.pathname === '/login'
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                Create Account
              </Link>
            </>
          ) : (
            <>
              <Link
                to={dashboardPath}
                className="flex items-center gap-1.5 rounded-xl bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
              >
                <UserCheck className="h-4 w-4 text-teal-700" />
                <span className="capitalize">{currentUser.role}</span> Dashboard
              </Link>

              <div className="relative">
                <button
                  onClick={handleOpenNotifs}
                  className="relative rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Notifications
                      </h4>
                      <button
                        onClick={() => setShowNotifs(false)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Close
                      </button>
                    </div>
                    {userNotifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        No notifications yet.
                      </p>
                    ) : (
                      <div className="max-h-60 space-y-2 overflow-y-auto">
                        {userNotifications.map((n) => (
                          <div
                            key={n.id}
                            className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs"
                          >
                            <p className="font-semibold text-slate-900">{n.title}</p>
                            <p className="mt-0.5 text-slate-600">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="space-y-2 border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          {!currentUser ? (
            <div className="flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2 text-center text-sm font-semibold text-slate-700"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl bg-teal-700 py-2 text-center text-sm font-semibold text-white"
              >
                Create Account
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1">
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-teal-700 capitalize"
              >
                {currentUser.role} Dashboard
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setMobileOpen(false);
                }}
                className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
