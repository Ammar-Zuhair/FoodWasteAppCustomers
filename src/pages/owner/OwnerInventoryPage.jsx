import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, Badge, Button, Alert, Skeleton, EmptyState, Modal } from '../../components/ui';
import { getOwnerInventory } from '../../utils/api/owner';

/**
 * Owner Inventory Page
 * صفحة إدارة المخزون لصاحب السوبر ماركت
 */

export default function OwnerInventoryPage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [activeFilter, setActiveFilter] = useState('all');
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [showReorderModal, setShowReorderModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const filters = [
        { id: 'all', label: 'الكل', iconType: 'box' },
        { id: 'low-stock', label: 'منخفض الكمية', iconType: 'chart-down', color: 'text-red-600' },
    ];

    // دالة لإرجاع أيقونة الفلتر
    const getFilterIcon = (iconType) => {
        switch (iconType) {
            case 'box':
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                );
            case 'chart-down':
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                    </svg>
                );
            default:
                return null;
        }
    };

    // Load inventory from backend
    const loadInventory = async () => {
        try {
            setIsLoading(true);
            setError('');
            const data = await getOwnerInventory(activeFilter);
            setProducts(data.items || []);
        } catch (err) {
            console.error('Error loading inventory:', err);
            setError(err.message || 'فشل في تحميل المخزون');
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadInventory();
    }, [activeFilter]);

    const stats = {
        total: products.length,
        lowStock: products.filter(p => p.status === 'low-stock').length,
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'low-stock':
                return <Badge variant="danger" dot>منخفض</Badge>;
            default:
                return <Badge variant="success">جيد</Badge>;
        }
    };

    const handleReorder = (product) => {
        setSelectedProduct(product);
        setShowReorderModal(true);
    };

    const handleCreateOffer = (product) => {
        navigate('/owner/offers');
    };

    // Sales representative contact info (mock data - would come from backend)
    const salesRep = {
        name: 'أحمد المندوب',
        phone: '+967777123456',
        whatsapp: '+967777123456'
    };

    return (
        <div className="min-h-dvh bg-gradient-to-br from-[#429EBD]/5 to-[#67E8F9]/5 dark:from-slate-950 dark:to-slate-900 pb-24">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-6 pb-10">
                <h1 className="text-xl font-black mb-4 flex items-center gap-2">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    إدارة المخزون
                </h1>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/20 backdrop-blur rounded-xl p-3 text-center">
                        <div className="text-2xl font-black">{stats.total}</div>
                        <div className="text-xs text-white/80">إجمالي المنتجات</div>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-xl p-3 text-center">
                        <div className="text-2xl font-black text-red-300">{stats.lowStock}</div>
                        <div className="text-xs text-white/80">منخفض الكمية</div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="px-5 -mt-4 pb-8 space-y-4">
                {/* Filters */}
                <Card ownerMode padding="sm">
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {filters.map((filter) => (
                            <button
                                key={filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${activeFilter === filter.id
                                    ? 'bg-[#429EBD] text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                                    }`}
                            >
                                <span className="inline-flex">{getFilterIcon(filter.iconType)}</span> {filter.label}
                            </button>
                        ))}
                        {/* Demand Forecast Button */}
                        <button
                            onClick={() => navigate('/owner/predictions')}
                            className="px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 flex items-center gap-1"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            توقع الطلب
                        </button>
                    </div>
                </Card>

                {/* Error */}
                {error && (
                    <Alert variant="danger" dismissible onDismiss={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {/* Alerts */}
                {stats.lowStock > 0 && (
                    <Alert variant="danger">
                        <b>{stats.lowStock} منتجات</b> أقل من الحد الأدنى للمخزون - يجب إعادة الطلب
                    </Alert>
                )}

                {/* Products List */}
                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <Card key={i} ownerMode>
                                <div className="flex gap-4">
                                    <Skeleton variant="rect" width={60} height={60} rounded="lg" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton variant="title" />
                                        <Skeleton variant="text" width="50%" />
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <EmptyState
                        title="لا توجد منتجات"
                        description={activeFilter === 'all' ? 'أضف منتجات لمتجرك أولاً' : 'لا توجد منتجات منخفضة الكمية'}
                        actionLabel="+ إضافة منتجات"
                        onAction={() => navigate('/owner/products')}
                        ownerMode
                    />
                ) : (
                    <div className="space-y-3">
                        {products.map((product) => {
                            const isLowStock = product.status === 'low-stock';

                            return (
                                <Card key={product.id} ownerMode>
                                    <div className="flex items-start gap-4">
                                        {/* Icon */}
                                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${isLowStock ? 'bg-red-100 dark:bg-red-900/30' : 'bg-green-100 dark:bg-green-900/30'
                                            }`}>
                                            {isLowStock ? (
                                                <svg className="w-7 h-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                                                </svg>
                                            ) : (
                                                <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <h3 className="font-bold text-slate-800 dark:text-white">{product.name}</h3>
                                                {getStatusBadge(product.status)}
                                            </div>

                                            <div className="space-y-1 text-sm">
                                                {/* Quantity */}
                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-500">الكمية:</span>
                                                    <span className={isLowStock ? 'font-bold text-red-600' : 'text-slate-700 dark:text-white'}>
                                                        {product.quantity}
                                                    </span>
                                                </div>

                                                {/* Price */}
                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-500">السعر:</span>
                                                    <span className="text-[#429EBD] font-bold">{product.price} ر.ي</span>
                                                </div>
                                            </div>

                                            {/* Progress Bar */}
                                            <div className="mt-3">
                                                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all ${product.quantity < 5 ? 'bg-red-500' :
                                                            product.quantity < 10 ? 'bg-amber-500' : 'bg-green-500'
                                                            }`}
                                                        style={{ width: `${Math.min(100, (product.quantity / 50) * 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    {isLowStock && (
                                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                                            <Button
                                                variant="primary"
                                                size="sm"
                                                ownerMode
                                                className="flex-1"
                                                onClick={() => handleReorder(product)}
                                            >
                                                <svg className="w-4 h-4 inline ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                                إعادة طلب
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                ownerMode
                                                className="flex-1"
                                                onClick={() => handleCreateOffer(product)}
                                            >
                                                <svg className="w-4 h-4 inline ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                                                </svg>
                                                إنشاء عرض
                                            </Button>
                                        </div>
                                    )}
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Reorder Modal - Contact Sales Rep */}
            <Modal
                isOpen={showReorderModal}
                onClose={() => setShowReorderModal(false)}
                title="إعادة طلب المنتج"
                size="sm"
                ownerMode
            >
                <div className="space-y-5">
                    {/* Product Info */}
                    <div className="p-4 bg-[#429EBD]/10 rounded-xl text-center">
                        <h3 className="font-bold text-[#2D8BA6] dark:text-[#67E8F9] text-lg">
                            {selectedProduct?.name}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">
                            الكمية الحالية: <b className="text-red-500">{selectedProduct?.quantity}</b>
                        </p>
                    </div>

                    {/* Sales Rep Info */}
                    <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-[#429EBD] rounded-full flex items-center justify-center mx-auto text-white">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <h4 className="font-bold text-slate-800 dark:text-white">{salesRep.name}</h4>
                        <p className="text-sm text-slate-500">مندوب المبيعات</p>
                    </div>

                    {/* Contact Options */}
                    <div className="grid grid-cols-2 gap-3">
                        <a
                            href={`tel:${salesRep.phone}`}
                            className="flex flex-col items-center gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl hover:bg-blue-100 transition-colors"
                        >
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                            </div>
                            <span className="font-bold text-blue-600">اتصال</span>
                        </a>
                        <a
                            href={`https://wa.me/${salesRep.whatsapp.replace('+', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl hover:bg-green-100 transition-colors"
                        >
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <span className="font-bold text-green-600">واتساب</span>
                        </a>
                    </div>

                    {/* Phone Number */}
                    <div className="text-center">
                        <p className="text-sm text-slate-500">رقم الهاتف:</p>
                        <p className="font-bold text-lg text-slate-800 dark:text-white direction-ltr">{salesRep.phone}</p>
                    </div>

                    <Button variant="ghost" fullWidth onClick={() => setShowReorderModal(false)}>
                        إغلاق
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
