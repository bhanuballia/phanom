import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import api, { adminAPI } from '../services/api';
import {
  Users,
  Star,
  Calendar,
  TrendingUp,
  UserPlus,
  Settings,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Play,
  Zap,
  Edit,
  Trash2,
  ShoppingCart,
  Tag,
  Image as ImageIcon,
  MessageSquare
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAstrologers: 0,
    totalAppointments: 0,
    appointmentsByStatus: [],
    monthlyAppointments: [],
    topAstrologers: [],
    revenueSummary: { todayRevenue: 0, monthlyRevenue: 0, totalWalletBalance: 0, pendingPayouts: 0 },
    systemHealth: { node: true, mongodb: true, pythonEngine: false, geminiApi: false },
    pendingAstrologers: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isReindexingRag, setIsReindexingRag] = useState(false);

  const handleReindexVedicRag = async () => {
    if (isReindexingRag) return;
    setIsReindexingRag(true);
    try {
      const res = await api.post('/admin/reindex-rag', {}, { timeout: 240000 });
      alert(`✅ ${res.data?.message || 'Vedic PDF RAG index refreshed!'}`);
    } catch (err) {
      console.error('RAG re-index error:', err);
      alert(`❌ Re-index failed: ${err?.response?.data?.message || err.message}`);
    } finally {
      setIsReindexingRag(false);
    }
  };
  const [announcementText, setAnnouncementText] = useState(() => localStorage.getItem('siteAnnouncementBanner') || '');
  const [announcementSaved, setAnnouncementSaved] = useState(false);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getStats();
      setStats((prev) => ({ ...prev, ...response.data }));
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to fetch admin statistics');
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAnnouncement = () => {
    if (announcementText.trim()) {
      localStorage.setItem('siteAnnouncementBanner', announcementText.trim());
    } else {
      localStorage.removeItem('siteAnnouncementBanner');
    }
    setAnnouncementSaved(true);
    setTimeout(() => setAnnouncementSaved(false), 2500);
  };

  const handleApprovePendingAstrologer = async (astro) => {
    try {
      const targetId = astro.userId || astro._id;
      await adminAPI.updateAstrologer(targetId, { isVerified: true, status: 'active' });
      fetchAdminStats();
    } catch (err) {
      alert('Failed to approve astrologer: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleRejectPendingAstrologer = async (astro) => {
    if (!window.confirm(`Remove pending astrologer "${astro.name || astro.email}"?`)) return;
    try {
      await adminAPI.deleteAstrologer(astro.userId || astro._id);
      fetchAdminStats();
    } catch (err) {
      alert('Failed to reject astrologer: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleExportDashboardCsv = () => {
    const rev = stats.revenueSummary || {};
    const rows = [
      ['Metric', 'Value'],
      ['Total Users', stats.totalUsers],
      ['Total Astrologers', stats.totalAstrologers],
      ['Total Appointments', stats.totalAppointments],
      ['Today Revenue (INR)', rev.todayRevenue || 0],
      ['Monthly Revenue (INR)', rev.monthlyRevenue || 0],
      ['Total User Wallet Balance (INR)', rev.totalWalletBalance || 0],
      ['Pending Astrologer Payouts (INR)', rev.pendingPayouts || 0],
      [],
      ['Month', 'Appointments'],
      ...(stats.monthlyAppointments || []).map((m) => [`${m._id?.month}/${m._id?.year}`, m.count])
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AstroJi_Admin_Dashboard_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'cancelled': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'scheduled': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default: return <Calendar className="h-4 w-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-astro-dark celestial-bg yantra-bg overflow-hidden">
        <Navigation />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-black text-xl">Loading admin dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-astro-dark celestial-bg yantra-bg overflow-hidden">
      {/* Cosmic Background Elements */}
      <div className="fixed inset-0 opacity-30">
        <div className="absolute top-10 left-10 w-32 h-32 border border-astro-gold rounded-full opacity-20 floating-element"></div>
        <div className="absolute top-1/4 right-20 w-24 h-24 border border-cosmic-pink rounded-full opacity-15 floating-element" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/3 left-1/4 w-16 h-16 border border-astro-purple rounded-full opacity-25 floating-element" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Zodiac Background */}
      <div className="zodiac-bg fixed inset-0"></div>
      <div className="om-pattern fixed inset-0"></div>

      <Navigation />

      <div className="relative z-10 pt-[88px] sm:pt-[96px] pb-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header + Refresh & CSV Export */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-cinzel font-bold text-black mb-1">
                Admin <span className="divine-text">Dashboard</span>
              </h1>
              <p className="text-black text-sm">
                Manage astrologers, appointments, revenue &amp; live system health
                {lastUpdated && <span className="ml-2 text-xs text-gray-600">• Updated {lastUpdated.toLocaleTimeString()}</span>}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={fetchAdminStats}
                className="px-4 py-2 rounded-xl bg-white hover:bg-gray-100 text-black text-xs font-bold border border-gray-300 shadow-xs transition cursor-pointer"
              >
                🔄 Refresh Stats
              </button>
              <button
                onClick={handleReindexVedicRag}
                disabled={isReindexingRag}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                title="Re-scan frontend1/pdf and refresh Silent Vedic RAG index live"
              >
                {isReindexingRag ? '⏳ Indexing PDFs...' : '📚 Re-Index Vedic PDFs'}
              </button>
              <button
                onClick={handleExportDashboardCsv}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                📥 Export CSV
              </button>
            </div>
          </div>

          {/* Live System Health Status Bar */}
          <div className="glass-card rounded-xl p-3.5 mb-6 border border-gray-200 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-black">Live System Health:</span>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
              {[
                ['Node Backend (5000)', stats.systemHealth?.node !== false],
                ['Python Swiss Ephemeris (8000)', Boolean(stats.systemHealth?.pythonEngine)],
                ['MongoDB', Boolean(stats.systemHealth?.mongodb)],
                ['Gemini AI API', Boolean(stats.systemHealth?.geminiApi)]
              ].map(([label, ok]) => (
                <span
                  key={label}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${
                    ok ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-rose-50 text-rose-800 border-rose-300'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${ok ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-100 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="glass-card rounded-xl p-6 mystical-glow border border-astro-gold/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black text-sm">Total Users</p>
                  <p className="text-2xl font-bold text-black">{stats.totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-astro-gold" />
              </div>
            </div>

            <div className="glass-card rounded-xl p-6 mystical-glow border border-astro-purple/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black text-sm">Total Astrologers</p>
                  <p className="text-2xl font-bold text-black">{stats.totalAstrologers}</p>
                </div>
                <Star className="h-8 w-8 text-astro-purple" />
              </div>
            </div>

            <div className="glass-card rounded-xl p-6 mystical-glow border border-cosmic-pink/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black text-sm">Total Appointments</p>
                  <p className="text-2xl font-bold text-black">{stats.totalAppointments}</p>
                </div>
                <Calendar className="h-8 w-8 text-cosmic-pink" />
              </div>
            </div>

            <div className="glass-card rounded-xl p-6 mystical-glow border border-mystic-indigo/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black text-sm">Today&apos;s Revenue</p>
                  <p className="text-2xl font-bold text-emerald-700">₹{(stats.revenueSummary?.todayRevenue || 0).toLocaleString()}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Real Revenue & Wallet Overview Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="glass-card rounded-xl p-5 border border-emerald-300/60">
              <p className="text-xs font-bold uppercase text-gray-600">Monthly Revenue</p>
              <p className="text-2xl font-extrabold text-emerald-800 mt-1">₹{(stats.revenueSummary?.monthlyRevenue || 0).toLocaleString()}</p>
            </div>
            <div className="glass-card rounded-xl p-5 border border-blue-300/60">
              <p className="text-xs font-bold uppercase text-gray-600">Total User Wallet Balance</p>
              <p className="text-2xl font-extrabold text-blue-800 mt-1">₹{(stats.revenueSummary?.totalWalletBalance || 0).toLocaleString()}</p>
            </div>
            <div className="glass-card rounded-xl p-5 border border-amber-300/60">
              <p className="text-xs font-bold uppercase text-gray-600">Pending Astrologer Payouts</p>
              <p className="text-2xl font-extrabold text-amber-800 mt-1">₹{(stats.revenueSummary?.pendingPayouts || 0).toLocaleString()}</p>
            </div>
          </div>

          {/* Interactive Monthly Trend Chart + Broadcast Banner + Pending Approvals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Monthly Appointments Trend Chart */}
            <div className="glass-card rounded-xl p-6 border border-gray-200">
              <h3 className="text-base font-bold text-black mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-indigo-600" />
                Monthly Appointments Trend
              </h3>
              {Array.isArray(stats.monthlyAppointments) && stats.monthlyAppointments.length > 0 ? (() => {
                const ordered = [...stats.monthlyAppointments].reverse();
                const maxVal = Math.max(1, ...ordered.map((m) => m.count || 0));
                return (
                  <div className="flex items-end gap-2.5 h-40 pt-4">
                    {ordered.map((m, idx) => {
                      const pct = Math.max(8, Math.round(((m.count || 0) / maxVal) * 100));
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <span className="text-[10px] font-bold text-indigo-900">{m.count}</span>
                          <div
                            title={`${m._id?.month}/${m._id?.year}: ${m.count} appointments`}
                            className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-indigo-600 to-amber-500 transition-all"
                            style={{ height: `${pct}%` }}
                          />
                          <span className="text-[10px] font-semibold text-gray-600">{m._id?.month}/{String(m._id?.year || '').slice(-2)}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })() : (
                <p className="text-xs text-gray-600">No monthly appointment data yet.</p>
              )}
            </div>

            {/* Quick Broadcast Announcement / Offer Banner Control */}
            <div className="glass-card rounded-xl p-6 border border-amber-300/70 space-y-3">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                📢 Quick Broadcast Announcement / Offer Banner
              </h3>
              <p className="text-xs text-gray-700">Post a site-wide festival offer or maintenance notice (e.g., &ldquo;Navratri Special: 20% Off 100-Page Kundali&rdquo;).</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="Enter banner message..."
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-gray-300 bg-white text-black"
                />
                <button
                  onClick={handleSaveAnnouncement}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
                <button
                  onClick={() => { setAnnouncementText(''); localStorage.removeItem('siteAnnouncementBanner'); }}
                  className="px-3 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-black text-xs font-bold cursor-pointer"
                >
                  Clear
                </button>
              </div>
              {announcementSaved && <p className="text-xs font-bold text-emerald-700">✅ Broadcast banner updated!</p>}
              {announcementText && (
                <div className="p-2.5 rounded-lg bg-amber-100 border border-amber-300 text-xs font-bold text-amber-950 text-center">
                  Preview: {announcementText}
                </div>
              )}
            </div>
          </div>

          {/* Pending Astrologer Approvals Queue */}
          {Array.isArray(stats.pendingAstrologers) && stats.pendingAstrologers.length > 0 && (
            <div className="glass-card rounded-xl p-6 mb-8 border border-amber-300">
              <h3 className="text-base font-bold text-black mb-3">
                ⏳ Pending Astrologer Approvals ({stats.pendingAstrologers.length})
              </h3>
              <div className="space-y-2">
                {stats.pendingAstrologers.map((astro) => (
                  <div key={astro._id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white border border-gray-200 text-xs">
                    <div>
                      <div className="font-bold text-black">{astro.name || 'Unnamed Astrologer'}</div>
                      <div className="text-gray-600">{astro.email || ''} • {astro.specialization || 'Vedic Astrology'}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprovePendingAstrologer(astro)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleRejectPendingAstrologer(astro)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <Link
              to="/admin/astrologers/new"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-astro-gold/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <UserPlus className="h-12 w-12 text-astro-gold group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Add New Astrologer</h3>
              <p className="text-black text-center">Create a new astrologer account</p>
            </Link>

            <Link
              to="/admin/astrologers"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-astro-purple/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <Settings className="h-12 w-12 text-astro-purple group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Manage Astrologers</h3>
              <p className="text-black text-center">Edit and manage astrologer profiles</p>
            </Link>

            <Link
              to="/admin/appointments"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-cosmic-pink/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <BarChart3 className="h-12 w-12 text-cosmic-pink group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Manage Appointments</h3>
              <p className="text-black text-center">View and manage all appointments</p>
            </Link>

            <Link
              to="/admin/ugc-videos"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-mystic-indigo/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <Play className="h-12 w-12 text-mystic-indigo group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Manage UGC Videos</h3>
              <p className="text-black text-center">Review and manage user videos</p>
            </Link>



            {/* New Home Page Video Upload Link */}
            <Link
              to="/admin/homepage-video"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-cosmic-pink/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <Play className="h-12 w-12 text-cosmic-pink group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Home Page Video</h3>
              <p className="text-black text-center">Upload videos for home page</p>
            </Link>

            {/* Lord Ganesha Image Upload Link */}
            <Link
              to="/admin/lord-ganesha-image"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-astro-gold/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <Star className="h-12 w-12 text-astro-gold group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Lord Ganesha Image</h3>
              <p className="text-black text-center">Upload Lord Ganesha image for Kundali Matching</p>
            </Link>




            {/* Shopping Portal Links */}
            <Link
              to="/admin/products"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-astro-gold/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <ShoppingCart className="h-12 w-12 text-astro-gold group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Manage Products</h3>
              <p className="text-black text-center">Add and manage spiritual products</p>
            </Link>

            <Link
              to="/admin/categories"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-astro-purple/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <Tag className="h-12 w-12 text-astro-purple group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Manage Categories</h3>
              <p className="text-black text-center">Organize product categories</p>
            </Link>

            <Link
              to="/admin/live-chat-history"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-amber-500/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <MessageSquare className="h-12 w-12 text-amber-500 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Chat Monitoring</h3>
              <p className="text-black text-center">View all user-astrologer chats</p>
            </Link>

            <Link
              to="/admin/audit-logs"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-red-500/20 group"
            >
              <div className="flex items-center justify-center mb-4">
                <Clock className="h-12 w-12 text-red-500 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Audit Logs</h3>
              <p className="text-black text-center">Track Astro Tools usage logs</p>
            </Link>
            <Link
              to="/admin/astrologers"
              className="glass-card rounded-xl p-6 hover:shadow-mystical transition-all duration-300 transform hover:scale-105 border border-amber-500/30 group"
            >
              <div className="flex items-center justify-center mb-4 text-4xl">🔓</div>
              <h3 className="text-xl font-semibold text-black text-center mb-2">Reset Device Lock</h3>
              <p className="text-black text-center">Unlock astrologer devices &amp; force logout</p>
            </Link>
          </div>

          {/* Astrologer Management Quick Actions */}
          <div className="glass-card rounded-xl p-6 mb-8 mystical-glow border border-astro-gold/20">
            <h3 className="text-xl font-semibold text-black mb-4">Astrologer Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/admin/astrologers/new"
                className="flex items-center justify-center p-4 bg-gradient-to-r from-astro-gold/20 to-divine-orange/20 rounded-lg border border-astro-gold/30 hover:shadow-mystical transition-all duration-300"
              >
                <UserPlus className="h-5 w-5 text-astro-gold mr-2" />
                <span className="text-black font-medium">Add New Astrologer</span>
              </Link>
              <Link
                to="/admin/astrologers"
                className="flex items-center justify-center p-4 bg-gradient-to-r from-astro-purple/20 to-mystic-indigo/20 rounded-lg border border-astro-purple/30 hover:shadow-mystical transition-all duration-300"
              >
                <Edit className="h-5 w-5 text-astro-purple mr-2" />
                <span className="text-black font-medium">Edit Astrologers</span>
              </Link>
              <Link
                to="/admin/astrologers"
                className="flex items-center justify-center p-4 bg-gradient-to-r from-red-500/20 to-red-600/20 rounded-lg border border-red-500/30 hover:shadow-mystical transition-all duration-300"
              >
                <Trash2 className="h-5 w-5 text-red-400 mr-2" />
                <span className="text-black font-medium">Delete Astrologers</span>
              </Link>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Appointment Status Breakdown */}
            <div className="glass-card rounded-xl p-6 mystical-glow border border-astro-gold/20">
              <h3 className="text-xl font-semibold text-black mb-4">Appointment Status</h3>
              <div className="space-y-3">
                {stats.appointmentsByStatus.map((status, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(status._id)}
                      <span className="text-black capitalize">{status._id.replace('_', ' ')}</span>
                    </div>
                    <span className="text-black font-semibold">{status.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Astrologers */}
            <div className="glass-card rounded-xl p-6 mystical-glow border border-astro-purple/20">
              <h3 className="text-xl font-semibold text-black mb-4">Top Performing Astrologers</h3>
              <div className="space-y-3">
                {stats.topAstrologers.map((astrologer, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-astro-gold to-divine-orange rounded-full flex items-center justify-center text-astro-dark font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-black font-medium">{astrologer.name}</p>
                        <p className="text-black text-sm">{astrologer.email}</p>
                      </div>
                    </div>
                    <span className="text-astro-gold font-semibold">{astrologer.appointmentCount} sessions</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;