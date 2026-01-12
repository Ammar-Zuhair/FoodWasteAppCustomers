import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Geolocation } from '@capacitor/geolocation';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button, Input, Card, Alert } from '../components/ui';

/**
 * Owner Onboarding Page
 * صفحة الإعداد الأولي لصاحب السوبر ماركت
 */

// قائمة المحافظات اليمنية
const GOVERNORATES = [
    { id: 1, name: 'أمانة العاصمة' },
    { id: 2, name: 'صنعاء' },
    { id: 3, name: 'عدن' },
    { id: 4, name: 'تعز' },
    { id: 5, name: 'الحديدة' },
    { id: 6, name: 'إب' },
    { id: 7, name: 'ذمار' },
    { id: 8, name: 'حضرموت' },
    { id: 9, name: 'المكلا' },
    { id: 10, name: 'لحج' },
    { id: 11, name: 'أبين' },
    { id: 12, name: 'شبوة' },
    { id: 13, name: 'مأرب' },
    { id: 14, name: 'البيضاء' },
    { id: 15, name: 'الجوف' },
    { id: 16, name: 'صعدة' },
    { id: 17, name: 'حجة' },
    { id: 18, name: 'عمران' },
    { id: 19, name: 'المحويت' },
    { id: 20, name: 'ريمة' },
    { id: 21, name: 'الضالع' },
    { id: 22, name: 'سقطرى' },
];

// أنواع النشاط
const BUSINESS_TYPES = [
    { id: 'supermarket', name: 'سوبر ماركت' },
    { id: 'grocery', name: 'بقالة' },
    { id: 'minimarket', name: 'ميني ماركت' },
    { id: 'wholesale', name: 'تجارة جملة' },
    { id: 'other', name: 'أخرى' },
];

export default function OwnerOnboardingPage() {
    const navigate = useNavigate();
    const { completeOnboarding } = useAuth();
    const { t } = useLanguage();

    const [formData, setFormData] = useState({
        storeName: '',
        governorateId: '',
        businessType: '',
        location: null,
        manualAddress: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isGettingLocation, setIsGettingLocation] = useState(false);

    const getCurrentLocation = async () => {
        setIsGettingLocation(true);
        try {
            const position = await Geolocation.getCurrentPosition({
                timeout: 10000,
                enableHighAccuracy: true,
                maximumAge: 0
            });
            setFormData({
                ...formData,
                location: {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                }
            });
        } catch (error) {
            console.error('Error getting location:', error);
            setError('تعذر الحصول على الموقع. يرجى إدخال العنوان يدوياً');
        } finally {
            setIsGettingLocation(false);
        }
    };

    const handleSubmit = async () => {
        setError('');

        // التحقق من البيانات الإلزامية
        if (!formData.storeName.trim()) {
            setError('يرجى إدخال اسم المحل');
            return;
        }

        if (!formData.governorateId) {
            setError('يرجى اختيار المحافظة');
            return;
        }

        if (!formData.location && !formData.manualAddress.trim()) {
            setError('يرجى تحديد الموقع أو إدخال العنوان');
            return;
        }

        setIsLoading(true);
        try {
            // TODO: إرسال البيانات للخادم
            // await saveOwnerOnboarding(formData);

            // تحديث حالة الإعداد
            completeOnboarding();

            // التوجيه لـ Dashboard المالك
            navigate('/owner/dashboard');
        } catch (err) {
            setError(err.message || 'حدث خطأ. يرجى المحاولة مرة أخرى');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-dvh flex flex-col bg-[#F8F9FA] overflow-hidden">
            {/* Header Section with Cyan Wave */}
            <div className="relative w-full h-[35vh] flex flex-col items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6]"></div>

                {/* Decorative Elements */}
                <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>

                {/* Wave at Bottom */}
                <div className="absolute bottom-[-1px] left-0 w-full leading-none z-10">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full h-auto block">
                        <path className="fill-[#F8F9FA]" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,261.3C960,256,1056,224,1152,197.3C1248,171,1344,149,1392,138.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                    </svg>
                </div>

                {/* Header Content */}
                <div className="relative z-20 text-center px-6">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20 shadow-lg animate-float">
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-black text-white mb-2 tracking-tight">إعداد متجرك</h1>
                    <p className="text-white/70 text-sm font-bold">أكمل البيانات للبدء في إدارة متجرك</p>
                </div>
            </div>

            {/* Form Section */}
            <div className="flex-1 px-6 pb-12 -mt-10 overflow-y-auto relative z-20">
                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-50 p-6 sm:p-8 space-y-6">
                    {/* Store Name */}
                    <div className="space-y-2">
                        <label className="text-sm font-black text-[#429EBD] block text-right pr-1">
                            اسم المحل التجاري *
                        </label>
                        <input
                            type="text"
                            value={formData.storeName}
                            onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                            className="w-full h-14 bg-[#F8F9FA] rounded-2xl border border-slate-100 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/5 outline-none px-5 text-right font-bold text-slate-800 transition-all placeholder-slate-300"
                            placeholder="مثال: سوبر ماركت النجاح"
                        />
                    </div>

                    {/* Governorate */}
                    <div className="space-y-2">
                        <label className="text-sm font-black text-[#429EBD] block text-right pr-1">
                            المحافظة *
                        </label>
                        <div className="relative">
                            <select
                                value={formData.governorateId}
                                onChange={(e) => setFormData({ ...formData, governorateId: e.target.value })}
                                className="w-full h-14 bg-[#F8F9FA] rounded-2xl border border-slate-100 focus:border-[#429EBD] outline-none px-5 text-right font-bold text-slate-800 transition-all appearance-none"
                            >
                                <option value="">اختر المحافظة</option>
                                {GOVERNORATES.map((gov) => (
                                    <option key={gov.id} value={gov.id}>{gov.name}</option>
                                ))}
                            </select>
                            <div className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>

                    {/* Business Type */}
                    <div className="space-y-3">
                        <label className="text-sm font-black text-[#429EBD] block text-right pr-1">
                            نوع النشاط
                            <span className="text-slate-300 font-bold mr-1">(اختياري)</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {BUSINESS_TYPES.map((type) => (
                                <button
                                    key={type.id}
                                    onClick={() => setFormData({ ...formData, businessType: type.id })}
                                    className={`px-5 py-2.5 rounded-full text-xs font-black transition-all ${formData.businessType === type.id
                                        ? 'bg-[#429EBD] text-white shadow-lg shadow-[#429EBD]/20'
                                        : 'bg-slate-50 text-slate-400 border border-slate-100'
                                        }`}
                                >
                                    {type.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Location */}
                    <div className="space-y-4 pt-2">
                        <label className="text-sm font-black text-[#429EBD] block text-right pr-1">
                            الموقع *
                        </label>

                        <button
                            onClick={getCurrentLocation}
                            disabled={isGettingLocation}
                            className={`w-full h-14 rounded-2xl font-black flex items-center justify-center gap-3 transition-all border-2 ${formData.location
                                ? 'bg-green-50 text-green-600 border-green-100'
                                : 'bg-white border-[#429EBD] text-[#429EBD] hover:bg-[#429EBD]/5 active:scale-[0.98]'
                                }`}
                        >
                            {isGettingLocation ? (
                                <div className="w-6 h-6 border-2 border-[#429EBD] border-t-transparent rounded-full animate-spin"></div>
                            ) : formData.location ? (
                                <>
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    تم تحديد الموقع بنجاح
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    تحديد الموقع تلقائياً
                                </>
                            )}
                        </button>

                        <div className="flex items-center gap-4">
                            <div className="h-px bg-slate-100 flex-1"></div>
                            <span className="text-xs text-slate-300 font-bold uppercase tracking-widest">أو</span>
                            <div className="h-px bg-slate-100 flex-1"></div>
                        </div>

                        <input
                            type="text"
                            value={formData.manualAddress}
                            onChange={(e) => setFormData({ ...formData, manualAddress: e.target.value })}
                            className="w-full h-14 bg-[#F8F9FA] rounded-2xl border border-slate-100 focus:border-[#429EBD] outline-none px-5 text-right font-bold text-slate-800 transition-all placeholder-slate-300"
                            placeholder="أدخل العنوان يدوياً"
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-center text-sm font-bold animate-shake">
                            {error}
                        </div>
                    )}

                    {/* Submit */}
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="w-full h-16 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-2xl font-black text-lg shadow-xl shadow-[#429EBD]/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                        {isLoading ? (
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                بدء استخدام التطبيق
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                            </>
                        )}
                    </button>

                    <p className="text-center text-[10px] text-slate-300 font-black tracking-tighter uppercase">
                        يمكنك تعديل هذه البيانات لاحقاً من الإعدادات
                    </p>
                </div>
            </div>
        </div>
    );
}
