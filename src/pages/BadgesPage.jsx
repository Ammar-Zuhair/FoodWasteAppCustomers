import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBadges, getPointsHistory } from '../utils/api/consumer.js';

export default function BadgesPage() {
    const navigate = useNavigate();
    const [badges, setBadges] = useState([]);
    const [pointsHistory, setPointsHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('badges'); // badges, history

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            setLoading(true);
            const [badgesData, historyData] = await Promise.all([
                getBadges(),
                getPointsHistory(10)
            ]);
            setBadges(badgesData);
            setPointsHistory(historyData);
        } catch (error) {
            console.error('Error loading badges:', error);
        } finally {
            setLoading(false);
        }
    }

    const earnedBadges = badges.filter(b => b.is_earned);
    const inProgressBadges = badges.filter(b => !b.is_earned);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-[#429EBD]/20 border-t-[#429EBD] rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-24" dir="rtl">
            {/* Header */}
            <div
                className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] pt-12 pb-12 px-6 rounded-b-[3.5rem] shadow-2xl shadow-[#429EBD]/20 relative z-0"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)' }}
            >
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-all z-20 border border-white/20"
                    >
                        <span className="text-white text-xl">→</span>
                    </button>
                    <h1 className="text-2xl font-black text-white">شاراتي وإنجازاتي</h1>
                </div>

                {/* Stats Summary */}
                <div className="flex justify-around bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                    <div className="text-center">
                        <div className="text-3xl font-black text-white">{earnedBadges.length}</div>
                        <div className="text-white/70 text-sm font-bold">شارات مكتسبة</div>
                    </div>
                    <div className="w-px bg-white/20"></div>
                    <div className="text-center">
                        <div className="text-3xl font-black text-white">{inProgressBadges.length}</div>
                        <div className="text-white/70 text-sm font-bold">قيد التقدم</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 px-6 -mt-6 mb-8 relative z-10">
                <button
                    onClick={() => setActiveTab('badges')}
                    className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 border ${activeTab === 'badges'
                        ? 'bg-[#429EBD] border-[#429EBD] text-white shadow-xl shadow-[#429EBD]/30'
                        : 'bg-white border-slate-100 text-slate-400'
                        }`}
                >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    الشارات
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 border ${activeTab === 'history'
                        ? 'bg-[#429EBD] border-[#429EBD] text-white shadow-xl shadow-[#429EBD]/30'
                        : 'bg-white border-slate-100 text-slate-400'
                        }`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    سجل النقاط
                </button>
            </div>

            {activeTab === 'badges' && (
                <div className="px-6 space-y-6">
                    {/* Earned Badges */}
                    {earnedBadges.length > 0 && (
                        <div>
                            <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                                <span className="w-2 h-6 bg-green-500 rounded-full"></span>
                                شارات مكتسبة
                            </h2>
                            <div className="grid grid-cols-2 gap-4">
                                {earnedBadges.map(badge => (
                                    <div key={badge.id} className="bg-white rounded-3xl p-5 text-center shadow-xl shadow-slate-200/50 border border-slate-50 relative overflow-hidden group">
                                        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6]"></div>
                                        <div className="text-5xl mb-3 transform group-hover:scale-110 transition-transform">{badge.badge_icon}</div>
                                        <div className="text-slate-800 font-black text-base leading-tight mb-1">{badge.badge_name}</div>
                                        <div className="text-[#429EBD] font-black text-xs">+{badge.reward_points} نقطة</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* In Progress Badges */}
                    {inProgressBadges.length > 0 && (
                        <div>
                            <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                                <span className="w-2 h-6 bg-[#429EBD] rounded-full"></span>
                                قيد التقدم
                            </h2>
                            <div className="space-y-4">
                                {inProgressBadges.map(badge => (
                                    <div key={badge.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-lg shadow-slate-200/50">
                                        <div className="flex items-center gap-4">
                                            <div className="text-4xl filter grayscale opacity-40">{badge.badge_icon}</div>
                                            <div className="flex-1">
                                                <div className="font-black text-slate-800 mb-1">{badge.badge_name}</div>
                                                <div className="flex justify-between items-end mb-2">
                                                    <div className="text-slate-400 text-xs font-bold">{badge.progress} / {badge.target}</div>
                                                    <div className="text-[#429EBD] font-black text-xs">+{badge.reward_points}</div>
                                                </div>
                                                <div className="bg-slate-50 rounded-full h-2.5 overflow-hidden border border-slate-100">
                                                    <div
                                                        className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] h-full rounded-full transition-all duration-1000"
                                                        style={{ width: `${(badge.progress / badge.target) * 100}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'history' && (
                <div className="px-6">
                    <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                        <span className="w-2 h-6 bg-slate-300 rounded-full"></span>
                        سجل النقاط
                    </h2>
                    {pointsHistory.length === 0 ? (
                        <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-xl shadow-slate-200/50">
                            <div className="w-20 h-20 mx-auto mb-4 bg-slate-50 rounded-2xl flex items-center justify-center">
                                <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <div className="text-slate-400 font-bold">لا يوجد سجل نقاط حتى الآن</div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {pointsHistory.map(log => (
                                <div key={log.id} className="bg-white rounded-2xl p-4 flex items-center justify-between border border-slate-100 shadow-sm transition-all hover:shadow-md">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${log.action_type === 'order' ? 'bg-blue-50' : log.action_type === 'first_order' ? 'bg-amber-50' : log.action_type === 'redeem' ? 'bg-purple-50' : 'bg-[#429EBD]/10'}`}>
                                            {log.action_type === 'order' && (
                                                <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                                </svg>
                                            )}
                                            {log.action_type === 'first_order' && (
                                                <svg className="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                                </svg>
                                            )}
                                            {log.action_type === 'redeem' && (
                                                <svg className="w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                                                </svg>
                                            )}
                                            {log.action_type === 'badge_reward' && (
                                                <svg className="w-6 h-6 text-[#429EBD]" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                                </svg>
                                            )}
                                        </div>
                                        <div>
                                            <div className="font-black text-slate-800 text-sm">
                                                {log.action_type === 'order' && 'طلب جديد'}
                                                {log.action_type === 'first_order' && 'مكافأة أول طلب'}
                                                {log.action_type === 'redeem' && 'استخدام النقاط'}
                                                {log.action_type === 'badge_reward' && 'مكافأة إنجاز شارة'}
                                            </div>
                                            <div className="text-slate-400 text-xs font-bold leading-tight">{log.description}</div>
                                        </div>
                                    </div>
                                    <div className={`font-black text-lg ${log.points_amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                        {log.points_amount > 0 ? '+' : ''}{log.points_amount}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
