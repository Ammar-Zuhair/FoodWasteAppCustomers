import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Card, Badge, Button, EmptyState } from '../../components/ui';

/**
 * Owner Dashboard Page
 * لوحة تحكم صاحب السوبر ماركت - بالثيم السماوي
 */
export default function OwnerDashboardPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { t } = useLanguage();

    // بيانات تجريبية - سيتم استبدالها بـ API
    const stats = {
        products: 0,
        lowStock: 0,
        expiringSoon: 0,
        activeOffers: 0,
    };

    const healthScore = 0; // نسبة صحة المخزون

    return (
        <div className="min-h-dvh bg-[#F8F9FA]">
            {/* Header - Cyan Theme */}
            <div
                className="text-white px-5 pb-16 rounded-b-[2rem]"
                style={{
                    background: 'linear-gradient(135deg, #429EBD 0%, #2D8BA6 100%)',
                    paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)',
                    boxShadow: '0 10px 40px rgba(66, 158, 189, 0.3)'
                }}
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="font-black text-xl">مرحباً</h1>
                            <p className="text-white/80 text-sm font-bold">{user?.name || 'صاحب المتجر'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="p-3 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-colors border border-white/30">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </button>
                        <button
                            onClick={() => navigate('/owner/settings')}
                            className="p-3 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-colors border border-white/30"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="px-4 -mt-10 pb-8 space-y-4">
                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-3">
                    <button onClick={() => navigate('/owner/products')} className="active:scale-95 transition-transform">
                        <div className="bg-white rounded-2xl p-4 text-center shadow-xl shadow-slate-200/50 border border-slate-100">
                            <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-xl flex items-center justify-center shadow-lg shadow-[#429EBD]/30">
                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <div className="text-2xl font-black text-[#429EBD]">{stats.products}</div>
                            <div className="text-[10px] font-bold text-slate-500">منتج</div>
                        </div>
                    </button>
                    <button onClick={() => navigate('/owner/inventory')} className="active:scale-95 transition-transform">
                        <div className="bg-white rounded-2xl p-4 text-center shadow-xl shadow-slate-200/50 border border-slate-100">
                            <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div className="text-2xl font-black text-amber-500">{stats.lowStock}</div>
                            <div className="text-[10px] font-bold text-slate-500">منخفض</div>
                        </div>
                    </button>
                    <button onClick={() => navigate('/owner/offers')} className="active:scale-95 transition-transform">
                        <div className="bg-white rounded-2xl p-4 text-center shadow-xl shadow-slate-200/50 border border-slate-100">
                            <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                            </div>
                            <div className="text-2xl font-black text-emerald-500">{stats.activeOffers}</div>
                            <div className="text-[10px] font-bold text-slate-500">عرض</div>
                        </div>
                    </button>
                </div>

                {/* Health Indicator */}
                <div className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex items-center justify-between mb-3">
                        <span className="font-black text-slate-800">صحة المخزون</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${healthScore > 70 ? 'bg-emerald-100 text-emerald-600' :
                            healthScore > 40 ? 'bg-amber-100 text-amber-600' :
                                'bg-red-100 text-red-600'
                            }`}>
                            {healthScore}%
                        </span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${healthScore > 70 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' :
                                healthScore > 40 ? 'bg-gradient-to-r from-amber-400 to-amber-500' :
                                    'bg-gradient-to-r from-red-400 to-red-500'
                                }`}
                            style={{ width: `${healthScore}%` }}
                        />
                    </div>
                </div>

                {/* ═══════════════ زر المساعد الذكي ═══════════════ */}
                <button
                    onClick={() => navigate('/owner/chat')}
                    className="w-full relative overflow-hidden rounded-2xl active:scale-[0.98] transition-all duration-500 group"
                    style={{
                        background: 'linear-gradient(145deg, #0E7490 0%, #0891B2 50%, #22D3EE 100%)',
                        boxShadow: '0 10px 30px rgba(8, 145, 178, 0.4)'
                    }}
                >
                    {/* Decorative elements */}
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/20 rounded-full blur-sm group-hover:scale-150 transition-transform duration-500"></div>
                        <div className="absolute bottom-2 left-2 w-12 h-12 bg-white/15 rounded-full group-hover:scale-125 transition-transform duration-300"></div>
                        <div className="absolute top-4 left-1/3 w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
                        <div className="absolute bottom-6 right-1/4 w-1.5 h-1.5 bg-white/50 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                    </div>

                    <div className="relative z-10 p-5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/30 backdrop-blur-sm border border-white/40 shadow-lg">
                                <svg className="w-7 h-7 text-white drop-shadow-lg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <div className="text-right">
                                <h3 className="font-black text-xl text-white drop-shadow-lg" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>المساعد الذكي</h3>
                                <p className="text-sm font-bold text-white drop-shadow-md">اسألني عن أي شيء!</p>
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/20 backdrop-blur-sm">
                            <svg className="w-5 h-5 text-white rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </div>
                </button>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-slate-100">
                    <h3 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        إجراءات سريعة
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                        <button
                            onClick={() => navigate('/owner/products')}
                            className="flex flex-col items-center gap-2 p-4 bg-[#429EBD]/10 rounded-2xl hover:bg-[#429EBD]/20 transition-all active:scale-95 border border-[#429EBD]/20"
                        >
                            <div className="w-12 h-12 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-xl flex items-center justify-center shadow-lg shadow-[#429EBD]/30">
                                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                            </div>
                            <span className="text-xs font-bold text-slate-700">إضافة منتج</span>
                        </button>
                        <button
                            onClick={() => navigate('/owner/offers')}
                            className="flex flex-col items-center gap-2 p-4 bg-[#429EBD]/10 rounded-2xl hover:bg-[#429EBD]/20 transition-all active:scale-95 border border-[#429EBD]/20"
                        >
                            <div className="w-12 h-12 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-xl flex items-center justify-center shadow-lg shadow-[#429EBD]/30">
                                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                            </div>
                            <span className="text-xs font-bold text-slate-700">إنشاء عرض</span>
                        </button>
                        <button
                            onClick={() => navigate('/owner/scanner')}
                            className="flex flex-col items-center gap-2 p-4 bg-[#429EBD]/10 rounded-2xl hover:bg-[#429EBD]/20 transition-all active:scale-95 border border-[#429EBD]/20"
                        >
                            <div className="w-12 h-12 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-xl flex items-center justify-center shadow-lg shadow-[#429EBD]/30">
                                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                </svg>
                            </div>
                            <span className="text-xs font-bold text-slate-700">مسح منتج</span>
                        </button>
                    </div>
                </div>

                {/* Alerts */}
                <div className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-slate-100">
                    <h3 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        تنبيهات
                    </h3>
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="w-16 h-16 bg-[#429EBD]/10 rounded-2xl flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <p className="text-slate-800 font-bold">لا توجد تنبيهات</p>
                        <p className="text-slate-400 text-sm">ستظهر هنا التنبيهات المتعلقة بالمخزون</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
