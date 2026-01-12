import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCart, removeFromCart, calculateDeliveryFee, checkoutCart } from '../utils/api/consumer';
import ProductImage from '../components/shared/ProductImage';

export default function CartPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const merchantId = location.state?.merchantId;

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deliveryFee, setDeliveryFee] = useState(400);
    const [checkingOut, setCheckingOut] = useState(false);

    useEffect(() => {
        loadCart();
    }, []);

    async function loadCart() {
        try {
            setLoading(true);
            const data = await getCart(merchantId);
            setCart(data);

            // حساب تكلفة التوصيل
            const lat = localStorage.getItem('user_lat');
            const lon = localStorage.getItem('user_lon');
            if (lat && lon) {
                try {
                    const feeData = await calculateDeliveryFee(1, parseFloat(lat), parseFloat(lon));
                    setDeliveryFee(feeData.delivery_fee);
                } catch (e) {
                    console.log('Using default delivery fee');
                }
            }
        } catch (error) {
            console.error('Error loading cart:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleRemove(itemId) {
        try {
            await removeFromCart(itemId);
            loadCart();
        } catch (error) {
            console.error('Error removing item:', error);
        }
    }

    async function handleCheckout() {
        if (!cart || cart.total_items === 0) return;

        setCheckingOut(true);
        try {
            const lat = parseFloat(localStorage.getItem('user_lat')) || 15.3694;
            const lon = parseFloat(localStorage.getItem('user_lon')) || 44.191;

            const result = await checkoutCart({
                merchantId: merchantId || (cart?.items?.[0]?.merchant_id) || 1,
                deliveryLatitude: lat,
                deliveryLongitude: lon,
                deliveryAddress: 'عنوان التوصيل',
                usePoints: 0,
            });

            alert(`تم إنشاء الطلب بنجاح!\nرقم الطلب: ${result.order_number}\nالنقاط المكتسبة: ${result.points_earned}`);
            navigate('/home');
        } catch (error) {
            console.error('Checkout error:', error);
            alert('فشل في إنشاء الطلب');
        } finally {
            setCheckingOut(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[#429EBD] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    const subtotal = cart?.subtotal || 0;
    const total = subtotal + deliveryFee;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-72" dir="rtl">
            {/* Header */}
            <header className="bg-white dark:bg-slate-900 sticky top-0 z-50 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center"
                    >
                        <span className="text-xl">→</span>
                    </button>
                    <h1 className="text-xl font-black text-slate-800 dark:text-white">سلة التسوق</h1>
                </div>
            </header>

            {/* Cart Items */}
            <main className="p-6">
                {!cart || cart.total_items === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">🛒</div>
                        <p className="text-slate-400 font-bold text-lg mb-4">السلة فارغة</p>
                        <button
                            onClick={() => navigate('/offers')}
                            className="bg-[#429EBD] text-white px-6 py-3 rounded-xl font-bold"
                        >
                            تصفح العروض
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {cart.items.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white dark:bg-slate-900 rounded-2xl p-4 flex items-center gap-4 shadow-sm"
                            >
                                {/* صورة المنتج */}
                                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                                    <ProductImage
                                        src={item.product_image_url}
                                        alt={item.product_name}
                                        className="w-full h-full object-cover"
                                        fallbackEmoji="📦"
                                    />
                                </div>

                                {/* تفاصيل المنتج */}
                                <div className="flex-1">
                                    <h3 className="font-bold text-slate-800 dark:text-white">{item.product_name}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[#429EBD] font-black">{Number(item.unit_price).toLocaleString()} ر.ي</span>
                                        <span className="text-slate-400 text-sm">× {item.quantity}</span>
                                    </div>
                                    <p className="text-green-500 font-bold mt-1">{Number(item.total_price).toLocaleString()} ر.ي</p>
                                </div>

                                {/* زر الحذف */}
                                <button
                                    onClick={() => handleRemove(item.id)}
                                    className="w-10 h-10 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl flex items-center justify-center"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Summary & Checkout */}
            {cart && cart.total_items > 0 && (
                <div className="fixed bottom-28 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-6 space-y-4 z-40 rounded-t-3xl shadow-2xl">
                    {/* ملخص */}
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-slate-500">المجموع الفرعي</span>
                            <span className="font-bold text-slate-800 dark:text-white">{Number(subtotal).toLocaleString()} ر.ي</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">التوصيل</span>
                            <span className="font-bold text-slate-800 dark:text-white">{Number(deliveryFee).toLocaleString()} ر.ي</span>
                        </div>
                        <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex justify-between text-lg">
                            <span className="font-bold text-slate-800 dark:text-white">الإجمالي</span>
                            <span className="font-black text-[#429EBD]">{Number(total).toLocaleString()} ر.ي</span>
                        </div>
                    </div>

                    {/* زر الدفع */}
                    <button
                        onClick={handleCheckout}
                        disabled={checkingOut}
                        className="w-full bg-[#429EBD] text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
                    >
                        {checkingOut ? (
                            <>
                                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                <span>جاري الإنشاء...</span>
                            </>
                        ) : (
                            <>
                                <span>إتمام الطلب</span>
                                <span>💳</span>
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
