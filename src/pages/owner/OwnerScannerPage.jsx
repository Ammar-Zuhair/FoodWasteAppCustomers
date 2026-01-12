import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScannerIcon, ArrowRightIcon } from '../../components/icons/Icons';
import { startBarcodeScanner, stopScanning } from '../../utils/barcodeScanner';
import { scanProduct } from '../../utils/api/consumer';
import { addOwnerProduct } from '../../utils/api/owner';
import { Modal, Input, Button, Alert } from '../../components/ui';

export default function OwnerScannerPage() {
    const navigate = useNavigate();
    const [scanning, setScanning] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [scannedProduct, setScannedProduct] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const scannerRef = useRef(null);

    // Auto-start scanning
    useEffect(() => {
        const timer = setTimeout(() => {
            const element = document.getElementById('scanner-container');
            if (element && !scanning && !showAddModal) {
                startScan();
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            stopScanning();
        };
    }, []);

    const startScan = async () => {
        try {
            setScanning(true);
            setError(null);
            await startBarcodeScanner(
                'scanner-container',
                async (decodedText) => {
                    await stopScanning();
                    setScanning(false);
                    handleScanSuccess(decodedText);
                },
                (err) => { }
            );
        } catch (error) {
            console.error('Scan error:', error);
            setError('حدث خطأ أثناء فتح الكاميرا');
            setScanning(false);
        }
    };

    const handleScanSuccess = async (barcode) => {
        setLoading(true);
        try {
            const data = await scanProduct(barcode);
            if (data.success && data.product_id) {
                setScannedProduct({
                    id: data.product_id,
                    name: data.product_name || 'منتج غير معروف',
                    expiry_date: data.expiry_date,
                    image_url: data.product_image_url
                });
                setShowAddModal(true);
            } else {
                setError(data.message || 'المنتج غير موجود');
            }
        } catch (err) {
            setError('فشل في التعرف على المنتج');
        } finally {
            setLoading(false);
        }
    };

    const handleRetry = () => {
        setScannedProduct(null);
        setError(null);
        setShowAddModal(false);
        startScan();
    };

    return (
        <div className="min-h-dvh bg-slate-950 flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-6 pb-12 rounded-b-[2rem] z-10">
                <div className="flex items-center gap-3 mb-2">
                    <button onClick={() => navigate('/owner/dashboard')} className="p-2 bg-white/20 rounded-full">
                        <ArrowRightIcon className="w-5 h-5 rtl:rotate-180" />
                    </button>
                    <h1 className="text-xl font-black">مسح منتج للإضافة</h1>
                </div>
                <p className="text-white/80 text-sm">امسح الباركود لإضافة المنتج للمخزون</p>
            </div>

            {/* Scanner Area */}
            <div className="flex-1 flex flex-col items-center px-5 -mt-8 relative z-20">
                <div className="w-full max-w-sm aspect-square bg-black rounded-3xl overflow-hidden shadow-2xl ring-4 ring-[#429EBD]/30 relative">
                    <div id="scanner-container" className="w-full h-full" ref={scannerRef}></div>

                    {/* Overlay */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className="w-64 h-64 border-2 border-[#429EBD] rounded-2xl relative opacity-80">
                            {scanning && (
                                <div className="absolute left-0 right-0 h-0.5 bg-[#429EBD] shadow-[0_0_15px_#429EBD] animate-scan top-1/2"></div>
                            )}
                        </div>
                    </div>

                    {!scanning && !loading && !error && !showAddModal && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                            <button onClick={startScan} className="bg-[#429EBD] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
                                <ScannerIcon className="w-6 h-6" />
                                <span>بدء المسح</span>
                            </button>
                        </div>
                    )}
                </div>

                {loading && (
                    <div className="mt-8 flex items-center gap-3 bg-white/10 px-6 py-3 rounded-full text-white">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>جاري التحقق...</span>
                    </div>
                )}

                {error && (
                    <div className="mt-8 bg-red-500/10 border border-red-500/50 text-red-500 px-6 py-4 rounded-xl text-center w-full max-w-sm">
                        <p className="font-bold mb-2">{error}</p>
                        <button onClick={handleRetry} className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm">
                            محاولة أخرى
                        </button>
                    </div>
                )}
            </div>

            {/* Add Modal */}
            <AddScannedProductModal
                isOpen={showAddModal}
                onClose={() => {
                    setShowAddModal(false);
                    handleRetry();
                }}
                product={scannedProduct}
                onSuccess={() => {
                    setShowAddModal(false);
                    // Navigate or Toast? Maybe just stay to scan more?
                    // User probably wants to scan next item.
                    handleRetry();
                }}
            />
        </div>
    );
}

function AddScannedProductModal({ isOpen, onClose, product, onSuccess }) {
    const [formData, setFormData] = useState({ quantity: '', price: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async () => {
        if (!formData.quantity || !formData.price) return;
        setLoading(true);
        setError(null);
        try {
            await addOwnerProduct({
                product_id: product.id,
                quantity: parseInt(formData.quantity),
                price: parseFloat(formData.price),
                // expiry_date is fetched from system as per user request, so we don't send it or rely on existing?
                // Actually addOwnerProduct logic I updated checks for existing. 
                // If I want to update existing, I should use update?
                // But this is "Add". The backend handles checking if exists. 
                // If exists, backend returns error "Already added". 
                // I should handle that.
            });
            alert('تمت الإضافة بنجاح');
            setFormData({ quantity: '', price: '' });
            onSuccess();
        } catch (err) {
            // Check if it's "Already exists" error, maybe ask to update?
            // For now just show error.
            setError(err.message || 'فشل في الإضافة');
        } finally {
            setLoading(false);
        }
    };

    // Auto-focus logic or simple form
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="إضافة للمخزون"
            ownerMode
            size="md"
        >
            <div className="space-y-4">
                <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                    {product?.image_url && (
                        <img src={product.image_url} className="w-16 h-16 rounded-lg object-cover" />
                    )}
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white">{product?.name}</h3>
                        {product?.expiry_date && (
                            <p className="text-xs text-slate-500">ينتهي في: {product.expiry_date}</p>
                        )}
                    </div>
                </div>

                {error && <Alert variant="danger">{error}</Alert>}

                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">الكمية</label>
                        <input
                            type="number"
                            value={formData.quantity}
                            onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                            className="w-full h-12 rounded-xl border px-3 text-lg font-bold"
                            placeholder="0"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">السعر (ر.ي)</label>
                        <input
                            type="number"
                            value={formData.price}
                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                            className="w-full h-12 rounded-xl border px-3 text-lg font-bold"
                            placeholder="0"
                        />
                    </div>
                </div>

                <Button
                    fullWidth
                    ownerMode
                    onClick={handleSubmit}
                    isLoading={loading}
                    disabled={!formData.quantity || !formData.price}
                >
                    تأكيد الإضافة
                </Button>
            </div>
        </Modal>
    );
}
