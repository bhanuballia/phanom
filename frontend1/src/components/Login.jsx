import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, LogIn, Smartphone, MessageSquare } from 'lucide-react';
import { sendFirebaseSmsOtp } from '../utils/firebasePhoneAuth';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, error, clearError, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Hybrid Mobile OTP (WhatsApp -> Firebase SMS Fallback) state
  const [loginMode, setLoginMode] = useState('email'); // 'email' | 'otp'
  const [otpStep, setOtpStep] = useState(1); // 1 = enter phone, 2 = enter OTP
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpChannel, setOtpChannel] = useState('whatsapp'); // 'whatsapp' | 'firebase_sms'
  const [firebaseConfirm, setFirebaseConfirm] = useState(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpInfo, setOtpInfo] = useState('');

  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

  const triggerFirebaseSms = async (phoneDigits) => {
    setOtpInfo('Sending OTP via SMS (Firebase)...');
    const confirmation = await sendFirebaseSmsOtp(phoneDigits, 'firebase-recaptcha-container');
    setFirebaseConfirm(confirmation);
    setOtpChannel('firebase_sms');
    setOtpStep(2);
    setOtpInfo('6-digit SMS OTP sent to your mobile number!');
  };

  const handleSendMobileOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpInfo('');
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 10) {
      setOtpError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setOtpLoading(true);
    try {
      const res = await fetch(`${apiBase}/auth/whatsapp-otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: digits }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to send OTP');

      if (data.fallback === 'firebase_sms') {
        await triggerFirebaseSms(digits);
      } else {
        setOtpChannel('whatsapp');
        setOtpStep(2);
        setOtpInfo(data.message || '6-digit OTP sent to your WhatsApp!');
      }
    } catch (err) {
      setOtpError(err.message || 'Could not send OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleManualSmsFallback = async () => {
    setOtpError('');
    setOtpLoading(true);
    try {
      await triggerFirebaseSms(phoneInput.replace(/\D/g, ''));
    } catch (err) {
      setOtpError(err.message || 'SMS fallback failed. Check Firebase config.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyMobileOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    if (otpInput.trim().length !== 6) {
      setOtpError('Please enter the 6-digit OTP.');
      return;
    }
    setOtpLoading(true);
    try {
      let data;
      if (otpChannel === 'firebase_sms' && firebaseConfirm) {
        const cred = await firebaseConfirm.confirm(otpInput.trim());
        const idToken = await cred.user.getIdToken();
        const res = await fetch(`${apiBase}/auth/firebase-phone-login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: phoneInput.replace(/\D/g, ''), idToken }),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.message || 'SMS verification failed');
      } else {
        const res = await fetch(`${apiBase}/auth/whatsapp-otp/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: phoneInput.replace(/\D/g, ''), otp: otpInput.trim() }),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Invalid OTP');
      }

      if (data.token && data.user) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = from;
      }
    } catch (err) {
      setOtpError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  // Get the redirect path from location state, or default to dashboard
  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(formData);
    if (result.success) {
      // Navigation will be handled by the useEffect below
    }
  };

  // Redirect based on user role after successful login
  useEffect(() => {
    if (user) {
      console.log('Login: User detected, determining redirect path. From:', from);

      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'astrologer') {
        // If they were trying to go to video-chat, let them go there
        if (from.startsWith('/video-chat')) {
          navigate(from);
        } else {
          // Otherwise, redirect them to the astrologer portal
          window.location.href = '/astrologer/dashboard';
        }
      } else {
        // For normal users, go to the requested page or dashboard
        navigate(from);
      }
    }
  }, [user, navigate, from]);

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      {/* Background Image */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: 'url(/images/log1.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed'
        }}
      >
      </div>

      <div className="max-w-md w-full space-y-8 p-8 glass-card rounded-2xl shadow-divine border border-astro-gold/20 mystical-glow relative z-10 bg-white/90 backdrop-blur-sm overflow-hidden">
        {/* Overlay Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-astro-gold/5 via-transparent to-divine-orange/5 opacity-50 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="mx-auto h-16 w-16 bg-gradient-to-br from-astro-gold to-divine-orange rounded-full flex items-center justify-center mystical-glow">
              <span className="flex items-center justify-center text-2xl">🕉</span>
            </div>
            <h2 className="flex items-center justify-center mt-6 text-3xl font-cinzel font-bold text-black">
              <span className="flex items-center justify-center">Welcome Back</span>
            </h2>
            <p className="flex items-center justify-center mt-2 text-sm text-black">
              <span className="flex items-center justify-center">Sign in to your sacred astrology account</span>
            </p>
            <p className="flex items-center justify-center mt-1 text-astro-gold font-hindi text-sm">
              <span className="flex items-center justify-center">नमस्ते (Namaste)</span>
            </p>
          </div>

          {/* Login Mode Toggle: Email vs Mobile OTP (WhatsApp / SMS) */}
          <div className="mt-6 grid grid-cols-2 gap-2 p-1 bg-amber-100/70 rounded-xl border border-amber-300/60">
            <button
              type="button"
              onClick={() => setLoginMode('email')}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                loginMode === 'email'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/60'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Email Login
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('otp');
                setOtpError('');
                setOtpInfo('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                loginMode === 'otp'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/60'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile OTP
            </button>
          </div>

          <div id="firebase-recaptcha-container" />

          {loginMode === 'otp' ? (
            <div className="mt-6 space-y-4">
              {otpError && (
                <div className="bg-red-500/15 border border-red-500/40 text-red-900 px-3.5 py-2.5 rounded-lg text-xs font-medium">
                  {otpError}
                </div>
              )}
              {otpInfo && (
                <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-900 px-3.5 py-2.5 rounded-lg text-xs font-medium">
                  {otpInfo}
                </div>
              )}

              {otpStep === 1 ? (
                <form onSubmit={handleSendMobileOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mobile Number (WhatsApp / SMS OTP)
                    </label>
                    <div className="flex items-center">
                      <span className="px-3 py-3 bg-slate-100 border border-r-0 border-astro-gold/30 rounded-l-lg text-sm font-bold text-slate-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 10-digit mobile number"
                        className="w-full px-3.5 py-3 border border-astro-gold/30 rounded-r-lg text-black bg-white/95 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-md transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    {otpLoading ? 'Sending OTP...' : 'Send OTP on WhatsApp / SMS'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyMobileOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Enter 6-Digit OTP ({otpChannel === 'whatsapp' ? 'WhatsApp' : 'SMS'})
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="6-digit OTP"
                      className="w-full px-4 py-3 border border-astro-gold/30 rounded-lg text-black bg-white/95 text-center tracking-[0.35em] font-bold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm shadow-md transition disabled:opacity-50 cursor-pointer"
                  >
                    {otpLoading ? 'Verifying...' : 'Verify & Sign In'}
                  </button>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => { setOtpStep(1); setOtpInput(''); setOtpError(''); }}
                      className="text-slate-600 hover:text-black font-semibold cursor-pointer"
                    >
                      Change Number
                    </button>
                    {otpChannel === 'whatsapp' && (
                      <button
                        type="button"
                        onClick={handleManualSmsFallback}
                        disabled={otpLoading}
                        className="text-indigo-700 hover:text-indigo-900 font-bold cursor-pointer"
                      >
                        Not on WhatsApp? Send SMS
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          ) : (
          <form className="mt-6 flex flex-col space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-black px-4 py-3 rounded-lg backdrop-blur-sm relative overflow-hidden">
                {/* Overlay Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-astro-gold/5 via-transparent to-divine-orange/5 opacity-50 pointer-events-none"></div>
                <p className="relative z-10 flex items-center justify-center text-black">{error}</p>
              </div>
            )}

            <div className="flex flex-col space-y-4">
              <div className="flex flex-col">
                <label htmlFor="email" className="sr-only">
                  Email address
                </label>
                <div className="relative flex items-center">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-600" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-astro-gold/30 placeholder-gray-500 text-black bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent backdrop-blur-sm"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label htmlFor="password" className="sr-only">
                  Password
                </label>
                <div className="relative flex items-center">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-600" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    className="appearance-none relative block w-full pl-10 pr-10 py-3 border border-astro-gold/30 placeholder-gray-500 text-black bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent backdrop-blur-sm"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <button
                      type="button"
                      className="text-gray-600 hover:text-gray-800"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-astro-dark bg-gradient-to-r from-astro-gold to-divine-orange hover:from-astro-gold-light hover:to-astro-gold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-astro-gold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 mystical-glow"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <span className="flex items-center justify-center">Sign In</span>
                )}
              </button>
            </div>

            <div className="flex items-center justify-center text-center">
              <p className="flex flex-wrap items-center justify-center text-sm text-black">
                <span className="flex items-center justify-center">Don't have an account?</span>{' '}
                <Link
                  to="/register"
                  className="flex items-center font-medium text-astro-gold hover:text-astro-gold-light transition-colors duration-200"
                >
                  Sign up here
                </Link>
              </p>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;