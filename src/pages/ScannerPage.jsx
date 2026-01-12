import { useState, useEffect, useRef } from 'react';
import { ScannerIcon, CheckIcon, ArrowRightIcon } from '../components/icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';
import { startBarcodeScanner, stopScanning } from '../utils/barcodeScanner';
import { scanProduct, addToFridge } from '../utils/api/consumer';
import ProductImage from '../components/shared/ProductImage';

export default function ScannerPage() {
  const { t } = useLanguage();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [addingToFridge, setAddingToFridge] = useState(false);
  const [addedToFridge, setAddedToFridge] = useState(false);
  const scannerRef = useRef(null);

  // Auto-start scanning when page opens
  useEffect(() => {
    // انتظار تحميل العنصر في DOM
    const timer = setTimeout(() => {
      const element = document.getElementById('scanner-container');
      if (element && !result && !scanning) {
        startScan();
      }
    }, 300);

    // Cleanup: stop scanning when component unmounts
    return () => {
      clearTimeout(timer);
      stopScanning();
    };
  }, []);

  const startScan = async () => {
    try {
      setScanning(true);
      setError(null);

      // بدء مسح الباركود
      await startBarcodeScanner(
        'scanner-container',
        async (decodedText) => {
          // نجح المسح - إيقاف الكاميرا
          await stopScanning();
          setScanning(false);
          setLoading(true);

          // إرسال الباركود إلى API
          try {
            const productData = await scanProduct(decodedText);

            // Handle the API response structure
            if (productData.success) {
              setResult({
                productId: productData.product_id,
                batchId: productData.batch_id,
                code: decodedText,
                product: productData.product_name || 'منتج غير معروف',
                expiryDate: productData.expiry_date || 'غير متوفر',
                productionDate: productData.production_date,
                batchCode: productData.batch_code,
                daysUntilExpiry: productData.days_until_expiry,
                status: productData.status, // 'safe', 'expired', 'expiring_soon', 'not_found'
                message: productData.message,
                image: productData.product_image_url,
                storageTip: productData.storage_tip,
                storageTempRange: productData.storage_temp_range,
              });
            } else {
              // Product not found
              setResult({
                code: decodedText,
                product: productData.message || 'منتج غير موجود',
                expiryDate: null,
                status: 'not_found',
                message: productData.message,
              });
            }
          } catch (apiError) {
            console.error('Error fetching product data:', apiError);
            // في حالة فشل API، نعرض الباركود فقط
            setResult({
              code: decodedText,
              product: 'حدث خطأ في الاتصال',
              expiryDate: null,
              status: 'error',
              message: 'تعذر الاتصال بالخادم. تأكد من اتصالك بالإنترنت.',
            });
          } finally {
            setLoading(false);
          }
        },
        (errorMessage) => {
          // خطأ في المسح (عادة ما يكون طبيعي - لا يوجد باركود في الإطار)
          // لا نعرض الخطأ للمستخدم لأنه طبيعي
        }
      );
    } catch (error) {
      console.error('Scan error:', error);
      setError(error.message || 'حدث خطأ أثناء فتح الكاميرا');
      setScanning(false);
    }
  };

  const handleScanAnother = async () => {
    setResult(null);
    setError(null);
    setAddedToFridge(false);
    await stopScanning();
    // إعادة بدء المسح بعد قليل
    setTimeout(() => {
      startScan();
    }, 300);
  };

  const handleAddToFridge = async () => {
    if (!result || addedToFridge) return;

    setAddingToFridge(true);
    try {
      await addToFridge({
        product_id: result.productId || null,
        batch_id: result.batchId || null,
        barcode: result.code,
        product_name: result.product || 'منتج غير معروف',
        expiry_date: result.expiryDate || null,
        production_date: result.productionDate || null,
        quantity: 1,
        unit: 'piece',
      });
      setAddedToFridge(true);
    } catch (err) {
      console.error('Error adding to fridge:', err);
      alert('فشل في إضافة المنتج للثلاجة');
    } finally {
      setAddingToFridge(false);
    }
  };

  // Get status color and icon
  const getStatusStyle = () => {
    switch (result?.status) {
      case 'safe':
        return { bg: 'bg-green-50', border: 'border-green-100', text: 'text-green-800', subtext: 'text-green-600' };
      case 'expired':
        return { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-800', subtext: 'text-red-600' };
      case 'expiring_soon':
        return { bg: 'bg-orange-50', border: 'border-orange-100', text: 'text-orange-800', subtext: 'text-orange-600' };
      case 'not_found':
      case 'error':
      default:
        return { bg: 'bg-slate-50', border: 'border-slate-100', text: 'text-slate-800', subtext: 'text-slate-500' };
    }
  };

  return (
    <div className="min-h-dvh bg-[#F8F9FA] flex flex-col">
      {/* Header */}
      <div
        className="px-5 pb-16 bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] rounded-b-[4rem] shadow-2xl shadow-[#429EBD]/20 relative flex justify-center items-center z-0"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
      >
        <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center absolute left-5 shadow-inner border border-white/20">
          <img src="logo_name.png" alt="Logo" className="h-10 w-auto object-contain brightness-0 invert" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl mb-1 !text-white">{t('scanTitle')}</h1>
          <p className="text-sm font-bold !text-white/70">{t('scanSubtitle')}</p>
        </div>
      </div>

      {/* Scanner Area */}
      <div className="flex-1 flex flex-col items-center justify-start px-5 -mt-8 relative z-10">
        {!result ? (
          <>
            {/* Scanner Container */}
            <div className="w-full max-w-xs aspect-square rounded-[3rem] relative overflow-hidden mb-8 bg-black shadow-2xl ring-8 ring-white shadow-slate-200">
              <div id="scanner-container" className="w-full h-full" ref={scannerRef}></div>

              {/* Scanner Frame Overlay */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-white/30 rounded-[2rem] relative">
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#429EBD] rounded-tr-2xl" />
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#429EBD] rounded-tl-2xl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#429EBD] rounded-br-2xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#429EBD] rounded-bl-2xl" />

                  {/* Scanning Line Animation */}
                  {scanning && (
                    <div className="absolute left-0 right-0 h-1 bg-[#429EBD] shadow-[0_0_15px_#429EBD] animate-scan top-1/2"></div>
                  )}
                </div>
              </div>

              <div className="absolute bottom-4 left-0 right-0 text-center text-white text-xs font-black z-10 bg-black/40 backdrop-blur-md py-1.5 uppercase tracking-widest">
                {loading ? 'جاري التحقق...' : scanning ? t('scanningValue') : t('placeBarcode')}
              </div>
            </div>

            {/* Loading indicator */}
            {loading && (
              <div className="flex items-center gap-3 mb-4 bg-white px-6 py-4 rounded-3xl shadow-xl shadow-slate-200 border border-slate-100">
                <div className="w-6 h-6 border-2 border-slate-100 border-t-[#429EBD] rounded-full animate-spin"></div>
                <p className="text-slate-500 font-black text-sm">جاري التحقق من المنتج...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-4 text-center max-w-xs mx-auto">
                <p className="text-red-400 text-sm font-bold">{error}</p>
              </div>
            )}

            {!scanning && !loading && (
              <button
                onClick={startScan}
                className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-10 py-4 rounded-[2rem] font-black flex items-center gap-3 shadow-xl shadow-[#429EBD]/20 active:scale-[0.98] transition-all"
              >
                <div className="p-1.5 bg-white/20 rounded-xl">
                  <ScannerIcon className="w-6 h-6" />
                </div>
                <span className="text-lg">{t('startScan')}</span>
              </button>
            )}
          </>
        ) : (
          <div className="w-full max-w-sm bg-white rounded-[3.5rem] p-8 shadow-2xl shadow-slate-200 border border-slate-50 animate-in zoom-in-95 duration-300">
            <div className="text-center mb-6">
              {/* Product Image if available */}
              {result.image && (
                <div className="w-28 h-28 mx-auto mb-6 rounded-[2.5rem] overflow-hidden bg-slate-50 border border-slate-100 p-2 shadow-inner">
                  <ProductImage src={result.image} alt={result.product} className="w-full h-full object-contain" />
                </div>
              )}

              {!result.image && (
                <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-4 ${result.status === 'safe' ? 'bg-green-50' :
                  result.status === 'expired' ? 'bg-red-50' :
                    result.status === 'expiring_soon' ? 'bg-orange-50' :
                      'bg-slate-50'
                  }`}>
                  {result.status === 'safe' ? (
                    <CheckIcon className="w-10 h-10 text-green-500" />
                  ) : result.status === 'expired' ? (
                    <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : result.status === 'expiring_soon' ? (
                    <svg className="w-10 h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  ) : (
                    <svg className="w-10 h-10 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
              )}

              <h2 className="text-2xl font-black text-slate-800 mb-2">
                {result.status === 'safe' ? t('scanSuccess') :
                  result.status === 'expired' ? 'منتج منتهي!' :
                    result.status === 'expiring_soon' ? 'تحذير!' :
                      'نتيجة المسح'}
              </h2>
              <p className="text-[#429EBD] font-black">{result.product}</p>
            </div>

            {/* Status Message */}
            {(() => {
              const style = getStatusStyle();
              return (
                <div className={`${style.bg} border ${style.border} rounded-3xl p-5 mb-6 text-right`}>
                  <p className={`font-black ${style.text} mb-2 whitespace-pre-line text-lg leading-tight`}>{result.message}</p>
                  {result.expiryDate && (
                    <p className={`text-sm ${style.subtext} font-bold`}>{t('expiryDate')}: {result.expiryDate}</p>
                  )}
                  {result.daysUntilExpiry !== undefined && result.daysUntilExpiry !== null && (
                    <p className={`text-sm ${style.subtext} font-black mt-1`}>
                      {result.daysUntilExpiry > 0
                        ? `متبقي ${result.daysUntilExpiry} يوم`
                        : `منتهي منذ ${Math.abs(result.daysUntilExpiry)} يوم`}
                    </p>
                  )}
                  {result.batchCode && (
                    <p className="text-[10px] text-slate-300 mt-2 font-bold uppercase">BATCH: {result.batchCode}</p>
                  )}
                </div>
              );
            })()}

            {/* Storage Tip */}
            {result.storageTip && (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-8 text-right flex items-start gap-4">
                <span className="text-2xl">💡</span>
                <div>
                  <p className="font-black text-blue-700 text-sm">{result.storageTip}</p>
                  {result.storageTempRange && (
                    <p className="text-xs text-blue-400 mt-1 font-bold">درجة الحرارة: {result.storageTempRange}</p>
                  )}
                </div>
              </div>
            )}


            <button
              onClick={handleScanAnother}
              className="w-full bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white py-4 rounded-[2rem] font-black flex items-center justify-center gap-2 shadow-xl shadow-[#429EBD]/20 active:scale-[0.98] transition-all"
            >
              <span>{t('scanAnother')}</span>
              <ArrowRightIcon className="w-4 h-4 rtl:rotate-180" />
            </button>

            {/* Add to Fridge Button */}
            {result && result.status !== 'not_found' && result.status !== 'error' && (
              <button
                onClick={handleAddToFridge}
                disabled={addingToFridge || addedToFridge}
                className={`w-full mt-3 py-5 rounded-[2rem] font-black flex items-center justify-center gap-3 transition-all active:scale-[0.98] ${addedToFridge
                  ? 'bg-green-500 text-white'
                  : 'bg-white border-2 border-slate-100 text-slate-400'
                  } disabled:opacity-70`}
              >
                {addingToFridge ? (
                  <>
                    <div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin"></div>
                    <span>جاري الإضافة...</span>
                  </>
                ) : addedToFridge ? (
                  <>
                    <CheckIcon className="w-5 h-5" />
                    <span>تمت الإضافة للثلاجة ✓</span>
                  </>
                ) : (
                  <>
                    <span className="text-xl">🧊</span>
                    <span>إضافة إلى الثلاجة</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
