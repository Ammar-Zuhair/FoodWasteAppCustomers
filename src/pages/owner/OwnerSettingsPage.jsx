import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Card, Alert } from '../../components/ui';

/**
 * Owner Settings Page
 * صفحة الإعدادات لصاحب السوبر ماركت
 */

// أيقونات SVG المستخدمة في الإعدادات
const SettingsIcons = {
    store: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
    ),
    lock: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
    ),
    globe: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
    ),
    box: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
    ),
    clock: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    bell: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
    ),
    question: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    mail: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    document: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    ),
    shield: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
    ),
    user: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    ),
};

export default function OwnerSettingsPage() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { language, setLanguage } = useLanguage();

    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const settingsSections = [
        {
            title: 'الحساب',
            items: [
                {
                    id: 'profile',
                    label: 'معلومات المتجر',
                    icon: SettingsIcons.store,
                    action: () => navigate('/owner/profile'),
                    arrow: true
                },
                {
                    id: 'password',
                    label: 'تغيير كلمة المرور',
                    icon: SettingsIcons.lock,
                    action: () => navigate('/owner/change-password'),
                    arrow: true
                },
            ]
        },
        {
            title: 'التفضيلات',
            items: [
                {
                    id: 'language',
                    label: 'اللغة',
                    icon: SettingsIcons.globe,
                    value: language === 'ar' ? 'العربية' : 'English',
                    action: () => setLanguage(language === 'ar' ? 'en' : 'ar'),
                    arrow: true
                },
            ]
        },
        {
            title: 'الإشعارات',
            items: [
                {
                    id: 'stockAlerts',
                    label: 'تنبيهات المخزون',
                    icon: SettingsIcons.box,
                    toggle: true,
                    isOn: true,
                    action: () => { }
                },
                {
                    id: 'expiryAlerts',
                    label: 'تنبيهات انتهاء الصلاحية',
                    icon: SettingsIcons.clock,
                    toggle: true,
                    isOn: true,
                    action: () => { }
                },
                {
                    id: 'orderAlerts',
                    label: 'إشعارات الطلبات',
                    icon: SettingsIcons.bell,
                    toggle: true,
                    isOn: true,
                    action: () => { }
                },
            ]
        },
        {
            title: 'الدعم',
            items: [
                {
                    id: 'help',
                    label: 'مركز المساعدة',
                    icon: SettingsIcons.question,
                    action: () => { },
                    arrow: true
                },
                {
                    id: 'contact',
                    label: 'تواصل معنا',
                    icon: SettingsIcons.mail,
                    action: () => { },
                    arrow: true
                },
                {
                    id: 'terms',
                    label: 'الشروط والأحكام',
                    icon: SettingsIcons.document,
                    action: () => { },
                    arrow: true
                },
                {
                    id: 'privacy',
                    label: 'سياسة الخصوصية',
                    icon: SettingsIcons.shield,
                    action: () => { },
                    arrow: true
                },
            ]
        },
    ];

    return (
        <div className="min-h-dvh bg-[#F8F9FA] pb-8">
            {/* Header */}
            <div
                className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-6 rounded-b-[2rem] shadow-xl"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)' }}
            >
                <div className="flex items-center gap-3 mb-2">
                    <button
                        onClick={() => navigate('/owner/dashboard')}
                        className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-all"
                    >
                        <svg className="w-5 h-5 rtl:rotate-0 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                    <h1 className="text-xl font-black flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        الإعدادات
                    </h1>
                </div>
                <p className="text-white/80 text-sm mr-12">إدارة حسابك وتفضيلاتك</p>
            </div>

            {/* Content */}
            <div className="px-5 py-5 space-y-5">
                {/* User Info Card */}
                <Card ownerMode className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-2xl flex items-center justify-center text-white">
                        {user?.name ? (
                            <span className="text-2xl font-bold">{user.name.charAt(0)}</span>
                        ) : (
                            SettingsIcons.user
                        )}
                    </div>
                    <div className="flex-1">
                        <h2 className="font-bold text-slate-800 dark:text-white">{user?.name || 'متجرك'}</h2>
                        <p className="text-sm text-slate-500">{user?.phone || 'صاحب السوبر ماركت'}</p>
                    </div>
                </Card>

                {/* Settings Sections */}
                {settingsSections.map((section) => (
                    <div key={section.title}>
                        <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 mb-2 px-1">
                            {section.title}
                        </h3>
                        <Card ownerMode className="divide-y divide-slate-100 dark:divide-slate-800">
                            {section.items.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={item.action}
                                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors first:rounded-t-xl last:rounded-b-xl"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-[#429EBD]">{item.icon}</span>
                                        <span className="font-bold text-slate-700 dark:text-white">{item.label}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {item.value && (
                                            <span className="text-sm text-[#429EBD] font-bold">{item.value}</span>
                                        )}
                                        {item.toggle && (
                                            <div
                                                className={`w-12 h-7 rounded-full relative transition-colors ${item.isOn ? 'bg-[#429EBD]' : 'bg-slate-300 dark:bg-slate-600'
                                                    }`}
                                            >
                                                <div
                                                    className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${item.isOn ? 'right-1' : 'right-6'
                                                        }`}
                                                />
                                            </div>
                                        )}
                                        {item.arrow && (
                                            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                            </svg>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </Card>
                    </div>
                ))}

                {/* App Version */}
                <div className="text-center text-sm text-slate-400 dark:text-slate-600 mt-4">
                    <p>HSA - إدارة المخزون الذكي</p>
                    <p>الإصدار 1.0.0</p>
                </div>

                {/* Logout Button */}
                <button
                    onClick={() => setShowLogoutConfirm(true)}
                    className="w-full h-14 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-2xl font-black flex items-center justify-center gap-2 active:scale-95 transition-all border border-red-100 dark:border-red-900/30"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    تسجيل الخروج
                </button>
            </div>

            {/* Logout Confirmation Modal */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm p-6 shadow-2xl text-center">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">
                            تسجيل الخروج؟
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                            هل أنت متأكد من رغبتك في تسجيل الخروج؟
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="flex-1 h-12 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex-1 h-12 bg-red-500 text-white rounded-xl font-bold"
                            >
                                خروج
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
