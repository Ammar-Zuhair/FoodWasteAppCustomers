import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { isAuthenticated } from '../utils/api/auth';

export default function IntroPage() {
    const navigate = useNavigate();
    const { t } = useLanguage();

    useEffect(() => {
        // التحقق من وجود token بعد عرض IntroPage
        const timer = setTimeout(() => {
            if (isAuthenticated()) {
                // إذا كان مسجل دخول، انتقل للصفحة الرئيسية
                navigate('/home', { replace: true });
            } else {
                // إذا لم يكن مسجل دخول، انتقل لشاشة الترحيب
                navigate('/welcome', { replace: true });
            }
        }, 3500); // عرض IntroPage لمدة 3.5 ثانية

        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="fixed inset-0 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] flex flex-col items-center justify-center z-50 overflow-hidden">
            {/* Background Glows */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[500px] h-[500px] bg-white/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl animate-float"></div>
            </div>

            {/* Pulsing Ring */}
            <div className="absolute w-72 h-72 border-2 border-white/20 rounded-full animate-ping" style={{ animationDuration: '3s' }}></div>

            {/* Main Logo - White and Floating */}
            <div className="relative z-10 flex flex-col items-center gap-6">
                <div className="p-2 transition-transform duration-700 animate-float">
                    <img
                        src="/logo_name.png"
                        alt="TARSHID Logo"
                        className="w-56 h-auto brightness-0 invert"
                    />
                </div>
            </div>

            {/* Loading Bar - Original Style */}
            <div
                className="absolute w-40 h-1.5 bg-white/20 rounded-full overflow-hidden"
                style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 5rem)' }}
            >
                <div className="h-full w-full bg-white rounded-full animate-loading-bar shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
            </div>
        </div>
    );
}
