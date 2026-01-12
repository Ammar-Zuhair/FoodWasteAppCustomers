import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Owner Layout - Layout for Supermarket Owner pages
 * تخطيط صفحات صاحب السوبر ماركت مع شريط التنقل السفلي
 */

export default function OwnerLayout() {
    const { user, logout } = useAuth();
    const location = useLocation();

    const navItems = [
        {
            path: '/owner/dashboard',
            label: 'الرئيسية',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            )
        },
        {
            path: '/owner/products',
            label: 'المنتجات',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
            )
        },
        {
            path: '/owner/inventory',
            label: 'المخزون',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            )
        },
        {
            path: '/owner/offers',
            label: 'العروض',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
            )
        },
    ];

    // إخفاء شريط التنقل في صفحات معينة
    const hideBottomNav = [
        '/owner/chat',
        '/owner/settings',
        '/owner/profile',
        '/owner/change-password'
    ].includes(location.pathname);

    return (
        <div className="min-h-dvh flex flex-col bg-slate-50">
            {/* Main Content */}
            <main className={hideBottomNav ? 'flex-1' : 'flex-1 pb-20'}>
                <Outlet />
            </main>

            {/* Bottom Navigation - Cyan Theme */}
            {!hideBottomNav && (
                <nav
                    className="fixed bottom-0 left-0 right-0 z-50"
                    style={{
                        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.5rem)',
                        background: 'linear-gradient(135deg, #429EBD 0%, #2D8BA6 100%)',
                        boxShadow: '0 -10px 40px rgba(66, 158, 189, 0.25)'
                    }}
                >
                    <div className="flex items-center justify-around h-16">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className="flex-1 flex flex-col items-center justify-center py-2 relative"
                                >
                                    {/* Icon Container */}
                                    <div
                                        className={`flex items-center justify-center rounded-full transition-all duration-300 ${isActive
                                            ? 'bg-white w-14 h-14 -mt-6 shadow-xl shadow-white/30'
                                            : 'bg-white/15 w-10 h-10 hover:bg-white/25'
                                            }`}
                                        style={{
                                            transform: isActive ? 'translateY(-4px) scale(1)' : 'translateY(0) scale(0.95)',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                                        }}
                                    >
                                        <div className={`transition-all duration-300 ${isActive ? 'text-[#429EBD] w-7 h-7' : 'text-white/80 w-5 h-5'
                                            }`}>
                                            {item.icon}
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-black transition-all duration-300 ${isActive ? 'text-white mt-1.5' : 'text-white/70 mt-1'
                                        }`}>
                                        {item.label}
                                    </span>
                                </NavLink>
                            );
                        })}
                    </div>
                </nav>
            )}
        </div>
    );
}
