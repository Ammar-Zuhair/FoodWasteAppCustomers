import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { getOfferDetails } from '../utils/api/consumer';
import ProductImage from '../components/shared/ProductImage';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOffer = async () => {
      setLoading(true);
      try {
        const data = await getOfferDetails(id);
        setOffer(data);
      } catch (err) {
        console.error('Error fetching offer:', err);
        setError('فشل في تحميل بيانات المنتج');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOffer();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0f172a] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#429EBD] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !offer) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0f172a] flex flex-col items-center justify-center p-6 text-center">
        <p className="text-red-500 font-bold mb-4">{error || 'المنتج غير موجود'}</p>
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-2 bg-[#429EBD] text-white rounded-xl font-bold"
        >
          {t('back')}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <header
        className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] text-white px-6 pb-20 rounded-b-[4rem] relative z-0 shadow-2xl shadow-[#429EBD]/20"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
      >
        <div className="flex items-center justify-center relative">
          <button
            onClick={() => navigate(-1)}
            className="absolute right-0 w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-all z-20 border border-white/20"
          >
            <span className="rtl:rotate-180 text-white font-black">→</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-center">تفاصيل العرض</h1>
        </div>
      </header>

      <div className="px-5 -mt-12 relative z-10 pb-10">
        <div className="bg-white rounded-[3rem] border border-slate-50 p-6 sm:p-8 shadow-xl shadow-slate-200/50">
          <div className="text-center mb-8">
            <div className="w-32 h-32 sm:w-40 sm:h-40 bg-slate-50 rounded-[3rem] mx-auto flex items-center justify-center mb-6 shadow-inner overflow-hidden border border-slate-100 p-4">
              <ProductImage
                src={offer.product_image_url}
                alt={offer.product_name}
                className="w-full h-full object-contain"
              />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2">{offer.listing_title || offer.product_name}</h2>
            <p className="text-base sm:text-lg text-[#429EBD] font-black">
              {offer.supermarket_name}
              {offer.distance && ` • متبعد ${offer.distance} ${t('km')}`}
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 font-bold text-base">{t('originalPrice')}</span>
              <span className="text-slate-400 line-through text-base font-bold">{Number(offer.original_price).toLocaleString()} ر.ي</span>
            </div>
            <div className="flex justify-between items-center p-5 bg-[#429EBD]/5 rounded-[2rem] border border-[#429EBD]/10">
              <span className="text-slate-800 font-black text-lg">{t('discountPrice')}</span>
              <span className="text-3xl font-black text-green-500">{Number(offer.discounted_price).toLocaleString()} ر.ي</span>
            </div>
            {offer.discount_percent > 0 && (
              <div className="flex justify-between items-center p-4 bg-orange-50 rounded-2xl border border-orange-100">
                <span className="text-orange-900 font-bold text-base">{t('discount')}</span>
                <span className="text-xl font-black text-orange-500">-{offer.discount_percent}%</span>
              </div>
            )}

            {offer.description && (
              <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 text-right">
                <p className="text-[#429EBD] font-black mb-2 text-base flex items-center justify-end gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  وصف العرض
                </p>
                <p className="text-slate-600 text-base leading-relaxed font-bold">{offer.description}</p>
              </div>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-8 text-right flex items-center justify-between">
            <span className="text-slate-400 font-bold text-sm">
              {offer.valid_to && `${t('expiryDate')}: ${new Date(offer.valid_to).toLocaleDateString()}`}
            </span>
            <span className="text-[#429EBD] font-black text-sm flex items-center gap-2">
              {t('safeProduct')}
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </span>
          </div>

          <button className="w-full bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-[#429EBD]/20 hover:shadow-2xl transition-all duration-300 active:scale-[0.97] flex items-center justify-center gap-3">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            {t('addToCart')}
          </button>
        </div>
      </div>
    </div>
  );
}


