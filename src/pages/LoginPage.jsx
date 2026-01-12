import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../utils/api/auth';
import { ArrowRightIcon } from '../components/icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';

export default function LoginPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [backendIP, setBackendIP] = useState(localStorage.getItem('backend_ip') || '192.168.8.184');

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      const accountType = localStorage.getItem('account_type');
      if (accountType === 'supermarket_owner') {
        const onboardingCompleted = localStorage.getItem('onboarding_completed');
        if (onboardingCompleted !== 'true') {
          navigate('/owner-onboarding');
        } else {
          navigate('/owner/dashboard');
        }
      } else {
        navigate('/home');
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!phoneNumber.trim()) { setError(t('phoneRequired')); return; }
    if (!password.trim()) { setError(t('passwordRequired')); return; }

    let cleanPhone = phoneNumber.replace(/\s+/g, '').replace(/[^\d]/g, '');

    if (cleanPhone.length !== 9) {
      setError('رقم الهاتف يجب أن يكون 9 أرقام');
      return;
    }

    const fullPhoneNumber = `967${cleanPhone}`;

    setIsLoading(true);
    try {
      const response = await login(fullPhoneNumber, password);

      // توجيه المستخدم بناءً على نوع الحساب
      const accountType = response.user?.account_type || response.account_type || 'customer';

      if (accountType === 'supermarket_owner') {
        // إذا كان صاحب سوبر ماركت ولم يكمل الإعداد الأولي
        const onboardingCompleted = response.user?.onboarding_completed;
        if (!onboardingCompleted) {
          navigate('/owner-onboarding');
        } else {
          navigate('/owner/dashboard');
        }
      } else {
        navigate('/home');
      }
    } catch (err) {
      setError(err.message || 'فشل تسجيل الدخول. يرجى المحاولة مرة أخرى');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-dvh flex flex-col bg-[#F8F9FA] overflow-y-auto"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 24px)'
      }}
    >
      {/* Top Section with Cyan Gradient */}
      <div className="relative w-full h-56 flex-shrink-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6]"></div>

        {/* Decorative Elements */}
        <div className="absolute top-8 right-8 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
        <div className="absolute top-20 left-6 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>

        {/* Wave at Bottom */}
        <div className="absolute bottom-[-1px] left-0 w-full leading-none z-10">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full h-auto block">
            <path className="fill-[#F8F9FA]" d="M0,160L48,176C96,192,192,224,288,229.3C384,235,480,213,576,186.7C672,160,768,128,864,128C960,128,1056,160,1152,165.3C1248,171,1344,149,1392,138.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>

        {/* Settings Button */}
        <button
          onClick={() => setShowSettings(true)}
          className="absolute top-6 right-6 p-2.5 bg-white/20 backdrop-blur-md rounded-xl border border-white/20 hover:bg-white/30 transition-all z-[30] active:scale-95 shadow-lg"
        >
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>

        {/* Icon in Header */}
        <div className="absolute inset-0 flex items-center justify-center pb-10">
          <div className="p-5 bg-white rounded-3xl shadow-2xl shadow-[#429EBD]/20">
            <svg className="w-12 h-12 text-[#429EBD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main Content Section */}
      <div className="flex-1 flex flex-col px-6 -mt-6 relative z-20">
        {/* Title Area */}
        <div className="text-center mb-6 mt-4">
          <h1 className="text-3xl font-black text-slate-800 mb-2">{t('welcomeBack')}</h1>
          <p className="text-slate-500 font-medium text-base">{t('pleaseLogin')}</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 p-6 flex flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col space-y-5">

            {/* Phone Input */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#429EBD] block text-right pr-1">{t('phone')}</label>
              <input
                type="tel"
                placeholder="7XXXXXXXX"
                value={phoneNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^\d]/g, '');
                  if (value.length <= 9) setPhoneNumber(value);
                }}
                className="w-full h-14 bg-[#F8F9FA] rounded-2xl border border-slate-200 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/10 outline-none px-5 text-right font-bold text-lg text-slate-800 placeholder-slate-300 transition-all"
                dir="ltr"
              />
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#429EBD] block text-right pr-1">{t('password')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 bg-[#F8F9FA] rounded-2xl border border-slate-200 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/10 outline-none px-5 pr-14 text-right font-bold text-lg text-slate-800 placeholder-slate-300 transition-all"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-[#429EBD] transition-colors p-1 z-10"
                >
                  {showPassword ? (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268-2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                  ) : (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268-2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  )}
                </button>
              </div>
              <div className="flex justify-start">
                <Link to="/forgot-password" className="text-xs font-bold text-slate-400 hover:text-[#429EBD] transition-colors py-1 px-1">{t('forgotPassword')}</Link>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 text-red-400 rounded-2xl text-sm font-bold border border-red-500/20 flex items-center gap-3">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                {error}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-4 pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-14 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-2xl font-black text-lg shadow-lg shadow-[#429EBD]/20 hover:shadow-xl active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-70"
              >
                {isLoading ? (
                  <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                ) : (
                  <span>{t('login')}</span>
                )}
              </button>

              <div className="text-center text-sm text-slate-400 font-medium">
                {t('dontHaveAccount')}
              </div>

              <Link
                to="/register"
                className="block w-full h-14 bg-transparent border-2 border-[#429EBD]/30 text-[#429EBD] rounded-2xl font-bold text-base flex items-center justify-center hover:bg-[#429EBD]/5 transition-all active:scale-[0.98]"
              >
                {t('register')}
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Backend IP Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-md">
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl border border-slate-100">
            <h2 className="text-xl font-black text-[#429EBD] mb-6 text-right">إعدادات الاتصال</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-500 mb-2 text-right">عنوان IP للخادم</label>
                <input
                  type="text"
                  value={backendIP}
                  onChange={(e) => setBackendIP(e.target.value)}
                  className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-4 text-center font-bold text-[#429EBD] outline-none border-2 border-transparent focus:border-[#429EBD]"
                  placeholder="192.168.x.x"
                />
              </div>
              <button
                onClick={() => {
                  localStorage.setItem('backend_ip', backendIP);
                  setShowSettings(false);
                  window.location.reload();
                }}
                className="w-full h-14 bg-[#429EBD] text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all"
              >
                حفظ وإعادة التشغيل
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="w-full h-14 bg-transparent border border-slate-200 text-slate-400 rounded-2xl font-bold active:scale-95 transition-all"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
