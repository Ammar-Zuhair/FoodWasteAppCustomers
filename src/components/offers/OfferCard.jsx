import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LocationIcon } from '../icons/Icons';
import { useLanguage } from '../../contexts/LanguageContext';
import { addToCart, updateCartItem } from '../../utils/api/consumer';
import ProductImage from '../shared/ProductImage';

// ألوان متنوعة للبطاقات
const cardAccents = [
  { border: '#0891B2', bg: 'rgba(8, 145, 178, 0.08)', glow: 'rgba(8, 145, 178, 0.15)' },
  { border: '#059669', bg: 'rgba(5, 150, 105, 0.08)', glow: 'rgba(5, 150, 105, 0.15)' },
  { border: '#7C3AED', bg: 'rgba(124, 58, 237, 0.08)', glow: 'rgba(124, 58, 237, 0.15)' },
  { border: '#D97706', bg: 'rgba(217, 119, 6, 0.08)', glow: 'rgba(217, 119, 6, 0.15)' },
  { border: '#DC2626', bg: 'rgba(220, 38, 38, 0.08)', glow: 'rgba(220, 38, 38, 0.15)' },
  { border: '#2563EB', bg: 'rgba(37, 99, 235, 0.08)', glow: 'rgba(37, 99, 235, 0.15)' },
];

export default function OfferCard({ offer, product, onAddToCart, onOfferClick, initialQuantity = 0, index = 0 }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(initialQuantity);
  const [updating, setUpdating] = useState(false);

  // اختيار لون فريد
  const accentIndex = (offer?.id || index) % cardAccents.length;
  const accent = cardAccents[accentIndex];

  useEffect(() => {
    setQuantity(initialQuantity);
  }, [initialQuantity]);



  // Handle backend data structure (offer) or legacy prop (product)
  const data = offer ? {
    id: offer.id || offer.product_id,
    name: offer.product_name || offer.listing_title,
    price: offer.discounted_price,
    oldPrice: offer.original_price,
    discount: offer.discount_percent,
    store: offer.supermarket_name || offer.merchant_name,
    storeId: offer.supermarket_id || offer.merchant_id,  // Support both field names
    distance: offer.distance ? `${offer.distance} كم` : null,
    image: offer.product_image_url,
    categoryId: offer.category_id,
    contents: offer.contents || offer.description,  // For showing offer details
    description: offer.description,
    validTo: offer.valid_to,
  } : product;

  const fallbackProducts = [
    { id: 1, name: 'حليب بقري طازج', price: 1500, oldPrice: 2500, discount: 40, store: 'مزرعة الخير', distance: '1.5 كم' },
  ];

  const displayProduct = data || fallbackProducts[0];
  const isBundle = displayProduct.categoryId === 'offers' || displayProduct.categoryId === 'bundles';
  const hasDiscount = displayProduct.discount > 0;

  const handleCardClick = (e) => {
    // If this is an offer, show details modal instead of navigating
    if (isBundle && displayProduct.contents) {
      e.stopPropagation();
      if (onOfferClick) onOfferClick(displayProduct);
    } else if (isBundle) {
      navigate(`/product/${displayProduct.id}`);
    }
  };

  const updateCart = async (newQty) => {
    if (updating || newQty < 0) return;

    setUpdating(true);
    try {
      if (newQty > quantity) {
        // إضافة
        await addToCart({
          productId: isBundle ? null : displayProduct.id,
          offerId: isBundle ? displayProduct.id : null,
          merchantId: parseInt(displayProduct.storeId) || 1,
          productName: displayProduct.name,
          quantity: 1,
          unitPrice: displayProduct.price,
          productImageUrl: displayProduct.image,
        });
      }
      // TODO: للتقليل، نحتاج endpoint للتحديث
      setQuantity(newQty);
      if (onAddToCart) onAddToCart();
    } catch (error) {
      console.error('Error updating cart:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    updateCart(quantity + 1);
  };

  const handleRemove = async (e) => {
    e.stopPropagation();
    if (updating || quantity <= 0) return;

    setUpdating(true);
    const newQty = quantity - 1;
    try {
      await updateCartItem(displayProduct.id, newQty, isBundle);
      setQuantity(newQty);
      if (onAddToCart) onAddToCart();
    } catch (error) {
      console.error('Error updating cart:', error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group w-full rounded-2xl p-3 flex gap-3 items-center active:scale-[0.98] transition-all duration-300 relative overflow-hidden ${isBundle ? 'cursor-pointer' : ''}`}
      style={{
        background: hasDiscount ? accent.bg : '#FFFFFF',
        border: `2px solid ${hasDiscount ? accent.border : '#f1f5f9'}`,
        boxShadow: hasDiscount ? `0 8px 25px ${accent.glow}` : '0 2px 8px rgba(0,0,0,0.05)'
      }}
    >
      {/* Decorative gradient for discounted items */}
      {hasDiscount && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-xl opacity-30"
            style={{ background: accent.border }}></div>
          <div className="absolute -bottom-2 -left-2 w-10 h-10 rounded-full blur-lg opacity-20"
            style={{ background: accent.border }}></div>
        </div>
      )}

      {/* Product Info - Left Side */}
      <div className="flex-1 min-w-0 flex flex-col justify-center h-full pr-1 text-right relative z-10">
        <h3 className="text-sm font-black text-slate-800 mb-1 truncate leading-tight">{displayProduct.name}</h3>

        <div className="flex items-center gap-1 text-slate-400 text-[9px] mb-2 justify-end">
          <LocationIcon className="w-2.5 h-2.5 flex-shrink-0" />
          <span className="truncate">{displayProduct.store || 'متجر'}</span>
          {displayProduct.distance && (
            <>
              <span>•</span>
              <span className="whitespace-nowrap font-medium">{displayProduct.distance}</span>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* Quantity Controls */}
          {quantity === 0 ? (
            <button
              onClick={handleAdd}
              disabled={updating}
              className="text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg active:scale-95 transition-all shadow-sm flex items-center gap-0.5"
              style={{
                background: hasDiscount ? accent.border : '#429EBD',
                boxShadow: hasDiscount ? `0 4px 12px ${accent.glow}` : '0 2px 8px rgba(66, 158, 189, 0.3)'
              }}
            >
              {updating ? (
                <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>+</span>
                  <span>إضافة</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center rounded-lg overflow-hidden shadow-sm"
              style={{ background: hasDiscount ? accent.border : '#429EBD' }}>
              {/* زر الزيادة */}
              <button
                onClick={handleAdd}
                disabled={updating}
                className="w-6 h-6 flex items-center justify-center text-white font-bold text-sm active:bg-white/20 transition-colors"
              >
                +
              </button>

              {/* العدد */}
              <span className="w-5 text-center text-white font-bold text-xs">
                {updating ? '.' : quantity}
              </span>

              {/* زر التقليل */}
              <button
                onClick={handleRemove}
                disabled={updating}
                className="w-6 h-6 flex items-center justify-center text-white font-bold text-sm active:bg-white/20 transition-colors"
              >
                −
              </button>
            </div>
          )}

          {/* السعر */}
          <div className="flex flex-col items-end">
            <span className="text-base font-black" style={{ color: hasDiscount ? accent.border : '#22c55e' }}>
              {Number(displayProduct.price).toLocaleString()} <span className="text-[10px]">ر.ي</span>
            </span>
            {hasDiscount && displayProduct.oldPrice && (
              <span className="text-[10px] text-slate-400 line-through">
                {Number(displayProduct.oldPrice).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Product Image Holder - Right Side */}
      <div className="w-20 h-20 rounded-xl flex items-center justify-center flex-shrink-0 relative overflow-hidden"
        style={{
          background: hasDiscount ? `linear-gradient(135deg, ${accent.bg}, white)` : '#f8fafc',
          border: `1px solid ${hasDiscount ? accent.border + '30' : '#e2e8f0'}`
        }}>
        <ProductImage
          src={displayProduct.image}
          alt={displayProduct.name}
          className="w-full h-full object-cover"
          fallbackClassName="text-hsa-primary/20 dark:text-[#429EBD]/10 font-bold text-sm tracking-widest select-none"
        />

        {/* Discount Badge - Enhanced */}
        {hasDiscount && (
          <div className="absolute top-0 right-0 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-bl-lg shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${accent.border}, ${accent.border}dd)`,
              boxShadow: `0 2px 8px ${accent.glow}`
            }}>
            <span className="relative z-10">{Math.round(displayProduct.discount)}%</span>
            <div className="absolute inset-0 bg-white/20 animate-pulse rounded-bl-lg"></div>
          </div>
        )}

        {/* Quantity Badge */}
        {quantity > 0 && (
          <div className="absolute top-0 left-0 text-white text-[10px] font-bold w-5 h-5 rounded-br-lg flex items-center justify-center shadow-sm"
            style={{ background: accent.border }}>
            {quantity}
          </div>
        )}

        {/* Bundle indicator */}
        {isBundle && (
          <div className="absolute bottom-0 left-0 right-0 text-white text-[8px] font-bold py-0.5 text-center"
            style={{ background: `${accent.border}ee` }}>
            عرض 📦
          </div>
        )}
      </div>
    </div>
  );
}

