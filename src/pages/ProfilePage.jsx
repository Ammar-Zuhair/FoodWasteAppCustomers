import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { ProfileIcon, ArrowRightIcon } from '../components/icons/Icons';
import { getConsumerProfile, submitComplaint } from '../utils/api/consumer';
import { logout as logoutUser, getStoredUser } from '../utils/api/auth';

export default function ProfilePage() {
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintMessage, setComplaintMessage] = useState('');
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  // الحصول على البيانات المخزنة محلياً كـ fallback
  const storedUser = getStoredUser();

  // جلب البيانات من الـ Backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await getConsumerProfile();
        setProfile(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError('فشل في تحميل البيانات');
        // استخدام البيانات المحلية كـ fallback
        if (storedUser) {
          setProfile(storedUser);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const userName = profile?.name || storedUser?.name || 'المستخدم';
  const pointsBalance = profile?.points_balance || storedUser?.points_balance || 0;
  const totalSavings = profile?.total_savings || storedUser?.total_savings || 0;
  const co2Saved = profile?.co2_saved_kg || storedUser?.co2_saved_kg || 0;

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  // Format numbers for display
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return Math.round(num).toLocaleString('ar-SA');
  };

  const handleSubmitComplaint = async () => {
    if (!complaintSubject.trim() || !complaintMessage.trim()) {
      alert('يرجى ملء جميع الحقول');
      return;
    }
    setSubmittingComplaint(true);
    try {
      await submitComplaint({
        subject: complaintSubject,
        message: complaintMessage,
      });
      alert('تم إرسال الشكوى بنجاح! سنتواصل معك قريباً.');
      setShowComplaintModal(false);
      setComplaintSubject('');
      setComplaintMessage('');
    } catch (err) {
      alert(err.message || 'فشل في إرسال الشكوى');
    } finally {
      setSubmittingComplaint(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]" style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 24px)' }}>
      {/* Header Section - Cyan Gradient */}
      <header className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] px-6 pt-[calc(env(safe-area-inset-top,0px)+2rem)] pb-24 rounded-b-[4rem] relative z-0 shadow-2xl shadow-[#429EBD]/20">
        {/* Back Button */}
        <button
          onClick={() => navigate('/home')}
          className="absolute right-6 w-11 h-11 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-all z-20"
          style={{ top: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
        >
          <ArrowRightIcon className="w-5 h-5 text-white" />
        </button>

        <div className="flex flex-col items-center text-center pt-8">
          <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center border-4 border-white/30 shadow-2xl mb-4 relative group transition-transform active:scale-95">
            <ProfileIcon className="w-12 h-12 text-white" />
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 border-4 border-[#429EBD] rounded-full"></div>
          </div>

          {loading ? (
            <div className="h-10 w-40 bg-white/20 rounded-xl animate-pulse"></div>
          ) : (
            <h1 className="text-3xl  tracking-tight leading-tight">{userName}</h1>
          )}

          <p className="text-white/70 text-sm font-bold mt-1">{t('goldenMember')} • {t('memberSince')} 2024</p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="px-5 -mt-12 relative z-10">
        {/* Stats Cards - Glassmorphism Feel */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {loading ? (
            <>
              <div className="bg-[#2D2D2D] rounded-3xl p-4 h-20 animate-pulse"></div>
              <div className="bg-[#2D2D2D] rounded-3xl p-4 h-20 animate-pulse"></div>
              <div className="bg-[#2D2D2D] rounded-3xl p-4 h-20 animate-pulse"></div>
            </>
          ) : (
            <>

            </>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-4 text-center">
            <p className="text-red-400 text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Menu Section */}
        <div className="bg-white rounded-[2.5rem] p-4 shadow-xl shadow-slate-200 border border-slate-100 space-y-1">
          <MenuItem
            label={t('myOrders')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>}
            onClick={() => navigate('/orders')}
          />
          <MenuItem
            label="شاراتي وإنجازاتي"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" /></svg>}
            onClick={() => window.location.href = '/badges'}
          />
          <MenuItem
            label={t('favorites')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
          />
          <MenuItem
            label={t('notifications')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
          />
          <MenuItem
            label={t('languageLabel')}
            value={language === 'ar' ? 'العربية' : 'English'}
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5a7 7 0 001.246-10.748M2 19l2-2.5L2 14" /></svg>}
          />
          <MenuItem
            label="شكاوي واقتراحات"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
            onClick={() => setShowComplaintModal(true)}
          />
          <div className="pt-4 px-2">
            <button
              onClick={handleLogout}
              className="w-full h-14 bg-red-500/10 text-red-400 rounded-2xl font-black flex items-center justify-center gap-2 active:scale-95 transition-all border border-red-500/20"
            >
              <span>{t('logout')}</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </main>

      {/* Complaint Modal */}
      {showComplaintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-100" dir="rtl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-slate-800">شكاوي واقتراحات</h2>
              <button
                onClick={() => setShowComplaintModal(false)}
                className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#429EBD] mb-2">موضوع الشكوى</label>
                <input
                  type="text"
                  value={complaintSubject}
                  onChange={(e) => setComplaintSubject(e.target.value)}
                  placeholder="مثال: مشكلة في الطلب..."
                  className="w-full px-4 py-3 bg-[#F8F9FA] border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#429EBD]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#429EBD] mb-2">تفاصيل الشكوى</label>
                <textarea
                  value={complaintMessage}
                  onChange={(e) => setComplaintMessage(e.target.value)}
                  placeholder="اكتب شكواك أو اقتراحك بالتفصيل..."
                  rows={4}
                  className="w-full px-4 py-3 bg-[#F8F9FA] border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#429EBD] resize-none"
                />
              </div>

              <button
                onClick={handleSubmitComplaint}
                disabled={submittingComplaint}
                className="w-full bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-xl shadow-[#429EBD]/20"
              >
                {submittingComplaint ? (
                  <>
                    <span className="w-5 h-5 border-2 border-[#1A1A1A] border-t-transparent rounded-full animate-spin"></span>
                    <span>جاري الإرسال...</span>
                  </>
                ) : (
                  <>
                    <span>إرسال الشكوى</span>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function StatCard({ value, label, color, bg, icon, border, labelColor }) {
  // SVG Icons for stats
  const getIcon = () => {
    if (label.includes('نقاط') || label.toLowerCase().includes('point')) {
      return (
        <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.921-.755 1.688-1.54 1.118l-3.976-2.888a1 1 0 00-1.175 0l-3.976 2.888c-.784.57-1.838-.197-1.539-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      );
    }
    if (label.includes('توفير') || label.toLowerCase().includes('saved')) {
      return (
        <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    if (label.includes('co2') || label.includes('CO2')) {
      return (
        <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    }
    return null;
  };

  return (
    <div className={`${bg} ${border} rounded-2xl p-3 flex flex-col items-center justify-center shadow-lg transform transition-transform hover:scale-105 border`}>
      <div className="mb-1">
        {getIcon()}
      </div>
      <span className={`text-2xl font-black ${color} drop-shadow-sm`}>{value}</span>
      <span className={`text-[11px] font-bold ${labelColor || 'text-white/70'} mt-0.5 text-center leading-tight`}>{label}</span>
    </div>
  );
}

function MenuItem({ label, icon, value, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-[#429EBD]/5 rounded-[1.5rem] transition-all group active:scale-[0.98]"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-[#F8F9FA] rounded-xl flex items-center justify-center text-[#429EBD] group-hover:bg-[#429EBD] group-hover:text-white transition-all">
          {icon}
        </div>
        <div className="flex flex-col items-start text-right">
          <span className="font-black text-slate-800 text-sm">{label}</span>
          {value && <span className="text-[10px] font-bold text-[#429EBD]">{value}</span>}
        </div>
      </div>
      <svg className="w-4 h-4 text-slate-300 group-hover:text-[#429EBD] transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
    </button>
  );
}
