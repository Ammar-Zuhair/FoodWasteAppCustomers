import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowRightIcon } from '../components/icons/Icons';

export default function WelcomePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F9FA] overflow-hidden relative">
      {/* Top Section with Cyan Background */}
      <div className="absolute top-0 left-0 w-full h-[60%] z-0">
        {/* Cyan Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6]"></div>

        {/* Decorative Elements */}
        <div className="absolute top-20 right-[-10%] w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-[-5%] w-48 h-48 bg-[#1A1A1A]/5 rounded-full blur-2xl"></div>

        {/* Wave Shape at Bottom */}
        <div className="absolute bottom-[-1px] left-0 w-full leading-none z-10">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full h-auto block">
            <path className="fill-[#F8F9FA]" d="M0,160L48,176C96,192,192,224,288,229.3C384,235,480,213,576,186.7C672,160,768,128,864,128C960,128,1056,160,1152,165.3C1248,171,1344,149,1392,138.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>

        {/* Logo Centered */}
        <div className="absolute inset-0 flex items-center justify-center pb-20">
          <div className="relative z-10 p-10 bg-white/20 backdrop-blur-md rounded-[3rem] shadow-2xl border border-white/30 animate-float">
            <img
              src="/logo_name.png"
              alt="TARSHID"
              className="w-48 h-auto brightness-0 invert"
            />
          </div>
        </div>
      </div>

      {/* Bottom Content Section */}
      <div
        className="absolute bottom-0 left-0 w-full h-[40%] flex flex-col justify-center z-10 px-8"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 2rem)' }}
      >
        <div className="mb-10 text-right">
          <h1 className="text-4xl font-black text-slate-800 mb-3 tracking-tight">
            {t('welcome')}
          </h1>
          <p className="text-lg text-slate-500 font-bold leading-relaxed max-w-sm ml-auto">
            {t('welcomeSubtitle')}
          </p>
        </div>

        {/* Action Area */}
        <div className="flex flex-col gap-4 w-full">
          {/* Create Account Button - Primary CTA */}
          <button
            onClick={() => navigate('/register')}
            className="group relative w-full px-8 py-5 rounded-2xl overflow-hidden bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white font-black text-lg shadow-2xl shadow-[#429EBD]/40 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 z-20"
          >
            {/* Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Icon */}
            <svg className="w-6 h-6 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            <span>إنشاء حساب جديد</span>
            <ArrowRightIcon className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>

          {/* Login Button - Secondary */}
          <button
            onClick={() => navigate('/login')}
            className="group w-full px-8 py-4 rounded-2xl bg-white/80 backdrop-blur-md text-[#429EBD] font-black text-base border-2 border-[#429EBD]/20 shadow-lg shadow-slate-200/30 hover:bg-white hover:border-[#429EBD]/40 hover:shadow-xl transition-all duration-300 z-20 active:scale-[0.98] flex items-center justify-center gap-3"
          >
            {/* Icon */}
            <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            <span>لديك حساب؟ سجّل دخولك</span>
          </button>
        </div>
      </div>
    </div>
  );
}

