import { useState } from 'react';
import ProductImage from '../shared/ProductImage';
import { LocationIcon } from '../icons/Icons';
import { addToCart } from '../../utils/api/consumer';

export default function OfferDetailsModal({ offer, onClose, onAddToCart }) {
    const [updating, setUpdating] = useState(false);

    // If offer is null, don't render
    if (!offer) return null;

    // Map offer data if needed, similar to OfferCard
    const displayProduct = offer; // Assumes offer is already mapped in MarketDetailsPage

    const isBundle = displayProduct.category_id === 'offers' || displayProduct.category_id === 'bundles' || displayProduct.contents;

    const handleAdd = async (e) => {
        e.stopPropagation(); // Just in case
        setUpdating(true);
        try {
            await addToCart({
                productId: isBundle ? null : displayProduct.id,
                offerId: isBundle ? displayProduct.id : null,
                merchantId: parseInt(displayProduct.supermarket_id || displayProduct.merchant_id) || 1,
                productName: displayProduct.product_name || displayProduct.name,
                quantity: 1,
                unitPrice: displayProduct.discounted_price || displayProduct.price,
                productImageUrl: displayProduct.product_image_url || displayProduct.image,
            });

            if (onAddToCart) onAddToCart();
            onClose(); // Close after adding? User might want to add more. User said "Cannot exit", so maybe better to keep open or close? Usually close is fine or optional. User didn't specify. I'll close for better UX if they just want to add once.
        } catch (error) {
            console.error('Error updating cart:', error);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
                onClick={onClose}
            />

            {/* Modal Panel */}
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0 pointer-events-none">
                <div
                    className="pointer-events-auto relative transform overflow-hidden rounded-[2rem] bg-white dark:bg-slate-900 text-right shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md animate-scale-up"
                    onClick={(e) => e.stopPropagation()}
                    dir="rtl"
                >
                    {/* Header Image Background */}
                    <div className="h-40 bg-slate-100 dark:bg-slate-800 relative">
                        <ProductImage
                            src={displayProduct.product_image_url || displayProduct.image}
                            alt={displayProduct.product_name || displayProduct.name}
                            className="w-full h-full object-cover opacity-90"
                            fallbackClassName="hidden"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white dark:to-slate-900"></div>

                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 w-9 h-9 bg-white/80 dark:bg-black/50 backdrop-blur rounded-full flex items-center justify-center text-slate-700 dark:text-white shadow-sm hover:bg-white transition-colors cursor-pointer z-20"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="px-6 pb-6 relative z-10 -mt-12">
                        {/* Centered Image Circle */}
                        <div className="flex justify-center mb-4">
                            <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-1">
                                <ProductImage
                                    src={displayProduct.product_image_url || displayProduct.image}
                                    alt={displayProduct.product_name || displayProduct.name}
                                    className="w-full h-full object-cover rounded-xl"
                                    fallbackClassName="text-xs"
                                />
                            </div>
                        </div>

                        {/* Title & Info */}
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2 leading-tight">{displayProduct.product_name || displayProduct.name}</h2>

                            <div className="flex items-center justify-center gap-2 flex-wrap">
                                {displayProduct.discount_percent > 0 && (
                                    <span className="bg-red-50 text-red-500 text-xs font-bold px-3 py-1 rounded-full border border-red-100">
                                        خصم {Math.round(displayProduct.discount_percent)}%
                                    </span>
                                )}

                                {displayProduct.distance && (
                                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                                        <LocationIcon className="w-3 h-3" />
                                        {displayProduct.distance}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Price */}
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 mb-6 flex items-center justify-between border border-slate-100 dark:border-slate-700/50">
                            <span className="text-slate-500 dark:text-slate-400 font-bold text-sm">السعر النهائي</span>
                            <div className="flex items-center gap-3">
                                {(displayProduct.original_price || displayProduct.oldPrice) > (displayProduct.discounted_price || displayProduct.price) && (
                                    <span className="text-sm text-slate-400 line-through decoration-slate-400/50">
                                        {Number(displayProduct.original_price || displayProduct.oldPrice).toLocaleString()}
                                    </span>
                                )}
                                <span className="text-2xl font-black text-[#429EBD]">
                                    {Number(displayProduct.discounted_price || displayProduct.price).toLocaleString()} <span className="text-sm text-slate-400 font-normal">ر.ي</span>
                                </span>
                            </div>
                        </div>

                        {/* Contents */}
                        <div className="min-h-[100px] mb-6">
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                                <span>📦</span> محتويات العرض
                            </h4>
                            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 space-y-3 shadow-sm">
                                {displayProduct.contents?.split('+').map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3">
                                        <div className="w-5 h-5 rounded-full bg-green-100/80 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                                            <span className="text-green-600 dark:text-green-400 text-[10px] font-bold">✓</span>
                                        </div>
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.trim()}</span>
                                    </div>
                                ))}
                                {!displayProduct.contents && (
                                    <p className="text-sm text-slate-400 text-center py-2">لا توجد تفاصيل إضافية</p>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        {displayProduct.description && displayProduct.description !== displayProduct.contents && (
                            <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-6 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                {displayProduct.description}
                            </p>
                        )}

                        {/* Add Button */}
                        <button
                            onClick={handleAdd}
                            disabled={updating}
                            className="w-full bg-[#429EBD] hover:bg-[#388ba8] text-white py-4 rounded-xl font-black text-lg flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#429EBD]/20 disabled:opacity-70 disabled:grayscale cursor-pointer"
                        >
                            {updating ? (
                                <span className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></span>
                            ) : (
                                <>
                                    <span>أضف للسلة</span>
                                    <span className="bg-white/20 rounded-full w-6 h-6 flex items-center justify-center text-xs">＋</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
