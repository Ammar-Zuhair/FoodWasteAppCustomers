import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart } from '../../utils/api/consumer';

export default function FloatingCartBar({ refreshTrigger = 0, merchantId = null }) {
    const navigate = useNavigate();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCart();
    }, [refreshTrigger, merchantId]);

    async function loadCart() {
        try {
            // Pass merchantId to filter cart by current store
            const data = await getCart(merchantId);
            setCart(data);
        } catch (error) {
            console.error('Error loading cart:', error);
        } finally {
            setLoading(false);
        }
    }

    // لا تظهر الشريط إذا كانت السلة فارغة
    if (loading || !cart || cart.total_items === 0) {
        return null;
    }

    return (
        <div className="fixed bottom-28 left-4 right-4 z-40 animate-slide-up">
            <div className="bg-[#429EBD] rounded-2xl p-4 shadow-2xl flex items-center justify-between">
                {/* معلومات السلة */}
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <span className="text-2xl">🛒</span>
                        </div>
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-black shadow-lg">
                            {cart.total_items}
                        </div>
                    </div>
                    <div className="text-white">
                        <div className="text-sm font-bold">{cart.total_items} منتجات</div>
                        <div className="text-lg font-black">{Number(cart.subtotal).toLocaleString()} ر.ي</div>
                    </div>
                </div>

                {/* زر السلة */}
                <button
                    onClick={() => navigate('/cart', { state: { merchantId } })}
                    className="bg-white text-[#429EBD] px-6 py-3 rounded-xl font-black flex items-center gap-2 active:scale-95 transition-transform shadow-lg"
                >
                    <span>عرض السلة</span>
                    <span className="text-lg">←</span>
                </button>
            </div>
        </div>
    );
}
