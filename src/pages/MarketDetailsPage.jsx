import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowRightIcon, LocationIcon, StarIcon, SearchIcon } from '../components/icons/Icons';
import OfferCard from '../components/offers/OfferCard';
import OfferDetailsModal from '../components/offers/OfferDetailsModal';
import FloatingCartBar from '../components/cart/FloatingCartBar';
import { getSupermarket, getMerchantOffers, getMerchantProducts, getCart } from '../utils/api/consumer';

export default function MarketDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [market, setMarket] = useState(null);
    const [offers, setOffers] = useState([]);      // عروض من MerchantOffer
    const [products, setProducts] = useState([]);   // منتجات من MerchantInventory
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeCategory, setActiveCategory] = useState('offers'); // 'offers' for bundle offers
    const [searchQuery, setSearchQuery] = useState('');
    const [cartRefresh, setCartRefresh] = useState(0);
    const [selectedOffer, setSelectedOffer] = useState(null);
    const [cartItems, setCartItems] = useState({}); // Map of product/offer ID to quantity

    useEffect(() => {
        const fetchMainData = async () => {
            if (!id) return;
            setLoading(true);
            try {
                // Fetch market details and offers
                const [marketData, offersData] = await Promise.all([
                    getSupermarket(id),
                    getMerchantOffers(id),    // From MerchantOffer table
                ]);

                setMarket(marketData);
                setOffers(offersData);

                // Try to fetch products separately (may fail if no inventory)
                try {
                    const productsData = await getMerchantProducts(id);
                    setProducts(productsData);
                } catch (productErr) {
                    console.warn('Could not fetch products:', productErr);
                    setProducts([]); // Set empty array if products fail
                }
            } catch (err) {
                console.error('Error fetching market details:', err);
                setError('فشل في تحميل بيانات المتجر');
            } finally {
                setLoading(false);
            }
        };

        fetchMainData();
    }, [id]);

    // Separate effect for Cart to avoid full page reload/flicker
    useEffect(() => {
        const fetchCartData = async () => {
            if (!id) return;
            try {
                const cartData = await getCart(parseInt(id));

                // Map cart items for quick lookup
                const cartMap = {};
                if (cartData && cartData.items) {
                    cartData.items.forEach(item => {
                        if (item.offer_id) {
                            cartMap[`offer_${item.offer_id}`] = item.quantity;
                        } else if (item.product_id) {
                            cartMap[`product_${item.product_id}`] = item.quantity;
                        }
                    });
                }
                setCartItems(cartMap);
            } catch (error) {
                console.error("Error fetching cart:", error);
            }
        };

        fetchCartData();
    }, [id, cartRefresh]);

    // Build categories: "العروض" + unique product categories
    const categories = [
        { id: 'offers', label: 'العروض', count: offers.length },
        ...Array.from(new Set(products.map(p => p.category_id).filter(Boolean)))
            .map(catId => {
                const product = products.find(p => p.category_id === catId);
                const count = products.filter(p => p.category_id === catId).length;
                return {
                    id: catId,
                    label: product?.category_name || catId,
                    count: count
                };
            })
    ];

    // Filter items based on category and search
    const getFilteredItems = () => {
        if (activeCategory === 'offers') {
            // Show offers from MerchantOffer table
            return offers.filter(offer => {
                const matchesSearch = searchQuery === '' ||
                    offer.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    offer.description?.toLowerCase().includes(searchQuery.toLowerCase());
                return matchesSearch;
            }).map(offer => ({
                id: offer.id,
                listing_title: offer.title,
                description: offer.description || offer.contents,
                product_name: offer.title,
                original_price: offer.original_price,
                discounted_price: offer.discounted_price,
                discount_percent: offer.discount_percent,
                is_featured: offer.is_featured,
                supermarket_id: id,  // Use current market ID directly
                merchant_id: id,     // Also set merchant_id for compatibility
                supermarket_name: market?.name,
                merchant_name: market?.name,
                category_id: 'offers',
                category_name: 'العروض',
                quantity_available: offer.quantity_available,
                valid_from: offer.valid_from,
                valid_to: offer.valid_to,
                product_image_url: offer.image_url,
                contents: offer.contents,  // Important: pass contents for details modal
            }));
        } else {
            // Show products from MerchantInventory table for selected category
            return products.filter(product => {
                const matchesCategory = product.category_id === activeCategory;
                const matchesSearch = searchQuery === '' ||
                    product.product_name?.toLowerCase().includes(searchQuery.toLowerCase());
                return matchesCategory && matchesSearch;
            }).map(product => ({
                id: product.product_id, // Use Product ID for cart operations
                inventory_id: product.id, // Keep Inventory ID if needed
                listing_title: product.product_name,
                product_name: product.product_name,
                original_price: product.price,
                discounted_price: product.price,
                discount_percent: 0,
                is_featured: false,
                supermarket_id: product.merchant_id,
                supermarket_name: product.merchant_name,
                category_id: product.category_id,
                category_name: product.category_name,
                quantity_available: product.quantity,
                product_image_url: product.product_image_url,
            }));
        }
    };

    const filteredItems = getFilteredItems();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[#429EBD]/20 border-t-[#429EBD] rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error || !market) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 text-center">
                <p className="text-red-500 font-bold mb-4">{error || 'المتجر غير موجود'}</p>
                <button
                    onClick={() => navigate(-1)}
                    className="px-6 py-2 bg-[#429EBD] text-white rounded-xl font-bold"
                >
                    عودة
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F9FA]">
            {/* Sticky Header Section */}
            <div className="sticky top-0 z-50 bg-[#F8F9FA] shadow-sm">
                <header
                    className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] px-6 pb-16 rounded-b-[3.5rem] relative z-0 shadow-2xl shadow-[#429EBD]/20"
                    style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
                >
                    <button
                        onClick={() => navigate(-1)}
                        className="absolute right-6 w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-all z-20 border border-white/30"
                        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
                    >
                        <ArrowRightIcon className="w-5 h-5 text-white" />
                    </button>

                    <div className="relative flex flex-col items-center justify-center text-center">
                        <h1 className="text-4xl font-black mb-2" style={{ color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>{market.name}</h1>
                        <div className="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full backdrop-blur-sm"
                            style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)' }}>
                            <LocationIcon className="w-3 h-3" style={{ color: '#FFFFFF' }} />
                            <span style={{ color: 'rgba(255,255,255,0.9)' }}>{market.address || 'العنوان غير متوفر'}</span>
                            {market.distance && (
                                <>
                                    <span style={{ color: 'rgba(255,255,255,0.6)' }}>•</span>
                                    <span style={{ color: '#FFFFFF' }}>{market.distance} كم</span>
                                </>
                            )}
                            {market.rating && (
                                <>
                                    <span style={{ color: 'rgba(255,255,255,0.6)' }}>•</span>
                                    <div className="flex items-center gap-1">
                                        <StarIcon className="w-3 h-3 text-yellow-400" />
                                        <span style={{ color: '#FFFFFF' }}>{market.rating}</span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <div className="px-5 pt-8 pb-4 space-y-6">
                    {/* Search Bar */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none">
                            <SearchIcon className="w-5 h-5 text-slate-400 group-focus-within:text-[#429EBD] transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder={t('searchOffers')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-12 pr-14 pl-6 bg-white border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 shadow-xl shadow-slate-200/50 placeholder:text-slate-300 focus:border-[#429EBD] outline-none transition-all text-right"
                            dir="rtl"
                        />
                    </div>

                    {/* Product Categories */}
                    {categories.length > 1 && (
                        <div className="w-full overflow-x-auto no-scrollbar flex gap-3">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={`px-6 py-3.5 rounded-full text-sm font-black whitespace-nowrap transition-all border flex items-center gap-2 ${activeCategory === cat.id
                                        ? 'bg-[#429EBD] border-[#429EBD] text-white shadow-lg shadow-[#429EBD]/20'
                                        : 'bg-white border-slate-100 text-slate-400 active:scale-95'
                                        }`}
                                >
                                    {cat.label}
                                    {cat.count !== undefined && (
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${activeCategory === cat.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                            {cat.count}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Items Grid */}
            <main className="px-5 relative z-10 pt-4 pb-20">
                {filteredItems.length > 0 ? (
                    <div className="space-y-3">
                        {filteredItems.map((item) => (
                            <OfferCard
                                key={`${activeCategory}-${item.id}`}
                                offer={item}
                                onAddToCart={() => {
                                    setCartRefresh(prev => prev + 1);
                                    // Re-fetch cart logic? Better to let FloatingCartBar handle it, 
                                    // but for syncing local UI immediately we might want to refetch globally?
                                    // For now, onAddToCart triggers FloatingCartBar.
                                    // If we want to update THIS card's quantity, well OfferCard does it locally on success.
                                    // But if we want other components to know? 
                                    // Actually MarketDetailsPage cart fetching is mostly for *initial* load or full refresh.
                                    // If we want live sync, we should add cartRefresh dependency to fetchData?
                                    // Yes.
                                }}
                                onOfferClick={setSelectedOffer}
                                initialQuantity={
                                    activeCategory === 'offers'
                                        ? (cartItems[`offer_${item.id}`] || 0)
                                        : (cartItems[`product_${item.product_id || item.id}`] || 0)
                                    // Note: we mapped products to have `product_id`. `item.id` might be product_id now.
                                    // Let's verify: In line 102/103 we mapped `id: product.product_id`.
                                    // So `item.id` IS the product ID.
                                }
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 text-slate-400">
                        <p className="font-bold">
                            {activeCategory === 'offers'
                                ? 'لا توجد عروض متاحة حالياً'
                                : 'لا توجد منتجات في هذا القسم'}
                        </p>
                    </div>
                )}
            </main>

            {/* Offer Details Modal */}
            <OfferDetailsModal
                offer={selectedOffer}
                onClose={() => setSelectedOffer(null)}
                onAddToCart={() => {
                    setCartRefresh(prev => prev + 1);
                    setSelectedOffer(null);
                }}
            />

            {/* Floating Cart Bar - Only shows items for this merchant */}
            <FloatingCartBar refreshTrigger={cartRefresh} merchantId={parseInt(id)} />
        </div >
    );
}
