import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import AboutUs from './pages/AboutUs';
import OurAstrologers from './pages/OurAstrologers';
import AstrologerProfile from './pages/AstrologerProfile/AstrologerProfile';
import ZodiacSigns from './pages/ZodiacSigns';
import ContactUs from './pages/ContactUs';
import Kundali from './pages/Kundali';
import KundaliMatching from './pages/KundaliMatching';
import MatchmakingPage from './pages/MatchmakingPage';
import LoveCalculatorPage from './pages/LoveCalculatorPage';
import DailyCalendar from './pages/DailyCalendar';
import DailyPanchangPage from './pages/DailyPanchangPage';
import MonthlyCalendar from './pages/MonthlyCalendar';
import MonthlyPanchang from './pages/MonthlyPanchang';
import RelationshipHoroscopePage from './pages/RelationshipHoroscopePage';
import AdvanceMuhurtPage from './pages/AdvanceMuhurtPage';
import AdvancedNakshatraPage from './pages/AdvancedNakshatraPage';
import AdminDashboard from './Admin/AdminDashboard';
import AstrologerManagement from './Admin/AstrologerManagement';
import AddAstrologer from './Admin/AddAstrologer';
import EditAstrologer from './Admin/EditAstrologer';
import ViewAstrologer from './Admin/ViewAstrologer';
import AppointmentManagement from './Admin/AppointmentManagement';
import UGCVideoManagement from './Admin/UGCVideoManagement';
import N8nVideoManagement from './Admin/N8nVideoManagement';
import ProductManagement from './Admin/ProductManagement';
import AddProduct from './Admin/AddProduct';
import EditProduct from './Admin/EditProduct';
import CategoryManagement from './Admin/CategoryManagement';
import AIChatbot from './components/AIChatbot';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import BookingAppointment from './pages/BookingAppointment';
import VideoChat from './components/VideoChat';
import FirefoxCompatibilityNotice from './components/FirefoxCompatibilityNotice';
import UGCVideoPage from './pages/UGCVideoPage';
import Shop from './pages/Shop';
import HomePageVideoUpload from './Admin/HomePageVideoUpload';
import LordGaneshaImageUpload from './Admin/LordGaneshaImageUpload';
import KundaliMatchingBackgroundUpload from './Admin/KundaliMatchingBackgroundUpload';
import HomePageBackgroundUpload from './Admin/HomePageBackgroundUpload';
import LalKitab from './pages/LalKitab';
import Numerology from './pages/Numerology';
import NumerologyDashboardPage from './components/NumerologyDashboardPage';
import Palmistry from './pages/Palmistry';
import PalmistryCalculator from './pages/PalmistryCalculator';
import FaceReadingPage from './pages/FaceReadingPage';
import VastuShastra from './pages/VastuShastra';
import VastuAnalyzer from './pages/VastuAnalyzer';
import KPCalculator from './pages/KPCalculator';
import NadiPage from './pages/NadiPage';
import AskPrasanaPage from './pages/AskPrasanaPage';
import JapaMalaPage from './pages/JapaMalaPage';
import GargShutraPage from './pages/GargShutraPage';
import AsthPrashanaPage from './pages/AsthPrashanaPage';
import BrahamMuhurtPage from './pages/BrahamMuhurtPage';
import StudyPage from './pages/LifeCarrier/StudyPage';
import CarrierPage from './pages/LifeCarrier/CarrierPage';
import FinancePage from './pages/LifeCarrier/FinancePage';
import MarriagePage from './pages/LifeCarrier/MarriagePage';
import BusinessPage from './pages/LifeCarrier/BusinessPage';
import BusinessNamingPage from './pages/LifeCarrier/BusinessNamingPage';
import GeneralHealthPage from './pages/Health/GeneralHealthPage';
import ParentsHealthPage from './pages/Health/ParentsHealthPage';
import ChildrenHealthPage from './pages/Health/ChildrenHealthPage';
import SpouseHealthPage from './pages/Health/SpouseHealthPage';
import ManglikDoshaPage from './pages/Dosha/ManglikDoshaPage';
import KalSarpDoshaPage from './pages/Dosha/KalSarpDoshaPage';
import PitraDoshaPage from './pages/Dosha/PitraDoshaPage';
import SadesatiPage from './pages/Dosha/SadesatiPage';
import RahuDoshaPage from './pages/Dosha/RahuDoshaPage';
import KetuDoshaPage from './pages/Dosha/KetuDoshaPage';
import LoShuPage from './pages/Dosha/LoShuPage';
import LalKitabPage from './pages/Dosha/LalKitabPage';
import NakshatraPage from './pages/Speciality/NakshatraPage';
import IsthdevPage from './pages/Speciality/IsthdevPage';
import LKremediesPage from './pages/Speciality/LKremediesPage';
import AdvDoshaPage from './pages/Speciality/AdvDoshaPage';
import DigbalaPage from './pages/Speciality/DigbalaPage';
import YantraPage from './pages/Speciality/YantraPage';
import AscendentPage from './pages/Speciality/AscendentPage';
import AyurPage from './pages/Speciality/AyurPage';
import AuspiciousPage from './pages/Speciality/AuspiciousPage';
import SadeSatiStatusPage from './pages/Speciality/SadeSatiStatusPage';
import TithiPraveshPage from './pages/Speciality/TithiPraveshPage';
import DailyPage from './pages/Horoscope/DailyPage';
import MonthlyPage from './pages/Horoscope/MonthlyPage';
import YearlyPage from './pages/Horoscope/YearlyPage';
import AIAstrologer from './pages/AIAstrologer';
import LiveChat from './pages/LiveChat';
import LiveStream from './pages/LiveStream';
import LiveAstrologers from './pages/LiveAstrologers';
import PaymentPage from './pages/PaymentPage';
import LiveChatHistory from './Admin/LiveChatHistory';
import AuditReport from './Admin/AuditReport';
import KundaliHub from './pages/KundaliHub';
import TarotReading from './pages/TarotReading';
import D1ChartWindow from './pages/D1ChartWindow';
import D2ChartWindow from './pages/charts/D2ChartWindow';
import D3ChartWindow from './pages/charts/D3ChartWindow';
import D4ChartWindow from './pages/charts/D4ChartWindow';
import D7ChartWindow from './pages/charts/D7ChartWindow';
import D9ChartWindow from './pages/charts/D9ChartWindow';
import D10ChartWindow from './pages/charts/D10ChartWindow';
import D12ChartWindow from './pages/charts/D12ChartWindow';
import D16ChartWindow from './pages/charts/D16ChartWindow';
import D20ChartWindow from './pages/charts/D20ChartWindow';
import D24ChartWindow from './pages/charts/D24ChartWindow';
import D27ChartWindow from './pages/charts/D27ChartWindow';
import D30ChartWindow from './pages/charts/D30ChartWindow';
import D40ChartWindow from './pages/charts/D40ChartWindow';
import D45ChartWindow from './pages/charts/D45ChartWindow';
import D60ChartWindow from './pages/charts/D60ChartWindow';
import VimshottariDashaWindow from './pages/VimshottariDashaWindow';




import { BrowserDetector, FeatureDetector, FirefoxCompatibility } from './utils/browserCompatibility';
import WebTritWidget from './components/WebTritWidget';
import './App.css';

function App() {
  // Initialize browser compatibility features
  useEffect(() => {
    const browserInfo = BrowserDetector.getBrowserInfo();
    console.log('Browser detected:', browserInfo);

    // Check and log feature support
    const features = {
      backdropFilter: FeatureDetector.supportsBackdropFilter(),
      speechRecognition: FeatureDetector.supportsSpeechRecognition(),
      speechSynthesis: FeatureDetector.supportsSpeechSynthesis(),
      userMedia: FeatureDetector.supportsUserMedia(),
      secureContext: FeatureDetector.isSecureContext()
    };

    console.log('Feature support:', features);

    // Apply Firefox-specific fixes if needed
    if (BrowserDetector.isFirefox()) {
      console.log('Applying Firefox compatibility features...');
      FirefoxCompatibility.initializeFirefoxFeatures();

      // Show Firefox-specific notice if some features are limited
      if (!features.secureContext) {
        console.warn('Firefox: Secure context required for full functionality. Please use HTTPS.');
      }
    }

    // Store browser info globally for components to access
    window.browserCompatibility = {
      browser: browserInfo,
      features,
      isFirefox: BrowserDetector.isFirefox()
    };
  }, []);

  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/live-astrologers" element={<LiveAstrologers />} />

            {/* Protected Routes - Require Authentication */}
            <Route path="/about" element={<AboutUs />} />
            <Route path="/astrologers" element={<OurAstrologers />} />
            <Route path="/astrologers/:id" element={<AstrologerProfile />} />
            <Route path="/zodiac" element={<ZodiacSigns />} />
            <Route
              path="/kundali"
              element={
                <ProtectedRoute>
                  <Kundali />
                </ProtectedRoute>
              }
            />
            <Route
              path="/kundali-hub"
              element={<KundaliHub />}
            />
            <Route
              path="/chart/d1"
              element={<D1ChartWindow />}
            />
            <Route
              path="/chart/d2"
              element={<D2ChartWindow />}
            />
            <Route
              path="/chart/d3"
              element={<D3ChartWindow />}
            />
            <Route
              path="/chart/d4"
              element={<D4ChartWindow />}
            />
            <Route
              path="/chart/d7"
              element={<D7ChartWindow />}
            />
            <Route
              path="/chart/d9"
              element={<D9ChartWindow />}
            />
            <Route
              path="/chart/d10"
              element={<D10ChartWindow />}
            />
            <Route
              path="/chart/d12"
              element={<D12ChartWindow />}
            />
            <Route
              path="/chart/d16"
              element={<D16ChartWindow />}
            />
            <Route
              path="/chart/d20"
              element={<D20ChartWindow />}
            />
            <Route
              path="/chart/d24"
              element={<D24ChartWindow />}
            />
            <Route
              path="/chart/d27"
              element={<D27ChartWindow />}
            />
            <Route
              path="/chart/d30"
              element={<D30ChartWindow />}
            />
            <Route
              path="/chart/d40"
              element={<D40ChartWindow />}
            />
            <Route
              path="/chart/d45"
              element={<D45ChartWindow />}
            />
            <Route
              path="/chart/d60"
              element={<D60ChartWindow />}
            />
            <Route
              path="/chart/vimshottari"
              element={<VimshottariDashaWindow />}
            />

            <Route
              path="/kundali-matching"
              element={<MatchmakingPage />}
            />
            <Route
              path="/matchmaking"
              element={<MatchmakingPage />}
            />
            <Route
              path="/match-making"
              element={<MatchmakingPage />}
            />
            <Route
              path="/love-calculator"
              element={<LoveCalculatorPage />}
            />
            <Route
              path="/compatibility-hub"
              element={<LoveCalculatorPage />}
            />
            <Route
              path="/daily-calendar"
              element={<DailyCalendar />}
            />
            <Route
              path="/monthly-calendar"
              element={<MonthlyCalendar />}
            />
            <Route
              path="/daily-panchang"
              element={<DailyPanchangPage />}
            />
            <Route
              path="/monthly-panchang"
              element={<MonthlyPanchang />}
            />
            <Route
              path="/relationship-horoscope"
              element={<RelationshipHoroscopePage />}
            />
            <Route
              path="/advance-muhurt"
              element={<AdvanceMuhurtPage />}
            />
            <Route
              path="/advanced-nakshatra"
              element={<AdvancedNakshatraPage />}
            />
            <Route
              path="/lal-kitab"
              element={
                <ProtectedRoute>
                  <LalKitab />
                </ProtectedRoute>
              }
            />
            <Route
              path="/numerology"
              element={
                <ProtectedRoute>
                  <Numerology />
                </ProtectedRoute>
              }
            />
            <Route
              path="/numerology-dashboard"
              element={
                <ProtectedRoute>
                  <NumerologyDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/contact" element={<ContactUs />} />
            <Route
              path="/booking"
              element={
                <ProtectedRoute>
                  <BookingAppointment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/palmistry"
              element={
                <ProtectedRoute>
                  <PalmistryCalculator />
                </ProtectedRoute>
              }
            />
            <Route
              path="/palmistry-calculator"
              element={
                <ProtectedRoute>
                  <PalmistryCalculator />
                </ProtectedRoute>
              }
            />
            <Route
              path="/palmistry-consult"
              element={
                <ProtectedRoute>
                  <Palmistry />
                </ProtectedRoute>
              }
            />
            <Route
              path="/face-reading"
              element={
                <ProtectedRoute>
                  <FaceReadingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vastu-shastra"
              element={
                <ProtectedRoute>
                  <VastuShastra />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vastu-analyzer"
              element={
                <ProtectedRoute>
                  <VastuAnalyzer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/kp-calculator"
              element={<KPCalculator />}
            />
            <Route
              path="/kp-astrology"
              element={<KPCalculator />}
            />
            <Route
              path="/nadi-astrology"
              element={<NadiPage />}
            />
            <Route
              path="/nadi"
              element={<NadiPage />}
            />
            <Route
              path="/ask-prashna"
              element={<AskPrasanaPage />}
            />
            <Route
              path="/ask-prasana"
              element={<AskPrasanaPage />}
            />
            <Route
              path="/prashna"
              element={<AskPrasanaPage />}
            />
            <Route
              path="/japa-mala"
              element={<JapaMalaPage />}
            />
            <Route
              path="/japa"
              element={<JapaMalaPage />}
            />
            <Route
              path="/garg-shutra"
              element={<GargShutraPage />}
            />
            <Route
              path="/garga-sutra"
              element={<GargShutraPage />}
            />
            <Route
              path="/ashtamangala-prashna"
              element={<AsthPrashanaPage />}
            />
            <Route
              path="/ashtamangala-prasna"
              element={<AsthPrashanaPage />}
            />
            <Route
              path="/asth-prashana"
              element={<AsthPrashanaPage />}
            />
            <Route
              path="/brahma-muhurt"
              element={<BrahamMuhurtPage />}
            />
            <Route
              path="/braham-muhurt"
              element={<BrahamMuhurtPage />}
            />
            <Route
              path="/kundali-hub/study"
              element={<StudyPage />}
            />
            <Route
              path="/study-analysis"
              element={<StudyPage />}
            />
            <Route
              path="/kundali-hub/career"
              element={<CarrierPage />}
            />
            <Route
              path="/career-analysis"
              element={<CarrierPage />}
            />
            <Route
              path="/kundali-hub/finance"
              element={<FinancePage />}
            />
            <Route
              path="/finance-analysis"
              element={<FinancePage />}
            />
            <Route
              path="/kundali-hub/marriage"
              element={<MarriagePage />}
            />
            <Route
              path="/marriage-analysis"
              element={<MarriagePage />}
            />
            <Route
              path="/kundali-hub/business"
              element={<BusinessPage />}
            />
            <Route
              path="/business-analysis"
              element={<BusinessPage />}
            />
            <Route
              path="/kundali-hub/business-naming"
              element={<BusinessNamingPage />}
            />
            <Route
              path="/business-naming"
              element={<BusinessNamingPage />}
            />
            <Route
              path="/kundali-hub/general-health"
              element={<GeneralHealthPage />}
            />
            <Route
              path="/general-health"
              element={<GeneralHealthPage />}
            />
            <Route
              path="/kundali-hub/parents-health"
              element={<ParentsHealthPage />}
            />
            <Route
              path="/parents-health"
              element={<ParentsHealthPage />}
            />
            <Route
              path="/kundali-hub/children-health"
              element={<ChildrenHealthPage />}
            />
            <Route
              path="/children-health"
              element={<ChildrenHealthPage />}
            />
            <Route
              path="/kundali-hub/spouse-health"
              element={<SpouseHealthPage />}
            />
            <Route
              path="/spouse-health"
              element={<SpouseHealthPage />}
            />
            <Route
              path="/kundali-hub/manglik-dosha"
              element={<ManglikDoshaPage />}
            />
            <Route
              path="/manglik-dosha"
              element={<ManglikDoshaPage />}
            />
            <Route
              path="/kundali-hub/kalsarp-dosha"
              element={<KalSarpDoshaPage />}
            />
            <Route
              path="/kalsarp-dosha"
              element={<KalSarpDoshaPage />}
            />
            <Route
              path="/kundali-hub/pitra-dosha"
              element={<PitraDoshaPage />}
            />
            <Route
              path="/pitra-dosha"
              element={<PitraDoshaPage />}
            />
            <Route
              path="/kundali-hub/sadesati"
              element={<SadesatiPage />}
            />
            <Route
              path="/sadesati"
              element={<SadesatiPage />}
            />
            <Route
              path="/kundali-hub/rahu-dosha"
              element={<RahuDoshaPage />}
            />
            <Route
              path="/rahu-dosha"
              element={<RahuDoshaPage />}
            />
            <Route
              path="/kundali-hub/ketu-dosha"
              element={<KetuDoshaPage />}
            />
            <Route
              path="/ketu-dosha"
              element={<KetuDoshaPage />}
            />
            <Route
              path="/kundali-hub/loshu-grid"
              element={<LoShuPage />}
            />
            <Route
              path="/loshu-grid"
              element={<LoShuPage />}
            />
            <Route
              path="/kundali-hub/lal-kitab"
              element={<LalKitabPage />}
            />
            <Route
              path="/kundali-hub/nakshatra"
              element={<NakshatraPage />}
            />
            <Route
              path="/kundali-hub/ishta-dev"
              element={<IsthdevPage />}
            />
            <Route
              path="/kundali-hub/lk-remedies"
              element={<LKremediesPage />}
            />
            <Route
              path="/kundali-hub/adv-dosha"
              element={<AdvDoshaPage />}
            />
            <Route
              path="/kundali-hub/digbala"
              element={<DigbalaPage />}
            />
            <Route
              path="/kundali-hub/yantra"
              element={<YantraPage />}
            />
            <Route
              path="/kundali-hub/ascendant"
              element={<AscendentPage />}
            />
            <Route
              path="/kundali-hub/ayur-jyotish"
              element={<AyurPage />}
            />
            <Route
              path="/kundali-hub/auspicious-naming"
              element={<AuspiciousPage />}
            />
            <Route
              path="/kundali-hub/sadesati-status"
              element={<SadeSatiStatusPage />}
            />
            <Route
              path="/kundali-hub/tithi-pravesh"
              element={<TithiPraveshPage />}
            />
            <Route
              path="/kundali-hub/daily-horoscope"
              element={<DailyPage />}
            />
            <Route
              path="/kundali-hub/monthly-horoscope"
              element={<MonthlyPage />}
            />
            <Route
              path="/kundali-hub/yearly-horoscope"
              element={<YearlyPage />}
            />
            <Route
              path="/live-chat"
              element={
                <ProtectedRoute>
                  <LiveChat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/live/:astrologerId"
              element={
                <ProtectedRoute>
                  <LiveStream />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payment"
              element={
                <ProtectedRoute>
                  <PaymentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tarot-reading"
              element={
                <ProtectedRoute>
                  <TarotReading />
                </ProtectedRoute>
              }
            />



            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/homepage-video"
              element={
                <ProtectedRoute adminOnly>
                  <HomePageVideoUpload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/homepage-background"
              element={
                <ProtectedRoute adminOnly>
                  <HomePageBackgroundUpload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/lord-ganesha-image"
              element={
                <ProtectedRoute adminOnly>
                  <LordGaneshaImageUpload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/kundali-matching-background"
              element={
                <ProtectedRoute adminOnly>
                  <KundaliMatchingBackgroundUpload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/astrologers"
              element={
                <ProtectedRoute adminOnly>
                  <AstrologerManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/astrologers/new"
              element={
                <ProtectedRoute adminOnly>
                  <AddAstrologer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/astrologers/:id"
              element={
                <ProtectedRoute adminOnly>
                  <ViewAstrologer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/astrologers/:id/edit"
              element={
                <ProtectedRoute adminOnly>
                  <EditAstrologer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/appointments"
              element={
                <ProtectedRoute adminOnly>
                  <AppointmentManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/ugc-videos"
              element={
                <ProtectedRoute adminOnly>
                  <UGCVideoManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/n8n-videos"
              element={
                <ProtectedRoute adminOnly>
                  <N8nVideoManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute adminOnly>
                  <ProductManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products/new"
              element={
                <ProtectedRoute adminOnly>
                  <AddProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products/:id/edit"
              element={
                <ProtectedRoute adminOnly>
                  <EditProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute adminOnly>
                  <CategoryManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/live-chat-history"
              element={
                <ProtectedRoute adminOnly>
                  <LiveChatHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/audit-logs"
              element={
                <ProtectedRoute adminOnly>
                  <AuditReport />
                </ProtectedRoute>
              }
            />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/book-appointment"
              element={
                <ProtectedRoute>
                  <BookingAppointment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/video-chat/:appointmentId"
              element={
                <ProtectedRoute>
                  {(() => {
                    console.log('VideoChat route matched!');
                    console.log('Token:', localStorage.getItem('token'));
                    console.log('User:', localStorage.getItem('user'));
                    return <VideoChat />;
                  })()}
                </ProtectedRoute>
              }
            />

            {/* UGC Video Page - Public */}
            <Route path="/community-videos" element={<UGCVideoPage />} />
            <Route path="/ai-astrologer" element={<AIAstrologer />} />

            {/* Test route for debugging */}
            <Route
              path="/test-route"
              element={
                <div style={{ padding: '20px' }}>
                  <h1>Test Route Works!</h1>
                  <p>Token: {localStorage.getItem('token') ? 'Present' : 'Missing'}</p>
                  <p>User: {localStorage.getItem('user') || 'Not found'}</p>
                </div>
              }
            />

            {/* Redirect any unknown routes to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* AI Chatbot - Available on all pages except dedicated AI Astrologer page */}
          <ChatbotWrapper />
          
          {/* Live Astrologers Floating Button */}
          <LiveFloatingButton />

          {/* Firefox Compatibility Notice */}
          <FirefoxCompatibilityNotice />

          {/* WebTrit SIP Calling Widget 
          <WebTritWidget /> */}
        </div>
      </Router>
    </LanguageProvider>
  </AuthProvider>
  );
}

const ChatbotWrapper = () => {
  const location = useLocation();
  // Don't show floating chatbot on the dedicated AI Astrologer page or dedicated popup chart windows
  if (location.pathname === '/ai-astrologer' || location.pathname.startsWith('/chart/')) return null;
  return <AIChatbot />;
};

function LiveFloatingButton() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = React.useState(false);

  // Don't show redundant floating button on popup chart windows
  if (location.pathname.startsWith('/chart/')) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-2">
      {menuOpen && (
        <div className="bg-slate-900/95 backdrop-blur-md border border-amber-500/40 rounded-2xl shadow-2xl p-2.5 w-52 text-white flex flex-col gap-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 px-2 pt-0.5 pb-1 border-b border-white/10">
            Choose Live Mode
          </div>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/live-chat');
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/30 flex items-center gap-2.5 transition cursor-pointer"
          >
            <span className="text-base">💬</span>
            <div>
              <div className="text-sm font-bold leading-tight">Live Chat</div>
              <div className="text-[11px] text-slate-300">Instant text Q&amp;A</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/live-astrologers');
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/30 flex items-center gap-2.5 transition cursor-pointer"
          >
            <span className="text-base">📹</span>
            <div>
              <div className="text-sm font-bold leading-tight">Live Video Chat</div>
              <div className="text-[11px] text-slate-300">Watch &amp; ask live</div>
            </div>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="flex items-center justify-center gap-2 bg-slate-900/90 hover:bg-slate-800 text-white border border-red-500/50 shadow-lg shadow-red-500/20 px-5 py-3 rounded-full font-bold transition-all hover:scale-105 cursor-pointer"
      >
        <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
        LIVE
      </button>
    </div>
  );
};

export default App;