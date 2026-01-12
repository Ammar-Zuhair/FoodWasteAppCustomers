import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { SearchIcon, ProfileIcon } from '../components/icons/Icons';
import { getStoredUser } from '../utils/api/auth';
import { getNearbySupermarkets, getConsumerProfile, getFridgeStats } from '../utils/api/consumer';

export default function HomePage() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [markets, setMarkets] = useState([]);
    const [stats, setStats] = useState({ points_balance: 0, total_savings: 0, co2_saved_kg: 0 });
    const [fridgeStats, setFridgeStats] = useState({ total_items: 0, expiring_soon: 0 });
    const [loading, setLoading] = useState(true);
    const [userLocation, setUserLocation] = useState({
        lat: 15.3694,
        lng: 44.1910,
        governorate_id: null
    });

    useEffect(() => {
        const user = getStoredUser();
        if (!user) {
            navigate('/login');
            return;
        }

        const initLocation = async () => {
            try {
                const { getConsumerLocations } = await import('../utils/api/consumer');
                const locations = await getConsumerLocations().catch(() => []);

                if (locations && locations.length > 0) {
                    const defaultLoc = locations.find(l => l.is_default) || locations[0];
                    setUserLocation({
                        lat: defaultLoc.latitude || 15.3694,
                        lng: defaultLoc.longitude || 44.1910,
                        governorate_id: defaultLoc.governorate_id
                    });
                } else {
                    if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                            (position) => {
                                setUserLocation({
                                    lat: position.coords.latitude,
                                    lng: position.coords.longitude,
                                    governorate_id: null
                                });
                            },
                            (err) => console.warn('Geolocation error:', err),
                            { timeout: 5000, enableHighAccuracy: false, maximumAge: 300000 }
                        );
                    }
                }
            } catch (err) {
                console.warn('Error specific location init:', err);
            }
        };
        initLocation();
    }, [navigate]);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const radius = userLocation.governorate_id ? 1000 : 50;

            const [marketsData, profileData, fridgeData] = await Promise.all([
                getNearbySupermarkets(
                    userLocation.lat,
                    userLocation.lng,
                    radius,
                    4,
                    userLocation.governorate_id
                ).catch(() => []),
                getConsumerProfile().catch(() => ({})),
                getFridgeStats().catch(() => ({ total_items: 0, expiring_soon: 0 }))
            ]);
            setMarkets(marketsData || []);
            setStats({
                points_balance: profileData?.points_balance || 0,
                total_savings: profileData?.total_savings || 0,
                co2_saved_kg: profileData?.co2_saved_kg || 0,
            });
            setFridgeStats(fridgeData || { total_items: 0, expiring_soon: 0 });
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    }, [userLocation]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const user = getStoredUser();
    const userName = user?.name || 'صديق';

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return t('greetingMorning');
        if (hour >= 12 && hour < 18) return t('greetingAfternoon');
        if (hour >= 18 && hour < 22) return t('greetingEvening');
        return t('greetingNight');
    };

    return (
        <div className="h-screen bg-[#F8F9FA] flex flex-col overflow-hidden">
            {/* Fixed Top Section */}
            <div className="flex-shrink-0">
                {/* Header Section - Cyan Gradient */}
                <header
                    className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] px-6 pb-24 rounded-b-[3rem] relative z-0 shadow-2xl shadow-[#429EBD]/20"
                    style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)' }}
                >
                    <div className="relative flex items-center justify-center mb-4 min-h-[56px]">
                        <div className="w-15 h-15 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center absolute left-0 shadow-lg border border-white/30">
                            <img
                                src="logo_name.png"
                                alt="HSA"
                                className="h-15 w-auto object-contain"
                                style={{ filter: 'brightness(0) invert(1)' }}
                            />
                        </div>
                        <div className="flex flex-col items-center text-center">
                            <p className="text-white/70 text-xs font-bold tracking-wide mb-1">{getGreeting()}</p>
                            <h1 className="text-2xl font-white tracking-tight">{userName}</h1>
                        </div>
                        <button
                            onClick={() => navigate('/profile')}
                            className="w-15 h-15 absolute right-0 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-all border border-white/30"
                        >
                            <ProfileIcon className="w-7 h-7 text-white" />
                        </button>
                    </div>
                </header>

                {/* Stats Cards - Elegant Cyan Theme with Glassmorphism */}
                <div className="px-4 -mt-16 relative z-10">
                    <div className="grid grid-cols-3 gap-3 mb-4">
                        {/* نقاط المكافآت */}
                        <div className="relative overflow-hidden rounded-2xl p-4 text-center bg-white/95 backdrop-blur-md shadow-xl shadow-[#429EBD]/10 border border-[#429EBD]/20">
                            <div className="absolute -top-4 -right-4 w-16 h-16 bg-[#429EBD]/10 rounded-full blur-xl"></div>
                            <div className="relative z-10">
                                <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-xl flex items-center justify-center shadow-lg shadow-[#429EBD]/30">
                                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="text-2xl font-black text-[#429EBD]">{stats.points_balance}</div>
                                <div className="text-[10px] font-bold text-slate-500">نقاط المكافآت</div>
                            </div>
                        </div>

                        {/* إجمالي التوفير */}
                        <div className="relative overflow-hidden rounded-2xl p-4 text-center bg-white/95 backdrop-blur-md shadow-xl shadow-[#429EBD]/10 border border-[#429EBD]/20">
                            <div className="absolute -top-4 -left-4 w-16 h-16 bg-[#429EBD]/10 rounded-full blur-xl"></div>
                            <div className="relative z-10">
                                <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-xl flex items-center justify-center shadow-lg shadow-[#429EBD]/30">
                                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <div className="text-2xl font-black text-[#429EBD]">{stats.total_savings}<span className="text-sm">ر</span></div>
                                <div className="text-[10px] font-bold text-slate-500">إجمالي التوفير</div>
                            </div>
                        </div>

                        {/* CO₂ محفوظ */}
                        <div className="relative overflow-hidden rounded-2xl p-4 text-center bg-white/95 backdrop-blur-md shadow-xl shadow-[#429EBD]/10 border border-[#429EBD]/20">
                            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-[#429EBD]/10 rounded-full blur-xl"></div>
                            <div className="relative z-10">
                                <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-xl flex items-center justify-center shadow-lg shadow-[#429EBD]/30">
                                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="text-2xl font-black text-[#429EBD]">{stats.co2_saved_kg}</div>
                                <div className="text-[10px] font-bold text-slate-500">CO₂ محفوظ (كغ)</div>
                            </div>
                        </div>
                    </div>

                    {/* ═══════════════ زر ثلاجتي - تصميم أنيق ═══════════════ */}
                    <button
                        onClick={() => navigate('/fridge')}
                        className="w-full relative overflow-hidden rounded-2xl mb-4 active:scale-[0.98] transition-all duration-300 group"
                        style={{
                            background: 'linear-gradient(135deg, #429EBD 0%, #2D8BA6 100%)',
                            boxShadow: '0 10px 30px rgba(66, 158, 189, 0.35)'
                        }}
                    >
                        {/* Decorative elements */}
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="absolute -top-8 -right-8 w-24 h-24 bg-white/15 rounded-full blur-sm"></div>
                            <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full blur-sm"></div>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                        </div>

                        <div className="relative z-10 p-5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/20 backdrop-blur-sm border border-white/30">
                                    <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                </div>
                                <div className="text-right">
                                    <h3 className="font-black text-xl text-white">ثلاجتي</h3>
                                    <p className="text-sm font-bold text-white/80">
                                        {fridgeStats.total_items} منتج · {fridgeStats.expiring_soon} قريب الانتهاء
                                    </p>
                                </div>
                            </div>
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/20 backdrop-blur-sm">
                                <svg className="w-5 h-5 text-white rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </div>
                    </button>

                    {/* ═══════════════ أزرار الإجراءات السريعة ═══════════════ */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        {/* ══════ زر المساعد - التصميم الأصلي الملون ══════ */}
                        <button
                            onClick={() => navigate('/chat')}
                            className="relative overflow-hidden rounded-2xl active:scale-[0.97] transition-all duration-500 group"
                            style={{
                                background: 'linear-gradient(145deg, #0E7490 0%, #0891B2 50%, #22D3EE 100%)',
                                boxShadow: '0 10px 30px rgba(8, 145, 178, 0.4)'
                            }}
                        >
                            {/* Decorative elements */}
                            <div className="absolute inset-0 overflow-hidden">
                                <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/20 rounded-full blur-sm group-hover:scale-150 transition-transform duration-500"></div>
                                <div className="absolute bottom-2 left-2 w-10 h-10 bg-white/15 rounded-full group-hover:scale-125 transition-transform duration-300"></div>
                                <div className="absolute top-4 left-1/3 w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
                                <div className="absolute bottom-6 right-1/4 w-1.5 h-1.5 bg-white/50 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                            </div>

                            <div className="relative z-10 p-4 flex flex-col items-center gap-3">
                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/30 backdrop-blur-sm border border-white/40 shadow-lg">
                                    <svg className="w-7 h-7 text-white drop-shadow-lg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                </div>
                                <div className="text-center">
                                    <h4 className="font-black text-lg text-white drop-shadow-lg" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>المساعد الذكي</h4>
                                    <p className="text-xs font-bold text-white drop-shadow-md">اسأل أي شيء</p>
                                </div>
                            </div>
                        </button>

                        {/* ══════ زر الوصفات - تصميم أنيق متناسق ══════ */}
                        <button
                            onClick={() => navigate('/recipes')}
                            className="relative overflow-hidden rounded-2xl active:scale-[0.97] transition-all duration-300 bg-white/95 backdrop-blur-md shadow-xl shadow-[#429EBD]/10 border border-[#429EBD]/20 group"
                        >
                            <div className="absolute -top-6 -left-6 w-20 h-20 bg-[#429EBD]/10 rounded-full blur-xl"></div>
                            <div className="relative z-10 p-4 flex flex-col items-center gap-3">
                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] shadow-lg shadow-[#429EBD]/30 group-hover:scale-105 transition-transform">
                                    <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                </div>
                                <div className="text-center">
                                    <h4 className="font-black text-sm text-slate-800">الوصفات</h4>
                                    <p className="text-xs font-bold text-[#429EBD]">اكتشف وصفات جديدة</p>
                                </div>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Scrollable Nearby Stores Section */}
            <div className="flex-1 overflow-y-auto px-5 pb-28">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-black text-slate-800">المتاجر القريبة</h2>
                    <button
                        onClick={() => navigate('/offers')}
                        className="text-sm !text-white px-4 py-2 bg-[#429EBD] rounded-xl shadow-lg shadow-[#429EBD]/20"

                    >
                        عرض الكل
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-10 h-10 border-4 border-[#429EBD]/20 border-t-[#429EBD] rounded-full animate-spin"></div>
                    </div>
                ) : markets.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        {markets.slice(0, 4).map((market) => (
                            <button
                                key={market.id}
                                onClick={() => navigate(`/market/${market.id}`)}
                                className="bg-white border border-slate-100 rounded-3xl p-4 flex items-center gap-4 active:scale-[0.98] transition-transform shadow-xl shadow-slate-200/50"
                            >
                                <div className="w-14 h-14 bg-[#429EBD]/5 rounded-2xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                                <div className="flex-1 text-right">
                                    <h3 className="font-black text-slate-800 text-sm mb-1">
                                        {market.name || market.name_ar}
                                    </h3>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-400 font-bold">
                                        <span>{market.distance ? `${market.distance} كم` : 'قريب'}</span>
                                        <span className="text-slate-200">|</span>
                                        <span className="text-[#429EBD] bg-[#429EBD]/5 px-2 py-0.5 rounded-lg">{market.offers_count || 0} عرض</span>
                                    </div>
                                </div>
                                <svg className="w-5 h-5 text-slate-300 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="w-20 h-20 bg-[#429EBD]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-10 h-10 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <p className="text-lg font-bold text-slate-400">لا توجد متاجر قريبة</p>
                    </div>
                )}
            </div>
        </div>
    );
}
