import { useState, useEffect, useCallback } from 'react';
import MarketCard from '../components/markets/MarketCard';
import { useLanguage } from '../contexts/LanguageContext';
import { SearchIcon, LocationIcon, ArrowRightIcon } from '../components/icons/Icons';
import { getNearbySupermarkets, getConsumerLocations, getGovernorates, addConsumerLocation, setDefaultLocation } from '../utils/api/consumer';

export default function OffersPage() {
  const { t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState('nearest');
  const [searchQuery, setSearchQuery] = useState('');

  // Data States
  const [supermarkets, setSupermarkets] = useState([]);
  const [locations, setLocations] = useState([]);
  const [governorates, setGovernorates] = useState([]);

  // UI States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [showAddLocation, setShowAddLocation] = useState(false);

  // Selected Location State (Default: Sanaa Center)
  const [currentLocation, setCurrentLocation] = useState({
    id: 'default',
    label: t('currentLocation') || 'موقعي الحالي',
    lat: 15.3694,
    lng: 44.1910,
    governorate_id: null
  });

  // Form State for new location
  const [newLocData, setNewLocData] = useState({
    governorate_id: '',
    label: '',
    address_text: ''
  });

  const filters = [
    { id: 'all', label: t('all') },
    { id: 'nearest', label: t('nearest') },
    { id: 'rating', label: t('rating') },
  ];

  // Initial Data Fetch
  useEffect(() => {
    const initData = async () => {
      // Fetch Governorates independent of locations
      try {
        const govsData = await getGovernorates();
        console.log('Governorates loaded:', govsData);
        if (Array.isArray(govsData) && govsData.length > 0) {
          setGovernorates(govsData);
        } else {
          console.warn('Governorates API returned empty or invalid, using fallback.');
          throw new Error('Empty API response');
        }
      } catch (err) {
        console.error('Error loading governorates:', err);
        // Fallback data
        setGovernorates([
          { id: 1, name_ar: 'أمانة العاصمة', name_en: 'Sanaa City' },
          { id: 2, name_ar: 'صنعاء', name_en: 'Sanaa' },
          { id: 3, name_ar: 'عدن', name_en: 'Aden' },
          { id: 4, name_ar: 'تعز', name_en: 'Taiz' },
          { id: 5, name_ar: 'الحديدة', name_en: 'Al Hudaydah' },
          { id: 6, name_ar: 'إب', name_en: 'Ibb' },
          { id: 7, name_ar: 'ذمار', name_en: 'Dhamar' },
          { id: 8, name_ar: 'حضرموت', name_en: 'Hadramaut' },
          { id: 9, name_ar: 'حجة', name_en: 'Hajjah' },
          { id: 10, name_ar: 'لحج', name_en: 'Lahij' },
          { id: 11, name_ar: 'صعدة', name_en: 'Saada' },
          { id: 12, name_ar: 'شبوة', name_en: 'Shabwah' },
          { id: 13, name_ar: 'عمران', name_en: 'Amran' },
          { id: 14, name_ar: 'البيضاء', name_en: 'Al Bayda' },
          { id: 15, name_ar: 'الجوف', name_en: 'Al Jawf' },
          { id: 16, name_ar: 'مأرب', name_en: 'Marib' },
          { id: 17, name_ar: 'المحويت', name_en: 'Al Mahwit' },
          { id: 18, name_ar: 'المهرة', name_en: 'Al Mahrah' },
          { id: 19, name_ar: 'ريمة', name_en: 'Raymah' },
          { id: 20, name_ar: 'أبين', name_en: 'Abyan' },
          { id: 21, name_ar: 'الضالع', name_en: 'Ad Dali' },
          { id: 22, name_ar: 'سقطرى', name_en: 'Socotra' }
        ]);
      }

      // Fetch Locations
      try {
        const locsData = await getConsumerLocations();
        console.log('Locations loaded:', locsData);
        setLocations(locsData || []);

        // If user has saved locations, use the default one
        if (locsData && locsData.length > 0) {
          const defaultLoc = locsData.find(l => l.is_default) || locsData[0];
          setCurrentLocation(defaultLoc);
        } else {
          // Try to get GPS if no saved locations
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                setCurrentLocation({
                  id: 'gps',
                  label: t('currentLocation') || 'موقعي الحالي',
                  lat: position.coords.latitude,
                  lng: position.coords.longitude,
                  governorate_id: null
                });
              },
              (err) => console.warn('Geolocation error:', err)
            );
          }
        }
      } catch (err) {
        console.error('Error loading locations:', err);
      }
    };
    initData();
  }, [t]);

  // Fetch supermarkets when location changes
  const fetchSupermarkets = useCallback(async () => {
    // We need at least coordinates OR a governorate ID
    if ((!currentLocation.lat || !currentLocation.lng) && !currentLocation.governorate_id) return;

    setLoading(true);
    setError(null);
    try {
      // If we have a specific governorate ID (from saved location), pass it
      const govId = currentLocation.governorate_id;
      // If filtering by governorate, use large radius or ignore it in backend
      const radius = govId ? 1000 : 50;

      const data = await getNearbySupermarkets(
        currentLocation.lat || 0,
        currentLocation.lng || 0,
        radius,
        100,
        govId
      );
      setSupermarkets(data || []);
    } catch (err) {
      console.error('Error fetching supermarkets:', err);
      setError('فشل في تحميل المتاجر. تأكد من اتصالك بالإنترنت.');
      setSupermarkets([]);
    } finally {
      setLoading(false);
    }
  }, [currentLocation]);

  useEffect(() => {
    fetchSupermarkets();
  }, [fetchSupermarkets]);

  // Handle adding new location
  const handleAddLocation = async () => {
    if (!newLocData.governorate_id || !newLocData.label) return;

    try {
      // Find governorate to get approx lat/lng (mocking coords if API doesn't return them for gov)
      // Real app would use map picker or geocoding
      const gov = governorates.find(g => g.id === parseInt(newLocData.governorate_id));
      // Default coords for main cities if available, or random small offset from Sanaa for demo
      // In production, we'd need real coordinates for each governorate or a map picker
      let mockLat = 15.3694;
      let mockLng = 44.1910;

      if (gov?.name_en === 'Aden') { mockLat = 12.7855; mockLng = 45.0188; }
      else if (gov?.name_en === 'Taiz') { mockLat = 13.5795; mockLng = 44.0209; }
      else if (gov?.name_en === 'Hodeidah') { mockLat = 14.7978; mockLng = 42.9545; }

      const payload = {
        governorate_id: parseInt(newLocData.governorate_id),
        label: newLocData.label,
        address_text: newLocData.address_text,
        latitude: mockLat,
        longitude: mockLng,
        is_default: locations.length === 0 // First one is default
      };

      const addedLoc = await addConsumerLocation(payload);
      setLocations([...locations, addedLoc]);
      setCurrentLocation(addedLoc);
      setShowAddLocation(false);
      setIsLocationModalOpen(false);

      // Reset form
      setNewLocData({ governorate_id: '', label: '', address_text: '' });
    } catch (err) {
      console.error('Error adding location:', err);
      alert('فشل إضافة الموقع');
    }
  };

  const getFilteredMarkets = () => {
    let list = [...supermarkets];

    if (searchQuery) {
      list = list.filter(m =>
        (m.name || m.name_ar || m.name_en || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeFilter === 'nearest') {
      list.sort((a, b) => (a.distance || 999) - (b.distance || 999));
    } else if (activeFilter === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  };

  const filteredMarkets = getFilteredMarkets();

  const transformMarket = (market) => ({
    id: market.id,
    name: market.name || market.name_ar || market.name_en,
    address: market.address || market.governorate_name_ar || '',
    distance: market.distance !== null && market.distance !== undefined
      ? `${Number(market.distance).toFixed(1)} كم`
      : 'قريب',
    rating: market.rating || 4.5,
    offers_count: market.offers_count || 0,
    phone: market.phone,
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Sticky Top Area */}
      <div className="sticky top-0 z-50 bg-[#F8F9FA]">
        <header
          className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] px-6 pb-6 rounded-b-[2.5rem] relative z-0 shadow-2xl shadow-[#429EBD]/20"
          style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)' }}
        >
          {/* Header Top Row: Logo & Location Button */}
          <div className="flex justify-between items-center mb-6">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-white/30">
              <img src="logo_name.png" alt="Logo" className="h-10 w-auto object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
            </div>

            <button
              onClick={() => setIsLocationModalOpen(true)}
              className="group relative flex items-center gap-2 px-4 py-2.5 rounded-2xl active:scale-95 transition-all overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                boxShadow: '0 8px 25px rgba(66, 158, 189, 0.3), 0 2px 8px rgba(0,0,0,0.08)',
                border: '2px solid rgba(255,255,255,0.6)'
              }}
            >
              {/* Animated pulse ring */}
              <div className="absolute inset-0 rounded-2xl animate-pulse" style={{ background: 'linear-gradient(135deg, rgba(66, 158, 189, 0.1) 0%, transparent 100%)' }}></div>

              {/* Location icon with glow */}
              <div className="relative w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)', boxShadow: '0 4px 12px rgba(20, 184, 166, 0.4)' }}>
                <LocationIcon className="w-4 h-4 text-white" />
              </div>

              {/* Location text */}
              <div className="relative z-10 text-right">
                <span className="block text-[10px] font-bold text-slate-400">موقعك</span>
                <span className="block text-sm font-black text-slate-700 max-w-[90px] truncate">{currentLocation.label}</span>
              </div>

              {/* Arrow */}
              <svg className="w-4 h-4 text-[#429EBD] group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <div className="text-center mb-6">
            <h1 className="text-4xl font-white  tracking-tight">{t('supermarkets')}</h1>
            <p className="text-white/70 text-xs2 font-bold mt-1">{t('discoverMarkets')}</p>
          </div>

          {/* Search Bar */}
          <div className="relative group px-1">
            <div className="absolute inset-y-0 right-6 flex items-center pointer-events-none">
              <SearchIcon className="w-5 h-5 text-slate-400 group-focus-within:text-[#429EBD] transition-colors" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchMarkets')}
              className="w-full h-12 pr-12 pl-6 bg-white border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 shadow-xl placeholder:text-slate-300 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/10 outline-none transition-all text-right"
              dir="rtl"
            />
          </div>
        </header>

        {/* Filters */}
        <div className="px-5 py-4 overflow-x-auto no-scrollbar flex gap-3">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-6 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all border ${activeFilter === filter.id
                ? 'bg-[#429EBD] border-[#429EBD] text-white shadow-md shadow-[#429EBD]/20'
                : 'bg-white border-slate-100 text-slate-400 active:scale-95'
                }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="px-5 pb-24 flex flex-col gap-4 min-h-[50vh]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-[#429EBD]/20 border-t-[#429EBD] rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 text-sm font-bold">جاري تحميل المتاجر...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-red-500 text-sm font-bold mb-4">{error}</p>
            <button
              onClick={fetchSupermarkets}
              className="px-6 py-2 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white text-sm font-bold rounded-xl active:scale-95 transition-transform"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : filteredMarkets.length > 0 ? (
          filteredMarkets.map((market, index) => (
            <MarketCard
              key={market.id}
              market={transformMarket(market)}
              index={index}
            />
          ))
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-slate-200 border border-slate-100">
              <svg className="w-8 h-8 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-slate-400 font-bold">{t('noResults') || 'لا توجد نتائج'}</p>
          </div>
        )}
      </main>

      {/* Location Selection Modal */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
          <div className="bg-white w-full sm:w-[400px] rounded-t-[2rem] sm:rounded-[2rem] p-6 shadow-2xl animate-slide-up sm:animate-zoom-in border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-slate-800">
                {showAddLocation ? 'إضافة عنوان جديد' : 'اختر موقعك'}
              </h3>
              <button onClick={() => { setIsLocationModalOpen(false); setShowAddLocation(false); }} className="p-2 bg-slate-50 rounded-full">
                <ArrowRightIcon className="w-4 h-4 text-slate-400 rotate-180" />
              </button>
            </div>

            {!showAddLocation ? (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {locations.map(loc => (
                  <button
                    key={loc.id}
                    onClick={async () => {
                      setCurrentLocation(loc);
                      await setDefaultLocation(loc.id).catch(console.error);
                      setLocations(prev => prev.map(l => ({ ...l, is_default: l.id === loc.id })));
                      setIsLocationModalOpen(false);
                    }}
                    className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${currentLocation.id === loc.id
                      ? 'bg-[#429EBD]/10 border border-[#429EBD]/20 text-[#429EBD]'
                      : 'bg-[#F8F9FA] border border-slate-100 text-slate-600'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <LocationIcon className="w-5 h-5" />
                      <div className="text-right">
                        <div className="font-bold">{loc.label}</div>
                        <div className="text-xs opacity-70">{loc.governorate_name_ar || loc.address_text || 'اليمن'}</div>
                      </div>
                    </div>
                    {currentLocation.id === loc.id && <div className="w-2 h-2 rounded-full bg-[#429EBD]"></div>}
                  </button>
                ))}

                <button
                  onClick={() => setShowAddLocation(true)}
                  className="w-full py-4 mt-2 border-2 border-dashed border-[#429EBD]/30 rounded-xl text-[#429EBD] font-bold text-sm hover:bg-[#429EBD]/5 transition-colors flex items-center justify-center gap-2"
                >
                  <span>+</span>
                  <span>إضافة موقع جديد</span>
                </button>

                {/* Always allow default GPS fallback */}
                <button
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (position) => {
                          setCurrentLocation({
                            id: 'gps',
                            label: t('currentLocation') || 'موقعي الحالي',
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                          });
                          setIsLocationModalOpen(false);
                        },
                        (err) => console.warn('Geolocation error:', err)
                      );
                    }
                  }}
                  className="w-full py-3 text-slate-400 text-xs font-bold hover:text-[#429EBD] transition-colors"
                >
                  استخدام موقعي الحالي (GPS)
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#429EBD] mb-2 mr-1">المحافظة</label>
                  <select
                    value={newLocData.governorate_id}
                    onChange={(e) => setNewLocData({ ...newLocData, governorate_id: e.target.value })}
                    className="w-full h-12 px-4 bg-[#F8F9FA] border border-slate-200 rounded-xl text-right font-bold text-slate-800 outline-none focus:ring-2 focus:ring-[#429EBD] appearance-none"
                    dir="rtl"
                    style={{ backgroundImage: 'none' }}
                  >
                    <option value="" className="text-slate-400">اختر المحافظة...</option>
                    {governorates.length > 0 ? (
                      governorates.map(gov => (
                        <option key={gov.id} value={gov.id} className="text-slate-800 bg-white">
                          {gov.name_ar} {gov.name_en ? `(${gov.name_en})` : ''}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>جاري التحميل...</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#429EBD] mb-2 mr-1">اسم الموقع (مثال: المنزل)</label>
                  <input
                    type="text"
                    value={newLocData.label}
                    onChange={(e) => setNewLocData({ ...newLocData, label: e.target.value })}
                    className="w-full h-12 px-4 bg-[#F8F9FA] border border-slate-200 rounded-xl text-right font-bold text-slate-800 outline-none focus:ring-2 focus:ring-[#429EBD]"
                    dir="rtl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#429EBD] mb-2 mr-1">تحديد الموقع</label>

                  {!newLocData.latitude ? (
                    <button
                      onClick={() => {
                        if (navigator.geolocation) {
                          setLoading(true);
                          navigator.geolocation.getCurrentPosition(
                            (position) => {
                              setNewLocData({
                                ...newLocData,
                                latitude: position.coords.latitude,
                                longitude: position.coords.longitude,
                                address_text: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`
                              });
                              setLoading(false);
                            },
                            (err) => {
                              console.warn('Geolocation error:', err);
                              alert('تعذر تحديد الموقع. يرجى التأكد من تفعيل الـ GPS.');
                              setLoading(false);
                            }
                          );
                        } else {
                          alert('المتصفح لا يدعم تحديد الموقع.');
                        }
                      }}
                      className="group w-full h-14 rounded-2xl flex items-center justify-center gap-3 relative overflow-hidden active:scale-[0.98] transition-all"
                      style={{
                        background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 50%, #2DD4BF 100%)',
                        boxShadow: '0 8px 25px rgba(20, 184, 166, 0.35), inset 0 1px 0 rgba(255,255,255,0.3)'
                      }}
                    >
                      {/* Decorative elements */}
                      <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/20 rounded-full blur-sm group-hover:scale-125 transition-transform duration-500"></div>
                      <div className="absolute -bottom-2 -left-2 w-12 h-12 bg-white/15 rounded-full group-hover:scale-110 transition-transform duration-300"></div>

                      {/* Icon */}
                      <div className="relative w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: 'rgba(255,255,255,0.25)', backdropFilter: 'blur(5px)', border: '1px solid rgba(255,255,255,0.3)' }}>
                        <LocationIcon className="w-5 h-5 text-white" />
                      </div>

                      {/* Text */}
                      <span className="relative z-10 text-white font-black text-sm" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>تحديد موقعي الحالي بدقة 📍</span>
                    </button>
                  ) : (
                    <div className="w-full h-12 px-4 bg-green-500/5 border border-green-500/20 rounded-xl flex items-center justify-between text-green-500 font-bold">
                      <span className="text-xs ltr">{newLocData.address_text}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">تم التحديد</span>
                        <button
                          onClick={() => setNewLocData({ ...newLocData, latitude: null, longitude: null, address_text: '' })}
                          className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm text-red-500 hover:bg-red-500/10"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400 mt-2 mr-1">سيتم استخدام هذا الموقع لعرض العروض القريبة منك بدقة.</p>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    onClick={() => setShowAddLocation(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-400 font-bold rounded-xl"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={handleAddLocation}
                    disabled={!newLocData.governorate_id || !newLocData.label || !newLocData.latitude}
                    className="flex-1 py-3 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    حفظ الموقع
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )
      }
    </div >
  );
}
