import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { getOrderDetails } from '../utils/api/consumer';

export default function OrderDetailsPage() {
    const { t, language } = useLanguage();
    const navigate = useNavigate();
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchOrderDetails();
    }, [id]);

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            const data = await getOrderDetails(id);
            setOrder(data);
        } catch (err) {
            console.error('Error fetching order details:', err);
            setError('فشل في تحميل تفاصيل الطلب');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
            case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusText = (status) => {
        const statusMap = {
            'pending': 'قيد الانتظار',
            'processing': 'جاري التحضير',
            'shipped': 'تم الشحن',
            'delivered': 'تم التوصيل',
            'cancelled': 'ملغي'
        };
        return statusMap[status] || status;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-[#429EBD] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-4">
                <div className="bg-red-50 text-red-500 p-4 rounded-2xl mb-4">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <p className="text-slate-400 font-bold mb-4">{error || 'الطلب غير موجود'}</p>
                <button
                    onClick={() => navigate('/orders')}
                    className="px-6 py-3 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-xl font-black active:scale-95 transition-all shadow-lg shadow-[#429EBD]/20"
                >
                    العودة للطلبات
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-24">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] rounded-b-[2.5rem] shadow-2xl shadow-[#429EBD]/20 pt-[env(safe-area-inset-top)] pb-6">
                <div className="px-6 h-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-transform border border-white/20"
                    >
                        <svg className="w-5 h-5 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h1 className="text-lg font-black text-white">تفاصيل الطلب</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="pt-32 px-5 space-y-6">
                {/* Status Card */}
                <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="text-xs text-slate-400 font-bold mb-1">رقم الطلب</p>
                            <p className="text-lg font-black text-slate-800 font-mono">{order.order_number}</p>
                        </div>
                        <span className={`px-4 py-2 rounded-xl text-sm font-black border ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400 font-bold">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>
                            {new Date(order.created_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </span>
                    </div>
                </div>

                {/* Merchant Info */}
                {order.merchant && (
                    <div className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center gap-4">
                        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-100">
                            {order.merchant.image ? (
                                <img src={order.merchant.image} alt={order.merchant.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl">🏪</span>
                            )}
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-bold mb-0.5">الطلب من متجر</p>
                            <h3 className="text-base font-black text-slate-800">{order.merchant.name}</h3>
                        </div>
                    </div>
                )}

                {/* Items List */}
                <div>
                    <h3 className="text-lg font-black text-slate-800 mb-4 px-2">المنتجات ({order.items.length})</h3>
                    <div className="space-y-3">
                        {order.items.map((item) => (
                            <div key={item.id} className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-slate-100 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-xl border border-slate-100">
                                        🛍️
                                    </div>
                                    <div>
                                        <h4 className="font-black text-slate-800 text-sm">{item.product_name}</h4>
                                        <p className="text-xs text-slate-400 font-bold mt-0.5">
                                            {item.quantity} x {Number(item.unit_price).toLocaleString()} ر.ي
                                        </p>
                                    </div>
                                </div>
                                <div className="text-left">
                                    <p className="font-black text-[#429EBD]">{Number(item.total_price).toLocaleString()} ر.ي</p>
                                    {item.is_expiring_soon && (
                                        <span className="text-[10px] text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full font-bold">
                                            قريب الانتهاء
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 space-y-3">
                    <h3 className="text-lg font-black text-slate-800 mb-4">ملخص الدفع</h3>

                    <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-bold">قيمة المنتجات</span>
                        <span className="font-black text-slate-800">{Number(order.subtotal).toLocaleString()} ر.ي</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-bold">رسوم التوصيل</span>
                        <span className="font-black text-slate-800">{Number(order.delivery_fee).toLocaleString()} ر.ي</span>
                    </div>

                    {order.discount_amount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                            <span className="font-bold">خصم النقاط</span>
                            <span className="font-black">-{Number(order.discount_amount).toLocaleString()} ر.ي</span>
                        </div>
                    )}

                    <div className="border-t border-slate-50 pt-3 mt-3 flex justify-between items-center">
                        <span className="font-black text-slate-800">الإجمالي</span>
                        <span className="font-black text-xl text-[#429EBD]">{Number(order.total_amount).toLocaleString()} ر.ي</span>
                    </div>
                </div>

                {/* Delivery Address */}
                {order.delivery_address && (
                    <div className="bg-white rounded-2xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                        <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                            <span>📍</span>
                            <span>عنوان التوصيل</span>
                        </h3>
                        <p className="text-slate-500 font-bold text-sm leading-relaxed">
                            {order.delivery_address}
                        </p>
                    </div>
                )}

            </main>
        </div>
    );
}
