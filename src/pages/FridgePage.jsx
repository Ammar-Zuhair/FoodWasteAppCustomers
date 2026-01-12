import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowRightIcon } from '../components/icons/Icons';
import { getFridgeItems, deleteFridgeItem, markAsConsumed, getFridgeStats, searchProducts, addFridgeItemManual } from '../utils/api/consumer';

export default function FridgePage() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [items, setItems] = useState([]);
    const [stats, setStats] = useState({ total_items: 0, safe: 0, expiring_soon: 0, expired: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');

    // Manual Add State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [addForm, setAddForm] = useState({ expiry_date: '', quantity: 1 });

    // Confirmation Modal State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        type: null, // 'delete' or 'consume'
        itemId: null,
        productName: ''
    });

    const handleSearch = async (query) => {
        if (!query.trim()) {
            setSearchResults([]);
            return;
        }
        setSearching(true);
        try {
            const results = await searchProducts(query);
            setSearchResults(results);
        } catch (err) {
            console.error(err);
        } finally {
            setSearching(false);
        }
    };

    // Debounce Search Effect
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery) {
                handleSearch(searchQuery);
            } else {
                setSearchResults([]);
            }
        }, 500); // 500ms debounce delay

        return () => clearTimeout(timeoutId);
    }, [searchQuery]);

    const handleManualAdd = async () => {
        if (!selectedProduct || !addForm.expiry_date) return;
        try {
            await addFridgeItemManual(selectedProduct.id, selectedProduct.name, addForm.expiry_date, addForm.quantity);
            setIsAddModalOpen(false);
            setSelectedProduct(null);
            setAddForm({ expiry_date: '', quantity: 1 });
            setSearchQuery('');
            setSearchResults([]);
            fetchData(); // Refresh list
        } catch (err) {
            console.error(err);
            alert('فشل إضافة المنتج');
        }
    };

    const filters = [
        { id: 'all', label: 'الكل' },
        { id: 'expiring', label: 'قريب الانتهاء' },
        { id: 'expired', label: 'منتهي' },
    ];

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [itemsData, statsData] = await Promise.all([
                getFridgeItems(false, 'expiry'),
                getFridgeStats()
            ]);
            setItems(itemsData?.items || []);
            setStats(statsData || { total_items: 0, safe: 0, expiring_soon: 0, expired: 0 });
        } catch (err) {
            console.error('Error fetching fridge data:', err);
            setError('فشل في تحميل بيانات الثلاجة');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);


    const handleDelete = (itemId, productName) => {
        setConfirmModal({
            isOpen: true,
            type: 'delete',
            itemId,
            productName
        });
    };

    const handleConsume = (itemId, productName) => {
        setConfirmModal({
            isOpen: true,
            type: 'consume',
            itemId,
            productName
        });
    };

    const executeConfirmation = async () => {
        const { type, itemId } = confirmModal;
        if (!type || !itemId) return;

        try {
            if (type === 'delete') {
                await deleteFridgeItem(itemId);
                setItems(prev => prev.filter(item => item.id !== itemId));
                setStats(prev => ({ ...prev, total_items: prev.total_items - 1 }));
            } else if (type === 'consume') {
                await markAsConsumed(itemId);
                setItems(prev => prev.filter(item => item.id !== itemId));
                setStats(prev => ({ ...prev, total_items: prev.total_items - 1 }));
            }
        } catch (err) {
            console.error(`Error executing ${type}:`, err);
            alert('حدث خطأ أثناء تنفيذ العملية');
        } finally {
            setConfirmModal({ isOpen: false, type: null, itemId: null, productName: '' });
        }
    };

    const getFilteredItems = () => {
        if (activeFilter === 'all') return items;
        if (activeFilter === 'expiring') return items.filter(i => i.status === 'expiring_soon');
        if (activeFilter === 'expired') return items.filter(i => i.status === 'expired');
        return items;
    };

    const filteredItems = getFilteredItems();

    const getStatusColor = (status) => {
        switch (status) {
            case 'safe': return 'bg-green-500';
            case 'expiring_soon': return 'bg-orange-500';
            case 'expired': return 'bg-red-500';
            default: return 'bg-slate-400';
        }
    };

    const getStatusBg = (status) => {
        switch (status) {
            case 'safe': return 'bg-green-50 border-green-100 dark:bg-green-900/10 dark:border-green-900/20';
            case 'expiring_soon': return 'bg-orange-50 border-orange-100 dark:bg-orange-900/10 dark:border-orange-900/20';
            case 'expired': return 'bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/20';
            default: return 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-700';
        }
    };

    const getStatusText = (status, days) => {
        if (status === 'expired') return `منتهي منذ ${Math.abs(days)} يوم`;
        if (status === 'expiring_soon') return `متبقي ${days} يوم`;
        return `متبقي ${days} يوم`;
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA]">
            <div className="sticky top-0 z-50 bg-[#F8F9FA]">
                <header
                    className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] px-6 pb-12 rounded-b-[3.5rem] relative z-0 shadow-2xl shadow-[#429EBD]/20"
                    style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
                >
                    <button
                        onClick={() => navigate(-1)}
                        className="absolute right-6 w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-all z-20 border border-white/20"
                        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
                    >
                        <ArrowRightIcon className="w-5 h-5 text-white" />
                    </button>

                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="absolute left-6 w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-all z-20 border border-white/20"
                        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
                    >
                        <span className="text-white text-2xl font-black mb-1">+</span>
                    </button>

                    <div className="text-center text-white pt-2">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg border border-white/30">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-black mb-1">ثلاجتي</h1>
                        <p className="text-white/70 text-sm font-bold">تتبع منتجاتك وتواريخ انتهائها</p>
                    </div>
                </header>

                <div className="px-5 -mt-6 relative z-10">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-green-500/10 text-center">
                            <div className="text-2xl font-black text-green-500">{stats.safe}</div>
                            <div className="text-xs font-black text-slate-400">آمن</div>
                        </div>
                        <div className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-orange-500/10 text-center">
                            <div className="text-2xl font-black text-orange-500">{stats.expiring_soon}</div>
                            <div className="text-xs font-black text-slate-400">قريب الانتهاء</div>
                        </div>
                        <div className="bg-white rounded-2xl p-4 shadow-xl shadow-slate-200/50 border border-red-500/10 text-center">
                            <div className="text-2xl font-black text-red-500">{stats.expired}</div>
                            <div className="text-xs font-black text-slate-400">منتهي</div>
                        </div>
                    </div>
                </div>

                <div className="px-5 pt-6 pb-4">
                    <div className="w-full overflow-x-auto no-scrollbar flex gap-3">
                        {filters.map((filter) => (
                            <button
                                key={filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                                className={`px-6 py-3 rounded-full text-sm font-black whitespace-nowrap transition-all border ${activeFilter === filter.id
                                    ? 'bg-[#429EBD] border-[#429EBD] text-white shadow-lg shadow-[#429EBD]/20'
                                    : 'bg-white border-slate-100 text-slate-400 active:scale-95'
                                    }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="px-5 pb-32 pt-2">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-12 h-12 border-4 border-[#429EBD]/20 border-t-[#429EBD] rounded-full animate-spin mb-4"></div>
                        <p className="text-slate-400 font-bold">جاري التحميل...</p>
                    </div>
                ) : error ? (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <p className="text-red-500 font-bold mb-4">{error}</p>
                        <button onClick={fetchData} className="px-6 py-3 bg-[#429EBD] text-white font-bold rounded-xl">
                            إعادة المحاولة
                        </button>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">🧊</div>
                        <h2 className="text-xl font-black text-slate-800 mb-2">ثلاجتك فارغة!</h2>
                        <p className="text-slate-400 font-bold mb-6">امسح الباركود لإضافة منتجات لثلاجتك</p>
                        <button
                            onClick={() => navigate('/scanner')}
                            className="w-full py-4 bg-[#429EBD] text-white font-black rounded-2xl shadow-lg active:scale-95 transition-transform mb-3 shadow-[#429EBD]/20"
                        >
                            مسح منتج جديد
                        </button>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="w-full py-4 bg-white text-slate-600 font-black rounded-2xl active:scale-95 transition-transform border border-slate-100 shadow-sm"
                        >
                            إضافة يدوية
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {filteredItems.map((item) => (
                            <div
                                key={item.id}
                                className={`rounded-2xl border p-4 ${getStatusBg(item.status)} transition-all`}
                            >
                                <div className="flex items-start gap-4">
                                    {/* Status Indicator */}
                                    <div className={`w-3 h-3 rounded-full ${getStatusColor(item.status)} mt-1.5 flex-shrink-0`}></div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-black text-slate-800 text-base mb-1 truncate">
                                            {item.product_name}
                                        </h3>
                                        <div className="flex flex-wrap gap-2 text-xs">
                                            <span className={`font-bold ${item.status === 'expired' ? 'text-red-600' : item.status === 'expiring_soon' ? 'text-orange-600' : 'text-green-600'}`}>
                                                {getStatusText(item.status, item.days_until_expiry)}
                                            </span>
                                            <span className="text-slate-400">•</span>
                                            <span className="text-slate-400 font-bold">
                                                {item.quantity} {item.unit === 'piece' ? 'قطعة' : item.unit}
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-400 mt-1">
                                            ينتهي: {item.expiry_date}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2 flex-shrink-0">
                                        <button
                                            onClick={() => handleConsume(item.id, item.product_name)}
                                            className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center active:scale-90 transition-transform border border-green-500/20"
                                            title="تم استهلاكه"
                                        >
                                            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id, item.product_name)}
                                            className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center active:scale-90 transition-transform border border-red-500/20"
                                            title="حذف"
                                        >
                                            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Manual Add Modal */}
            {
                isAddModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
                        <div className="bg-white w-full max-w-md rounded-[2.5rem] p-6 shadow-2xl relative border border-slate-100">
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                className="absolute top-6 left-6 p-2 bg-slate-50 rounded-full active:scale-90 transition-transform"
                            >
                                <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            <h2 className="text-xl font-black text-center mb-8 text-slate-800">إضافة منتج يدوياً</h2>

                            {!selectedProduct ? (
                                <>
                                    <div className="mb-6">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="ابحث عن اسم المنتج..."
                                                className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl h-14 px-6 text-right outline-none focus:ring-2 ring-[#429EBD] text-slate-800 font-bold placeholder:text-slate-400 transition-all font-black text-lg"
                                                dir="rtl"
                                            />
                                        </div>
                                    </div>

                                    <div className="max-h-[350px] overflow-y-auto space-y-3 no-scrollbar">
                                        {searchResults.map(p => (
                                            <button
                                                key={p.id}
                                                onClick={() => setSelectedProduct(p)}
                                                className="w-full flex items-center gap-4 p-4 bg-slate-50 rounded-2xl hover:bg-[#429EBD]/5 border border-transparent hover:border-[#429EBD]/30 transition-all active:scale-[0.98]"
                                            >
                                                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl shadow-sm border border-slate-100">
                                                    {p.image_url ? <img src={p.image_url} className="w-full h-full object-cover rounded-xl" /> : '📦'}
                                                </div>
                                                <div className="text-right flex-1">
                                                    <div className="font-black text-slate-800 leading-tight">{p.name}</div>
                                                    <div className="text-xs text-slate-400 font-bold">{p.category_name}</div>
                                                </div>
                                            </button>
                                        ))}
                                        {searchResults.length === 0 && searchQuery && !searching && (
                                            <p className="text-center text-slate-400 text-sm py-4">لا توجد نتائج</p>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4 p-4 bg-[#429EBD]/5 rounded-[2rem] border border-[#429EBD]/20">
                                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-[#429EBD]/10 overflow-hidden">
                                            {selectedProduct.image_url ? <img src={selectedProduct.image_url} className="w-full h-full object-cover" /> : '📦'}
                                        </div>
                                        <div className="text-right flex-1">
                                            <div className="font-black text-[#429EBD] text-lg leading-tight">{selectedProduct.name}</div>
                                            <div className="text-xs text-[#429EBD]/70 font-bold">{selectedProduct.category_name}</div>
                                        </div>
                                        <button onClick={() => setSelectedProduct(null)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-black text-slate-400 mb-2 mr-2 uppercase tracking-wider">تاريخ الانتهاء</label>
                                        <input
                                            type="date"
                                            value={addForm.expiry_date}
                                            onChange={(e) => setAddForm({ ...addForm, expiry_date: e.target.value })}
                                            className="w-full h-14 px-6 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 ring-[#429EBD] text-right font-black text-lg text-slate-800"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-black text-slate-400 mb-2 mr-2 uppercase tracking-wider">الكمية</label>
                                        <div className="flex items-center gap-6 justify-center bg-slate-50 border border-slate-100 rounded-2xl p-2 h-16">
                                            <button onClick={() => setAddForm(f => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))} className="w-10 h-10 bg-white border border-slate-100 rounded-xl shadow-sm flex items-center justify-center text-2xl font-black text-slate-600 active:scale-90 transition-transform">-</button>
                                            <span className="font-black text-2xl w-10 text-center text-slate-800">{addForm.quantity}</span>
                                            <button onClick={() => setAddForm(f => ({ ...f, quantity: f.quantity + 1 }))} className="w-10 h-10 bg-white border border-slate-100 rounded-xl shadow-sm flex items-center justify-center text-2xl font-black text-[#429EBD] active:scale-90 transition-transform">+</button>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleManualAdd}
                                        disabled={!addForm.expiry_date}
                                        className="w-full py-5 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white font-black text-lg rounded-2xl active:scale-95 transition-all disabled:opacity-50 shadow-xl shadow-[#429EBD]/30 mt-4"
                                    >
                                        إضافة للثلاجة
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )
            }

            {/* Confirmation Modal */}
            {confirmModal.isOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-6 shadow-2xl relative border border-slate-100">
                        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 ${confirmModal.type === 'consume' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                            {confirmModal.type === 'consume' ? (
                                <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                <svg className="w-10 h-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            )}
                        </div>

                        <h3 className="text-center text-2xl font-black text-slate-800 mb-2">
                            {confirmModal.type === 'consume' ? 'تأكيد الاستهلاك' : 'تأكيد الحذف'}
                        </h3>

                        <p className="text-center text-slate-400 mb-8 font-bold leading-relaxed px-4">
                            {confirmModal.type === 'consume'
                                ? `هل أنت متأكد من استهلاك "${confirmModal.productName}"؟`
                                : `هل أنت متأكد من حذف "${confirmModal.productName}" من الثلاجة؟`
                            }
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={executeConfirmation}
                                className={`flex-1 py-4 text-white font-black rounded-2xl active:scale-95 transition-transform shadow-lg ${confirmModal.type === 'consume' ? 'bg-green-500 shadow-green-500/20' : 'bg-red-500 shadow-red-500/20'}`}
                            >
                                نعم، {confirmModal.type === 'consume' ? 'تم' : 'احذف'}
                            </button>
                            <button
                                onClick={() => setConfirmModal({ isOpen: false, type: null, itemId: null, productName: '' })}
                                className="flex-1 py-4 bg-slate-50 text-slate-500 font-black rounded-2xl active:scale-95 transition-transform border border-slate-100"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div >
    );
}
