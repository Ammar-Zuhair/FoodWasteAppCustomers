import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Card, Button, Badge, Modal, Input, Alert, Skeleton, EmptyState } from '../../components/ui';
import { getOwnerProducts, addOwnerProduct, updateOwnerProduct, searchCentralProducts } from '../../utils/api/owner';

/**
 * Owner Products Page
 * صفحة إدارة المنتجات لصاحب السوبر ماركت
 */

export default function OwnerProductsPage() {
    const { user } = useAuth();
    const { t } = useLanguage();

    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showCentralSearch, setShowCentralSearch] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Load products from backend
    const loadProducts = async () => {
        try {
            setIsLoading(true);
            setError('');
            const data = await getOwnerProducts({ search: searchQuery });
            setProducts(data.products || []);
        } catch (err) {
            console.error('Error loading products:', err);
            setError(err.message || 'فشل في تحميل المنتجات');
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    // Search with debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery !== undefined) {
                loadProducts();
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleProductSaved = () => {
        loadProducts();
        setShowAddModal(false);
        setSelectedProduct(null);
    };

    return (
        <div className="min-h-dvh bg-gradient-to-br from-[#429EBD]/5 to-[#67E8F9]/5 dark:from-slate-950 dark:to-slate-900 pb-24">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-6">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-xl font-black flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        إدارة المنتجات
                    </h1>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowCentralSearch(true)}
                    >
                        + إضافة منتج
                    </Button>
                </div>

                {/* Search */}
                <div className="relative">
                    <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="ابحث في منتجاتك..."
                        className="w-full h-11 bg-white/20 backdrop-blur rounded-xl border border-white/30 focus:bg-white/30 focus:border-white/50 outline-none px-4 pr-11 text-right font-medium text-white placeholder:text-white/60 transition-all"
                    />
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

            {/* Products List */}
            <div className="px-5 py-5 space-y-4">
                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <Card key={i} ownerMode>
                                <div className="flex gap-4">
                                    <Skeleton variant="thumbnail" width={80} height={80} />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton variant="title" />
                                        <Skeleton variant="text" width="60%" />
                                        <Skeleton variant="text" width="40%" />
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <EmptyState
                        title="لا توجد منتجات بعد"
                        description="ابحث وأضف منتجات من المنتجات المركزية لمتجرك"
                        actionLabel="+ إضافة منتج"
                        onAction={() => setShowCentralSearch(true)}
                        ownerMode
                    />
                ) : (
                    <div className="space-y-3">
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onEdit={() => {
                                    setSelectedProduct(product);
                                    setShowAddModal(true);
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Central Products Search Modal */}
            <CentralProductsSearchModal
                isOpen={showCentralSearch}
                onClose={() => setShowCentralSearch(false)}
                onSelectProduct={(product) => {
                    setSelectedProduct(product);
                    setShowCentralSearch(false);
                    setShowAddModal(true);
                }}
            />

            {/* Add/Edit Product Modal */}
            <AddProductModal
                isOpen={showAddModal}
                onClose={() => {
                    setShowAddModal(false);
                    setSelectedProduct(null);
                }}
                product={selectedProduct}
                onSave={handleProductSaved}
            />
        </div>
    );
}

/**
 * Product Card Component
 */
function ProductCard({ product, onEdit }) {
    return (
        <Card ownerMode className="flex gap-4">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden flex-shrink-0">
                {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </div>
                )}
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-800 dark:text-white truncate">{product.name}</h3>
                    <Badge variant={product.is_available ? 'success' : 'default'} size="sm">
                        {product.is_available ? 'نشط' : 'متوقف'}
                    </Badge>
                </div>

                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
                    <span>الكمية: <b className="text-slate-700 dark:text-white">{product.quantity}</b></span>
                    <span>السعر: <b className="text-[#429EBD]">{product.price} ر.ي</b></span>
                </div>
            </div>

            <button
                onClick={onEdit}
                className="flex-shrink-0 p-2 text-slate-400 hover:text-[#429EBD] transition-colors"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
            </button>
        </Card>
    );
}

/**
 * Central Products Search Modal - Connected to Backend
 */
function CentralProductsSearchModal({ isOpen, onClose, onSelectProduct }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async () => {
        if (!query.trim() || query.length < 2) {
            setError('أدخل حرفين على الأقل للبحث');
            return;
        }

        setIsSearching(true);
        setError('');
        try {
            const data = await searchCentralProducts(query);
            setResults(data.products || []);
            if (data.products?.length === 0) {
                setError('لا توجد نتائج');
            }
        } catch (err) {
            console.error('Search error:', err);
            setError(err.message || 'فشل البحث');
            setResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    // Reset when modal opens
    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setResults([]);
            setError('');
        }
    }, [isOpen]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="البحث في المنتجات المركزية"
            size="lg"
            ownerMode
        >
            <div className="space-y-4">
                <div className="flex gap-2">
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="ابحث باسم المنتج..."
                        ownerMode
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <Button
                        variant="primary"
                        ownerMode
                        onClick={handleSearch}
                        isLoading={isSearching}
                    >
                        بحث
                    </Button>
                </div>

                {error && (
                    <div className="text-center py-4 text-amber-500 text-sm">
                        {error}
                    </div>
                )}

                {results.length > 0 && (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                        {results.map((product) => (
                            <button
                                key={product.id}
                                onClick={() => onSelectProduct(product)}
                                className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-right hover:bg-[#429EBD]/10 transition-colors flex items-center gap-3"
                            >
                                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center overflow-hidden">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="font-bold text-slate-800 dark:text-white">{product.name}</div>
                                    {product.category && <div className="text-sm text-slate-500">{product.category}</div>}
                                </div>
                                <svg className="w-5 h-5 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
}

/**
 * Add/Edit Product Modal - Connected to Backend
 */
function AddProductModal({ isOpen, onClose, product, onSave }) {
    const [formData, setFormData] = useState({
        quantity: '',
        price: '',
        expiry_date: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (product) {
            setFormData({
                quantity: product.quantity || '',
                price: product.price || '',
                expiry_date: product.expiry_date || '',
            });
        } else {
            setFormData({ quantity: '', price: '', expiry_date: '' });
        }
        setError('');
    }, [product]);

    const handleSubmit = async () => {
        if (!formData.quantity || !formData.price) {
            setError('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            if (product?.id && product?.product_id) {
                // Editing existing inventory item
                await updateOwnerProduct(product.id, {
                    quantity: parseInt(formData.quantity),
                    price: parseFloat(formData.price),
                    expiry_date: formData.expiry_date || null
                });
            } else {
                // Adding new product from central products
                await addOwnerProduct({
                    product_id: product.id,
                    quantity: parseInt(formData.quantity),
                    price: parseFloat(formData.price),
                    expiry_date: formData.expiry_date || null
                });
            }
            onSave();
        } catch (err) {
            console.error('Error saving product:', err);
            setError(err.message || 'فشل في حفظ المنتج');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={product?.product_id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            size="md"
            ownerMode
        >
            <div className="space-y-5">
                {/* Product Info */}
                <div className="p-4 bg-[#429EBD]/10 rounded-xl">
                    <h3 className="font-bold text-[#2D8BA6] dark:text-[#67E8F9]">{product?.name || 'منتج جديد'}</h3>
                    {product?.category && <p className="text-sm text-slate-500 mt-1">{product.category}</p>}
                </div>

                {error && (
                    <Alert variant="danger" dismissible onDismiss={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {/* Form */}
                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                            الكمية *
                        </label>
                        <input
                            type="number"
                            value={formData.quantity}
                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                            className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/10 outline-none px-4 text-right font-medium dark:text-white transition-all"
                            placeholder="0"
                            min="1"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                            السعر (ر.ي) *
                        </label>
                        <input
                            type="number"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                            className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/10 outline-none px-4 text-right font-medium dark:text-white transition-all"
                            placeholder="0"
                            min="1"
                        />
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-[#2D8BA6] dark:text-[#67E8F9] block text-right">
                                تاريخ الانتهاء (اختياري)
                            </label>
                            <input
                                type="date"
                                value={formData.expiry_date}
                                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                                className="w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/10 outline-none px-4 text-right font-medium dark:text-white transition-all"
                            />
                        </div>
                    </div>
                </div>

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
                        disabled={!formData.quantity || !formData.price}
                    >
                        {product?.product_id ? 'حفظ التعديلات' : 'إضافة للمتجر'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
