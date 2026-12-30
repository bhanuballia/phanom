import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, User, Phone, Calendar, Clock, MapPin } from 'lucide-react';
import { geoAPI } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    dateOfBirth: '',
    timeOfBirth: '',
    placeOfBirth: '',
    country: '',
    state: '',
    city: '',
    role: 'client',
    // Hidden geo fields
    latitude: 0,
    longitude: 0,
    timezone: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [useDefaultBirthDetails, setUseDefaultBirthDetails] = useState(false);
  const { register, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const passwordChecks = {
    minLength: formData.password.length >= 8,
    hasUpper: /[A-Z]/.test(formData.password),
    hasLower: /[a-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password),
    hasSpecial: /[^A-Za-z0-9]/.test(formData.password),
  };
  const isPasswordStrong = Object.values(passwordChecks).every(Boolean);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) clearError();
    if (passwordError) setPasswordError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Enhanced client-side validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setPasswordError('Please enter a valid email address');
      return;
    }

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    // Validate password strength
    if (!isPasswordStrong) {
      setPasswordError(
        'Password must be at least 8 characters and include a Capital letter (A-Z), a small letter (a-z), a number (0-9), and a special character (e.g. @, &, %, #).'
      );
      return;
    }

    // Validate phone number
    const phoneRegex = /^[+]?[0-9]{10,15}$/;
    if (!phoneRegex.test(formData.phone.replace(/[\s()-]/g, ''))) {
      setPasswordError('Please enter a valid phone number (10-15 digits)');
      return;
    }

    // Validate birth date (not in future)
    const birthDate = new Date(formData.dateOfBirth);
    const today = new Date();
    if (birthDate >= today) {
      setPasswordError('Date of birth cannot be in the future');
      return;
    }

    // Validate age (minimum 13 years)
    const age = today.getFullYear() - birthDate.getFullYear();
    if (age < 13) {
      setPasswordError('You must be at least 13 years old to register');
      return;
    }

    const { confirmPassword, country, state, city, ...registrationData } = formData;
    
    if (useDefaultBirthDetails) {
      registrationData.timeOfBirth = '12:00';
      registrationData.placeOfBirth = 'New Delhi, Delhi, India';
      registrationData.latitude = 28.6139;
      registrationData.longitude = 77.2090;
      registrationData.timezone = 'Asia/Kolkata';
    } else {
      registrationData.placeOfBirth = `${city}, ${state}, ${country}`;
    }

    // Add timestamp and additional metadata
    const enhancedData = {
      ...registrationData,
      registrationSource: 'web_form',
      registrationTimestamp: new Date().toISOString(),
    };

    const result = await register(enhancedData);
    if (result.success) {
      // Show success message before navigation
      alert('✨ स्वागतम्! Registration successful! Welcome to our divine astrology community.');
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen lg:h-screen flex items-center justify-center py-3 px-4 lg:overflow-hidden relative">
      {/* Background Image */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/images/home4.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch relative z-10 lg:max-h-[calc(100vh-1.5rem)]">
        {/* Left Section: Signup Visual */}
        <div className="lg:col-span-4 bg-rose-100/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 overflow-hidden min-h-[260px]">
          <img
            src="/images/signup.gif"
            alt="Sign Up Animation"
            className="w-full h-full object-cover block"
          />
        </div>

        {/* Right Section: Registration Form */}
        <div className="lg:col-span-8 w-full p-5 bg-rose-100 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 flex flex-col justify-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="h-10 w-10 bg-gradient-to-br from-astro-gold to-divine-orange rounded-full flex items-center justify-center shadow-md shrink-0">
              <span className="text-lg">🕉</span>
            </div>
            <div className="text-left">
              <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-gray-900 leading-tight">
                Create Sacred Account
              </h2>
              <p className="text-xs text-gray-800 font-medium">
                Join our divine astrology community • <span className="text-astro-gold font-bold font-hindi">स्वागतम् (Welcome)</span>
              </p>
            </div>
          </div>

          <form className="mt-2 space-y-2.5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg text-xs">
                {error}
              </div>
            )}

            {passwordError && (
              <div className="bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg text-xs">
                {passwordError}
              </div>
            )}

            {/* Checkbox at top of form: I don't know my exact birth time or location */}
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-1.5">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  id="defaultBirthDetailsCheckbox"
                  checked={useDefaultBirthDetails}
                  onChange={(e) => setUseDefaultBirthDetails(e.target.checked)}
                  className="h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                />
                <span className="text-xs font-semibold text-gray-900">
                  I don't know my exact birth time or location (Use default time &amp; location)
                </span>
              </label>
              {useDefaultBirthDetails && (
                <p className="text-[11px] text-gray-700 mt-0.5 pl-5">
                  Default time (12:00 PM) and location (New Delhi, India) will be used for your profile.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-xs font-semibold text-gray-900 mb-0.5">
                  User Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-gray-900" />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    className="appearance-none relative block w-full pl-8 pr-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-gray-900 mb-0.5">
                  Email Address *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-gray-600" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="appearance-none relative block w-full pl-8 pr-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-xs font-semibold text-gray-900 mb-0.5">
                  Phone Number *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-gray-600" />
                  </div>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    className="appearance-none relative block w-full pl-8 pr-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Role */}
              <div>
                <label htmlFor="role" className="block text-xs font-semibold text-gray-900 mb-0.5">
                  User Role *
                </label>
                <select
                  id="role"
                  name="role"
                  required
                  className="appearance-none relative block w-full px-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="client" className="text-gray-900">Client</option>
                  <option value="astrologer" className="text-gray-900">Astrologer</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div className={useDefaultBirthDetails ? "md:col-span-2" : ""}>
                <label htmlFor="dateOfBirth" className="block text-xs font-semibold text-gray-900 mb-0.5">
                  Date of Birth *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <Calendar className="h-4 w-4 text-gray-600" />
                  </div>
                  <input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    required
                    className="appearance-none relative block w-full pl-8 pr-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-900 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Time of Birth - hidden if user checks default */}
              {!useDefaultBirthDetails && (
                <div>
                  <label htmlFor="timeOfBirth" className="block text-xs font-semibold text-gray-900 mb-0.5">
                    Time of Birth *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <Clock className="h-4 w-4 text-gray-600" />
                    </div>
                    <input
                      id="timeOfBirth"
                      name="timeOfBirth"
                      type="time"
                      required={!useDefaultBirthDetails}
                      className="appearance-none relative block w-full pl-8 pr-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-900 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                      value={formData.timeOfBirth}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Place of Birth (Country, State, City) - hidden if user checks default */}
            {!useDefaultBirthDetails && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="country" className="block text-xs font-semibold text-gray-900 mb-0.5">
                    Country *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <MapPin className="h-4 w-4 text-gray-600" />
                    </div>
                    <input
                      id="country"
                      name="country"
                      type="text"
                      required={!useDefaultBirthDetails}
                      className="appearance-none relative block w-full pl-8 pr-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                      placeholder="Enter country"
                      value={formData.country}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="state" className="block text-xs font-semibold text-gray-900 mb-0.5">
                    State *
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    required={!useDefaultBirthDetails}
                    className="appearance-none relative block w-full px-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                    placeholder="Enter state"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="city" className="block text-xs font-semibold text-gray-900 mb-0.5">
                    City *
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    required={!useDefaultBirthDetails}
                    className="appearance-none relative block w-full px-2.5 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                    placeholder="Enter city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div className="space-y-1.5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="password" className="block text-xs font-semibold text-gray-900 mb-0.5">
                    Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-600" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      className="appearance-none relative block w-full pl-8 pr-8 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                      placeholder="Min 8 chars (A-Z, a-z, 0-9, @&%#)"
                      value={formData.password}
                      onChange={handleChange}
                    />
                    <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center">
                      <button
                        type="button"
                        className="text-gray-900 hover:text-gray-700"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-xs font-semibold text-gray-900 mb-0.5">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-600" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      className="appearance-none relative block w-full pl-8 pr-8 py-1.5 text-sm border border-gray-300 placeholder-gray-500 text-gray-900 bg-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-astro-gold focus:border-transparent transition-all duration-200"
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                    <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center">
                      <button
                        type="button"
                        className="text-gray-500 hover:text-gray-700"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Password Requirements Checklist */}
              <div className="bg-white/70 border border-amber-300/70 rounded-lg px-2.5 py-1.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <span className="font-semibold text-gray-800">Password rules:</span>
                  <span className={passwordChecks.minLength ? 'text-emerald-700 font-semibold' : 'text-gray-600'}>
                    {passwordChecks.minLength ? '✓' : '•'} 8+ chars
                  </span>
                  <span className={passwordChecks.hasUpper ? 'text-emerald-700 font-semibold' : 'text-gray-600'}>
                    {passwordChecks.hasUpper ? '✓' : '•'} Capital (A-Z)
                  </span>
                  <span className={passwordChecks.hasLower ? 'text-emerald-700 font-semibold' : 'text-gray-600'}>
                    {passwordChecks.hasLower ? '✓' : '•'} Small (a-z)
                  </span>
                  <span className={passwordChecks.hasNumber ? 'text-emerald-700 font-semibold' : 'text-gray-600'}>
                    {passwordChecks.hasNumber ? '✓' : '•'} Number (0-9)
                  </span>
                  <span className={passwordChecks.hasSpecial ? 'text-emerald-700 font-semibold' : 'text-gray-600'}>
                    {passwordChecks.hasSpecial ? '✓' : '•'} Special (@,&,%,#,etc.)
                  </span>
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-base font-bold rounded-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.01] shadow-lg"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-800 font-medium">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-bold text-astro-gold hover:text-astro-gold-dark transition-colors duration-200"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;