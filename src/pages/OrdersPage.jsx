import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { getOrders } from '../utils/api/consumer';

export default function OrdersPage() {
    const { t, language } = useLanguage();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await getOrders();
            setOrders(data);
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError('فشل في تحميل الطلبات');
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

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-24">
            {/* Header */}
            <header
                className="sticky top-0 left-0 right-0 z-40 bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] pb-6 px-6 rounded-b-[2.5rem] shadow-2xl shadow-[#429EBD]/20"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)' }}
            >
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-transform border border-white/20"
                    >
                        <svg className="w-5 h-5 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h1 className="text-xl font-black text-white">طلباتي</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            {/* Main Content */}
            <main className="pt-6 px-4 space-y-4">
                {loading ? (
                    // Loading Skeletons
                    [1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-3xl p-4 border border-slate-100 animate-pulse">
                            <div className="flex justify-between items-start mb-4">
                                <div className="h-4 w-24 bg-slate-100 rounded"></div>
                                <div className="h-6 w-20 bg-slate-50 rounded-full"></div>
                            </div>
                            <div className="space-y-2 mb-4">
                                <div className="h-3 w-3/4 bg-slate-100 rounded"></div>
                                <div className="h-3 w-1/2 bg-slate-50 rounded"></div>
                            </div>
                            <div className="h-10 w-full bg-slate-50 rounded-xl"></div>
                        </div>
                    ))
                ) : error ? (
                    <div className="text-center py-10">
                        <div className="bg-red-50 text-red-400 p-4 rounded-2xl inline-block mb-2">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <p className="text-slate-400 font-bold">{error}</p>
                        <button
                            onClick={fetchOrders}
                            className="mt-4 px-6 py-2 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-xl font-bold text-sm active:scale-95 transition-transform shadow-lg shadow-[#429EBD]/20"
                        >
                            إعادة المحاولة
                        </button>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="bg-white p-6 rounded-[2rem] inline-block mb-4 shadow-xl shadow-slate-200 border border-slate-50">
                            <svg className="w-12 h-12 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-2">لا توجد طلبات حتى الآن</h3>
                        <p className="text-slate-400 text-sm mb-6">لم تقم بإجراء أي طلبات بعد. تصفح العروض وابدأ التسوق!</p>
                        <button
                            onClick={() => navigate('/home')}
                            className="px-8 py-3 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-xl font-bold shadow-lg shadow-[#429EBD]/20 active:scale-95 transition-transform"
                        >
                            تسوق الآن
                        </button>
                    </div>
                ) : (
                    // Orders List
                    orders.map((order) => (
                        <div
                            key={order.id}
                            className="bg-white rounded-[1.5rem] p-5 border border-slate-100 shadow-xl shadow-slate-200/50 active:scale-[0.99] transition-transform"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 mb-1">طلب #{order.id}</p>
                                    <p className="text-sm font-black text-slate-800">
                                        {new Date(order.created_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-black border ${getStatusColor(order.status)}`}>
                                    {getStatusText(order.status)}
                                </span>
                            </div>

                            <div className="border-t border-slate-50 py-3 mb-3">
                                <div className="flex items-center justify-between text-sm mb-1">
                                    <span className="text-slate-400 font-bold">المجموع</span>
                                    <span className="font-black text-[#429EBD]">{Number(order.total_amount).toLocaleString()} ر.ي</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-400 font-bold">عدد المنتجات</span>
                                    <span className="font-black text-slate-700">{order.items_count || 0} منتج</span>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate(`/orders/${order.id}`)}
                                className="w-full py-2.5 bg-slate-50 text-slate-600 rounded-xl text-sm font-bold active:bg-[#429EBD] active:text-white transition-all border border-slate-100"
                            >
                                عرض التفاصيل
                            </button>
                        </div>
                    ))
                )}
            </main>
        </div>
    );
}
