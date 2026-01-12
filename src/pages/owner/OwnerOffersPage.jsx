import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, Badge, Button, Modal, Alert, Skeleton, EmptyState, Input } from '../../components/ui';
import { getOwnerOffers, createOwnerOffer, updateOwnerOffer, deleteOwnerOffer, getOwnerProducts, searchCentralProducts } from '../../utils/api/owner';

/**
 * Owner Offers Page - مع دعم عروض المجموعات (Bundle)
 * صفحة إدارة العروض لصاحب السوبر ماركت
 */

export default function OwnerOffersPage() {
    const { user } = useAuth();

    const [offers, setOffers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedOffer, setSelectedOffer] = useState(null);
    const [activeTab, setActiveTab] = useState('active');

    // Load offers from backend
    const loadOffers = async () => {
        try {
            setIsLoading(true);
            setError('');
            const data = await getOwnerOffers(activeTab);
            setOffers(data.offers || []);
        } catch (err) {
            console.error('Error loading offers:', err);
            setError(err.message || 'فشل في تحميل العروض');
            setOffers([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadOffers();
    }, [activeTab]);

    const handleDeleteOffer = async (offerId) => {
        if (!confirm('هل أنت متأكد من حذف هذا العرض؟')) return;
        try {
            await deleteOwnerOffer(offerId);
            loadOffers();
        } catch (err) {
            setError(err.message || 'فشل في حذف العرض');
        }
    };

    const tabs = [
        { id: 'active', label: 'نشطة' },
        { id: 'expired', label: 'منتهية' },
        { id: 'all', label: 'الكل' },
    ];

    return (
        <div className="min-h-dvh bg-gradient-to-br from-[#429EBD]/5 to-[#67E8F9]/5 dark:from-slate-950 dark:to-slate-900 pb-24">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-6">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-xl font-black flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        العروض والتخفيضات
                    </h1>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowCreateModal(true)}
                    >
                        + عرض جديد
                    </Button>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 bg-white/10 rounded-xl p-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-bold transition-all ${activeTab === tab.id
                                ? 'bg-white text-[#429EBD]'
                                : 'text-white/80 hover:text-white'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="px-5 pt-4">
                    <Alert variant="danger" dismissible onDismiss={() => setError('')}>
                        {error}
                    </Alert>
                </div>
            )}

            {/* Content */}
            <div className="px-5 py-5 space-y-4">
                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2].map(i => (
                            <Card key={i} ownerMode>
                                <div className="space-y-3">
                                    <Skeleton variant="title" />
                                    <div className="flex gap-4">
                                        <Skeleton variant="text" width="30%" />
                                        <Skeleton variant="text" width="30%" />
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : offers.length === 0 ? (
                    <EmptyState
                        title="لا توجد عروض"
                        description="أنشئ عرضاً جديداً لجذب المزيد من العملاء"
                        actionLabel="+ إنشاء عرض"
                        onAction={() => setShowCreateModal(true)}
                        ownerMode
                    />
                ) : (
                    <div className="space-y-4">
                        {offers.map((offer) => (
                            <OfferCard
                                key={offer.id}
                                offer={offer}
                                onEdit={() => {
                                    setSelectedOffer(offer);
                                    setShowCreateModal(true);
                                }}
                                onDelete={() => handleDeleteOffer(offer.id)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            <CreateOfferModal
                isOpen={showCreateModal}
                onClose={() => {
                    setShowCreateModal(false);
                    setSelectedOffer(null);
                }}
                offer={selectedOffer}
                onSave={() => {
                    setShowCreateModal(false);
                    setSelectedOffer(null);
                    loadOffers();
                }}
            />
        </div>
    );
}

/**
 * Offer Card - يدعم عروض المنتج الواحد وعروض المجموعات
 */
function OfferCard({ offer, onEdit, onDelete }) {
    const daysLeft = offer.valid_to ? Math.ceil((new Date(offer.valid_to) - new Date()) / (1000 * 60 * 60 * 24)) : 0;
    const isExpired = daysLeft <= 0 || !offer.is_available;
    const isBundle = offer.offer_type === 'bundle' && offer.items?.length > 0;

    return (
        <Card ownerMode className="relative overflow-hidden">
            {/* Discount Badge */}
            <div className="absolute top-0 left-0 bg-[#429EBD] text-white px-3 py-1 text-sm font-black rounded-br-xl">
                {offer.discount_percent?.toFixed(0) || 0}% خصم
            </div>

            {/* Bundle Badge */}
            {isBundle && (
                <div className="absolute top-0 right-0 bg-green-500 text-white px-3 py-1 text-sm font-bold rounded-bl-xl flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    سلة
                </div>
            )}

            <div className="pt-8">
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white">{offer.title}</h3>
                        {offer.description && (
                            <p className="text-sm text-slate-500 mt-1">{offer.description}</p>
                        )}
                    </div>
                    <Badge variant={isExpired ? 'danger' : 'success'} size="sm">
                        {isExpired ? 'منتهي' : `${daysLeft} يوم`}
                    </Badge>
                </div>

                {/* Bundle Items */}
                {isBundle && (
                    <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 mb-3">
                        <p className="text-xs font-bold text-slate-500 mb-2">محتويات العرض:</p>
                        <div className="flex flex-wrap gap-2">
                            {offer.items.map((item, idx) => (
                                <span key={idx} className="px-2 py-1 bg-white dark:bg-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-white">
                                    {item.product_name} × {item.quantity}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Prices */}
                <div className="flex items-center gap-3 mb-3">
                    <span className="text-slate-400 line-through text-sm">{offer.original_price} ر.ي</span>
                    <span className="text-[#429EBD] font-bold text-lg">{offer.discounted_price} ر.ي</span>
                    <span className="text-xs text-slate-500">({offer.quantity_available} متاح)</span>
                </div>

                {/* Progress bar for time */}
                <div className="mb-4">
                    <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full ${isExpired ? 'bg-red-500' : 'bg-[#429EBD]'}`}
                            style={{
                                width: `${Math.max(0, Math.min(100, (daysLeft / 7) * 100))}%`
                            }}
                        />
                    </div>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" size="sm" ownerMode onClick={onEdit} className="flex-1">
                        <svg className="w-4 h-4 inline ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        تعديل
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-500" onClick={onDelete}>
                        <svg className="w-4 h-4 inline ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        حذف
                    </Button>
                </div>
            </div>
        </Card>
    );
}

/**
 * Create/Edit Offer Modal - مع دعم عروض المجموعات (Bundle)
 */
function CreateOfferModal({ isOpen, onClose, offer, onSave }) {
    const [offerType, setOfferType] = useState('bundle'); // bundle or discount
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        original_price: '',
        discounted_price: '',
        quantity_available: 100,
        valid_days: 7,
    });
    const [bundleItems, setBundleItems] = useState([]);
    const [showProductSearch, setShowProductSearch] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            if (offer) {
                setOfferType(offer.offer_type || 'bundle');
                setFormData({
                    title: offer.title || '',
                    description: offer.description || '',
                    original_price: offer.original_price || '',
                    discounted_price: offer.discounted_price || '',
                    quantity_available: offer.quantity_available || 100,
                    valid_days: 7,
                });
                setBundleItems(offer.items || []);
            } else {
                setOfferType('bundle');
                setFormData({
                    title: '',
                    description: '',
                    original_price: '',
                    discounted_price: '',
                    quantity_available: 100,
                    valid_days: 7,
                });
                setBundleItems([]);
            }
            setError('');
        }
    }, [isOpen, offer]);

    // Calculate total original price from bundle items
    const calculateOriginalPrice = () => {
        return bundleItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
    };

    // Add product to bundle
    const handleAddProduct = (product) => {
        const exists = bundleItems.find(item => item.product_id === product.id);
        if (exists) {
            setBundleItems(bundleItems.map(item =>
                item.product_id === product.id
                    ? { ...item, quantity: (item.quantity || 1) + 1 }
                    : item
            ));
        } else {
            setBundleItems([...bundleItems, {
                product_id: product.id,
                product_name: product.name,
                quantity: 1,
                price: product.price || 0
            }]);
        }
        setShowProductSearch(false);

        // Auto-update original price
        const newTotal = calculateOriginalPrice() + (product.price || 0);
        setFormData(prev => ({ ...prev, original_price: newTotal }));
    };

    // Remove product from bundle
    const handleRemoveProduct = (productId) => {
        const item = bundleItems.find(i => i.product_id === productId);
        const newItems = bundleItems.filter(i => i.product_id !== productId);
        setBundleItems(newItems);

        // Auto-update original price
        const removedValue = (item?.price || 0) * (item?.quantity || 1);
        setFormData(prev => ({
            ...prev,
            original_price: Math.max(0, (parseFloat(prev.original_price) || 0) - removedValue)
        }));
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.original_price || !formData.discounted_price) {
            setError('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        if (offerType === 'bundle' && bundleItems.length === 0) {
            setError('يرجى إضافة منتج واحد على الأقل للعرض');
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            if (offer?.id) {
                await updateOwnerOffer(offer.id, {
                    title: formData.title,
                    description: formData.description,
                    discounted_price: parseFloat(formData.discounted_price),
                    quantity_available: parseInt(formData.quantity_available),
                });
            } else {
                await createOwnerOffer({
                    title: formData.title,
                    description: formData.description,
                    offer_type: offerType,
                    original_price: parseFloat(formData.original_price),
                    discounted_price: parseFloat(formData.discounted_price),
                    quantity_available: parseInt(formData.quantity_available),
                    valid_days: parseInt(formData.valid_days),
                    items: bundleItems.map(item => ({
                        product_id: item.product_id,
                        quantity: item.quantity || 1
                    }))
                });
            }
            onSave();
        } catch (err) {
            console.error('Error saving offer:', err);
            setError(err.message || 'فشل في حفظ العرض');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={offer ? 'تعديل العرض' : 'إنشاء عرض جديد'}
            size="lg"
            ownerMode
        >
            <div className="space-y-5 max-h-[70vh] overflow-y-auto">
                {error && (
                    <Alert variant="danger" dismissible onDismiss={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {/* Offer Type Selection */}
                {!offer && (
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                            نوع العرض
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setOfferType('bundle')}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${offerType === 'bundle'
                                    ? 'border-[#429EBD] bg-[#429EBD]/10'
                                    : 'border-slate-200 dark:border-slate-700'
                                    }`}
                            >
                                <div className="w-12 h-12 mx-auto mb-2 bg-[#429EBD]/20 rounded-xl flex items-center justify-center">
                                    <svg className="w-6 h-6 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                </div>
                                <span className="font-bold text-sm text-slate-700 dark:text-white">سلة/مجموعة</span>
                                <p className="text-xs text-slate-500 mt-1">عدة منتجات بسعر واحد</p>
                            </button>
                            <button
                                onClick={() => setOfferType('discount')}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${offerType === 'discount'
                                    ? 'border-[#429EBD] bg-[#429EBD]/10'
                                    : 'border-slate-200 dark:border-slate-700'
                                    }`}
                            >
                                <div className="w-12 h-12 mx-auto mb-2 bg-[#429EBD]/20 rounded-xl flex items-center justify-center">
                                    <svg className="w-6 h-6 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                                    </svg>
                                </div>
                                <span className="font-bold text-sm text-slate-700 dark:text-white">خصم عام</span>
                                <p className="text-xs text-slate-500 mt-1">خصم على فئة معينة</p>
                            </button>
                        </div>
                    </div>
                )}

                {/* Title */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                        عنوان العرض *
                    </label>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] outline-none px-4 text-right font-medium dark:text-white"
                        placeholder="مثال: سلة رمضان العائلية"
                    />
                </div>

                {/* Description */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                        وصف العرض
                    </label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full h-20 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] outline-none p-4 text-right font-medium dark:text-white resize-none"
                        placeholder="وصف مختصر للعرض..."
                    />
                </div>

                {/* Bundle Items */}
                {offerType === 'bundle' && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9]">
                                منتجات العرض *
                            </label>
                            <Button
                                variant="outline"
                                size="sm"
                                ownerMode
                                onClick={() => setShowProductSearch(true)}
                            >
                                + إضافة منتج
                            </Button>
                        </div>

                        {bundleItems.length === 0 ? (
                            <div className="text-center py-6 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                <div className="w-16 h-16 mx-auto bg-[#429EBD]/10 rounded-2xl flex items-center justify-center mb-2">
                                    <svg className="w-8 h-8 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                </div>
                                <p className="text-slate-500 mt-2 text-sm">أضف منتجات للسلة</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {bundleItems.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                        <div className="flex-1">
                                            <span className="font-bold text-slate-700 dark:text-white">{item.product_name}</span>
                                            <div className="flex items-center gap-2 mt-1">
                                                <button
                                                    onClick={() => {
                                                        if (item.quantity > 1) {
                                                            setBundleItems(bundleItems.map((i, index) =>
                                                                index === idx ? { ...i, quantity: i.quantity - 1 } : i
                                                            ));
                                                        }
                                                    }}
                                                    className="w-6 h-6 bg-slate-200 dark:bg-slate-700 rounded-full text-xs font-bold"
                                                >-</button>
                                                <span className="text-sm font-bold">{item.quantity}</span>
                                                <button
                                                    onClick={() => {
                                                        setBundleItems(bundleItems.map((i, index) =>
                                                            index === idx ? { ...i, quantity: i.quantity + 1 } : i
                                                        ));
                                                    }}
                                                    className="w-6 h-6 bg-slate-200 dark:bg-slate-700 rounded-full text-xs font-bold"
                                                >+</button>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveProduct(item.product_id)}
                                            className="text-red-500 text-sm"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Prices */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                            السعر الأصلي (ر.ي) *
                        </label>
                        <input
                            type="number"
                            value={formData.original_price}
                            onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                            className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] outline-none px-4 text-right font-medium dark:text-white"
                            placeholder="0"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                            سعر العرض (ر.ي) *
                        </label>
                        <input
                            type="number"
                            value={formData.discounted_price}
                            onChange={(e) => setFormData({ ...formData, discounted_price: e.target.value })}
                            className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] outline-none px-4 text-right font-medium dark:text-white"
                            placeholder="0"
                        />
                    </div>
                </div>

                {/* Show discount percentage */}
                {formData.original_price && formData.discounted_price && (
                    <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                        <span className="text-green-600 font-bold text-lg">
                            توفير {(((parseFloat(formData.original_price) - parseFloat(formData.discounted_price)) / parseFloat(formData.original_price)) * 100).toFixed(0)}%
                        </span>
                    </div>
                )}

                {/* Quantity & Duration */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                            الكمية المتاحة
                        </label>
                        <input
                            type="number"
                            value={formData.quantity_available}
                            onChange={(e) => setFormData({ ...formData, quantity_available: e.target.value })}
                            className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] outline-none px-4 text-right font-medium dark:text-white"
                            placeholder="100"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                            مدة العرض (أيام)
                        </label>
                        <input
                            type="number"
                            value={formData.valid_days}
                            onChange={(e) => setFormData({ ...formData, valid_days: e.target.value })}
                            className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] outline-none px-4 text-right font-medium dark:text-white"
                            placeholder="7"
                        />
                    </div>
                </div>

                {/* Info */}
                <Alert variant="info">
                    سيتم إظهار العرض للمستهلكين القريبين في نفس المحافظة
                </Alert>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                    <Button variant="ghost" onClick={onClose} fullWidth>
                        إلغاء
                    </Button>
                    <Button
                        variant="primary"
                        ownerMode
                        fullWidth
                        isLoading={isLoading}
                        onClick={handleSubmit}
                    >
                        {offer ? 'حفظ التعديلات' : 'نشر العرض'}
                    </Button>
                </div>
            </div>

            {/* Product Search Sub-Modal */}
            <ProductSearchModal
                isOpen={showProductSearch}
                onClose={() => setShowProductSearch(false)}
                onSelect={handleAddProduct}
            />
        </Modal>
    );
}

/**
 * Product Search Modal for Bundle
 */
function ProductSearchModal({ isOpen, onClose, onSelect }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = async () => {
        if (!query.trim() || query.length < 2) return;
        setIsSearching(true);
        try {
            const data = await searchCentralProducts(query);
            setResults(data.products || []);
        } catch (err) {
            console.error('Search error:', err);
        } finally {
            setIsSearching(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setResults([]);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-5 max-h-[80vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white">إضافة منتج</h3>
                    <button onClick={onClose} className="text-slate-400">✕</button>
                </div>

                <div className="flex gap-2 mb-4">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder="ابحث عن منتج..."
                        className="flex-1 h-11 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 outline-none px-4 text-right font-medium dark:text-white"
                    />
                    <Button variant="primary" ownerMode onClick={handleSearch} isLoading={isSearching}>
                        بحث
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2">
                    {results.map((product) => (
                        <button
                            key={product.id}
                            onClick={() => onSelect(product)}
                            className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-right hover:bg-[#429EBD]/10 transition-colors flex items-center gap-3"
                        >
                            <div className="flex-1">
                                <span className="font-bold text-slate-700 dark:text-white">{product.name}</span>
                                {product.category && <span className="text-xs text-slate-500 block">{product.category}</span>}
                            </div>
                            <span className="text-[#429EBD] font-bold">+</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
