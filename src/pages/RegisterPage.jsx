import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Geolocation } from '@capacitor/geolocation';
import { sendOTP, verifyOTP, register } from '../utils/api/auth';
import { getGovernorates } from '../utils/api/general';
import OTPInput from '../components/shared/OTPInput';
import AccountTypeSelector from '../components/shared/AccountTypeSelector';
import { ArrowRightIcon, LocationIcon } from '../components/icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';
import { countryCodes, getDefaultCountryCode } from '../utils/countryCodes';
import { ACCOUNT_TYPES } from '../contexts/AuthContext';

// أنواع النشاط
const BUSINESS_TYPES = [
  { id: 'supermarket', name: 'سوبر ماركت' },
  { id: 'grocery', name: 'بقالة' },
  { id: 'minimarket', name: 'ميني ماركت' },
  { id: 'wholesale', name: 'تجارة جملة' },
  { id: 'other', name: 'أخرى' },
];

export default function RegisterPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedCountry, setSelectedCountry] = useState(getDefaultCountryCode());
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [formData, setFormData] = useState({
    phoneNumber: '',
    fullPhoneNumber: '',
    otp: '',
    accountType: ACCOUNT_TYPES.CUSTOMER,
    name: '',
    password: '',
    confirmPassword: '',
    location: null,
    // Owner fields
    storeName: '',
    governorateId: '',
    businessType: '',
    manualAddress: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [backendIP, setBackendIP] = useState(localStorage.getItem('backend_ip') || '192.168.8.184');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [governorates, setGovernorates] = useState([]);
  const [isLoadingGovernorates, setIsLoadingGovernorates] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Fetch governorates when component mounts
  useEffect(() => {
    fetchGovernorates();
  }, []);

  const fetchGovernorates = async () => {
    setIsLoadingGovernorates(true);
    try {
      // Fetch from API
      const data = await getGovernorates();
      if (Array.isArray(data)) {
        setGovernorates(data);
      } else {
        console.error("Data received for governorates is not array", data);
      }
    } catch (err) {
      console.error("Failed to fetch governorates", err);
    } finally {
      setIsLoadingGovernorates(false);
    }
  };

  const handleSendOTP = async () => {
    setError('');

    if (!formData.phoneNumber.trim()) {
      setError('يرجى إدخال رقم الهاتف');
      return;
    }

    let cleanPhone = formData.phoneNumber.replace(/\s+/g, '').replace(/[^\d]/g, '');

    if (cleanPhone.length < 7) {
      setError('رقم الهاتف غير صحيح');
      return;
    }

    const countryCode = selectedCountry.code.replace('+', '');
    const fullPhoneNumber = `${countryCode}${cleanPhone}`;

    setIsLoading(true);
    try {
      const response = await sendOTP(fullPhoneNumber);
      setFormData({ ...formData, phoneNumber: cleanPhone, fullPhoneNumber: fullPhoneNumber });
      setStep(2);
      setCountdown(60);

      if (response.otp_code) {
        alert(`رمز التحقق (للاختبار): ${response.otp_code}\n\nفي الإنتاج سيتم إرساله عبر WhatsApp`);
      }
    } catch (err) {
      setError(err.message || 'فشل إرسال رمز التحقق');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (otp) => {
    setError('');
    setIsLoading(true);
    try {
      await verifyOTP(formData.fullPhoneNumber, otp);
      setFormData({ ...formData, otp });
      setStep(3);
    } catch (err) {
      setError(err.message || 'رمز التحقق غير صحيح');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccountTypeSelect = (type) => {
    setFormData({ ...formData, accountType: type });
  };

  const handleContinueAfterAccountType = () => {
    setStep(4);
  };

  const getCurrentLocation = async () => {
    setIsGettingLocation(true);
    try {
      // Try high accuracy first with short timeout
      try {
        const position = await Geolocation.getCurrentPosition({
          timeout: 5000,
          enableHighAccuracy: true,
          maximumAge: 0
        });
        setFormData({
          ...formData,
          location: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
        });
        return;
      } catch (e) {
        console.warn('High accuracy location failed, trying low accuracy...');
      }

      // Fallback: Low accuracy (faster, works better indoors/emulators)
      const position = await Geolocation.getCurrentPosition({
        timeout: 10000,
        enableHighAccuracy: false,
        maximumAge: 300000
      });

      setFormData({
        ...formData,
        location: {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
      });
    } catch (error) {
      console.error('Error getting location:', error);
      if (formData.accountType === ACCOUNT_TYPES.SUPERMARKET_OWNER) {
        setError('تعذر الحصول على الموقع تلقائياً. يرجى المحاولة مرة أخرى أو إدخال العنوان يدوياً');
      } else {
        setError('تعذر الحصول على الموقع. تأكد من تفعيل GPS والمحاولة مرة أخرى');
      }
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleRegister = async () => {
    setError('');

    // Validation
    if (!formData.name.trim()) { setError('يرجى إدخال الاسم الكامل'); return; }
    if (!formData.password.trim() || formData.password.length < 6) { setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return; }
    if (formData.password !== formData.confirmPassword) { setError('كلمة المرور غير متطابقة'); return; }

    // Owner specific validation
    const additionalData = {};
    if (formData.accountType === ACCOUNT_TYPES.SUPERMARKET_OWNER) {
      if (!formData.storeName.trim()) { setError('يرجى إدخال اسم المتجر'); return; }
      if (!formData.governorateId) { setError('يرجى اختيار المحافظة'); return; }

      additionalData.store_name = formData.storeName;
      additionalData.governorate_id = formData.governorateId;
      additionalData.business_type = formData.businessType;
      additionalData.address = formData.manualAddress;
    }

    setIsLoading(true);
    try {
      await register(
        formData.fullPhoneNumber,
        formData.name,
        formData.password,
        formData.otp,
        formData.location,
        formData.accountType,
        additionalData
      );

      if (formData.accountType === ACCOUNT_TYPES.SUPERMARKET_OWNER) {
        navigate('/owner/dashboard');
      } else {
        navigate('/home');
      }
    } catch (err) {
      setError(err.message || 'فشل إنشاء الحساب');
    } finally {
      setIsLoading(false);
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 1: return t('register');
      case 2: return t('verifyNumber');
      case 3: return 'نوع الحساب';
      case 4: return formData.accountType === ACCOUNT_TYPES.SUPERMARKET_OWNER ? 'بيانات الحساب والمتجر' : t('completeInfo');
      case 5: return t('setLocation');
      default: return '';
    }
  };

  const getStepSubtitle = () => {
    switch (step) {
      case 1: return t('joinUs');
      case 2: return t('enterOTP');
      case 3: return t('tellUsMore');
      case 4: return t('betterService');
      default: return '';
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F9FA] overflow-hidden relative">
      {/* Header Section with Cyan Wave */}
      <div className="relative w-full h-[35vh]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6]"></div>

        {/* Decorative Elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute top-24 left-8 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>

        {/* Wave at Bottom */}
        <div className="absolute bottom-[-1px] left-0 w-full leading-none z-20">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full h-auto block">
            <path className="fill-[#F8F9FA]" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,261.3C960,256,1056,224,1152,197.3C1248,171,1344,149,1392,138.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>

        {/* Header Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8 z-20">
          {step > 1 ? (
            <button onClick={() => setStep(step - 1)} className="absolute top-10 right-6 p-2.5 bg-white/20 backdrop-blur rounded-xl hover:bg-white/30 transition-colors z-30">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          ) : (
            <button
              onClick={() => setShowSettings(true)}
              className="absolute top-10 right-6 p-2.5 bg-white/20 backdrop-blur rounded-xl hover:bg-white/30 transition-colors z-30"
            >
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          )}

          {/* Step Indicator */}
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`w-2.5 h-2.5 rounded-full transition-all ${s === step ? 'bg-white w-8' : s < step ? 'bg-white' : 'bg-white/30'}`}
              />
            ))}
          </div>

          <h2 className="text-4xl font-black text-white mb-2 drop-shadow-sm tracking-tight">
            {getStepTitle()}
          </h2>
          <p className="text-white/70 text-base font-bold">
            {getStepSubtitle()}
          </p>
        </div>
      </div>

      {/* Main Form Section */}
      <div
        className="flex-1 px-6 relative z-30 -mt-6"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6rem)' }}
      >
        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 p-6 relative z-20">

          {/* Step 1: Phone */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#429EBD] block text-right pr-1 mb-2">{t('phone')}</label>
                <div className="flex gap-3 items-stretch">
                  {/* Phone Number Input */}
                  <input
                    type="tel"
                    placeholder="7XXXXXXXX"
                    value={formData.phoneNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^\d]/g, '');
                      setFormData({ ...formData, phoneNumber: value });
                    }}
                    className="flex-1 h-14 bg-[#F8F9FA] rounded-2xl border border-slate-200 focus:border-[#429EBD] focus:ring-4 focus:ring-[#429EBD]/10 outline-none px-5 text-right font-bold text-lg text-slate-800 placeholder-slate-300 transition-all"
                    dir="ltr"
                  />

                  {/* Country Code Dropdown */}
                  <div className="relative flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className="h-14 w-14 bg-[#F8F9FA] rounded-2xl border border-slate-200 focus:border-[#429EBD] outline-none flex items-center justify-center transition-all"
                    >
                      {selectedCountry.flag}
                    </button>

                    {showCountryDropdown && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowCountryDropdown(false)}></div>
                        <div className="absolute top-full left-0 mt-2 w-80 max-h-80 overflow-y-auto bg-white rounded-2xl border border-slate-100 shadow-2xl z-[60]">
                          <div className="p-2">
                            {countryCodes.map((country) => (
                              <button
                                key={country.code}
                                type="button"
                                onClick={() => {
                                  setSelectedCountry(country);
                                  setShowCountryDropdown(false);
                                }}
                                className={`w-full text-right px-4 py-3 rounded-xl flex items-center gap-3 hover:bg-[#429EBD]/5 transition-colors ${selectedCountry.code === country.code ? 'bg-[#429EBD]/10 border border-[#429EBD]/20' : ''}`}
                              >
                                <span className="text-2xl leading-none">{country.flag}</span>
                                <div className="flex-1 text-right">
                                  <div className="font-bold text-sm text-slate-800">{country.name}</div>
                                  <div className="text-xs text-slate-400 font-medium">{country.code}</div>
                                </div>
                                {selectedCountry.code === country.code && (
                                  <svg className="w-5 h-5 text-[#429EBD] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {error && <p className="text-red-500 text-sm text-center font-bold bg-red-500/5 p-3 rounded-2xl border border-red-500/10">{error}</p>}

              <button
                onClick={handleSendOTP}
                disabled={isLoading || formData.phoneNumber.length < 7}
                className="w-full h-14 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-2xl font-black text-lg shadow-lg shadow-[#429EBD]/20 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isLoading ? t('sending') : t('sendOTP')}
                {!isLoading && <ArrowRightIcon className="w-5 h-5" />}
              </button>
            </div>
          )}

          {/* Step 2: OTP */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="text-center mb-4">
                <p className="text-slate-500 text-sm">تم إرسال الرمز إلى <b className="text-[#429EBD]" dir="ltr">{selectedCountry.flag} {selectedCountry.code}{formData.phoneNumber}</b></p>
              </div>
              <OTPInput length={6} onComplete={handleVerifyOTP} error={error} />
              <div className="text-center">
                {countdown > 0 ? (
                  <p className="text-sm text-slate-400 font-medium">إعادة الإرسال خلال <span className="text-[#429EBD]">{countdown}s</span></p>
                ) : (
                  <button onClick={handleSendOTP} className="text-[#429EBD] font-bold text-sm hover:underline">
                    إعادة إرسال الرمز
                  </button>
                )}
              </div>
              {error && <p className="text-red-500 text-sm text-center font-bold bg-red-500/5 p-3 rounded-2xl border border-red-500/10">{error}</p>}
            </div>
          )}

          {/* Step 3: Account Type */}
          {step === 3 && (
            <div className="space-y-6">
              <AccountTypeSelector selectedType={formData.accountType} onSelect={handleAccountTypeSelect} />
              <button onClick={handleContinueAfterAccountType} className="w-full h-14 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-2xl font-black text-lg shadow-lg shadow-[#429EBD]/20 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3">
                المتابعة <ArrowRightIcon className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Step 4: Combined Data Entry (If Owner) OR Personal Info (If Customer) */}
          {step === 4 && (
            <div className="space-y-4">

              {/* Common Fields: Name & Password */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#429EBD] block pr-1">{t('fullName')}</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-5 border border-slate-200 focus:border-[#429EBD] outline-none font-bold text-slate-800 transition-all" placeholder={t('fullNamePlaceholder')} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#429EBD] block pr-1">{t('password')}</label>
                    <input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-5 border border-slate-200 focus:border-[#429EBD] outline-none font-bold text-slate-800 transition-all" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#429EBD] block pr-1">{t('confirmPassword')}</label>
                    <input type="password" value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-5 border border-slate-200 focus:border-[#429EBD] outline-none font-bold text-slate-800 transition-all" placeholder="••••••••" />
                  </div>
                </div>
              </div>

              {/* Owner Specific Fields - Merged Here */}
              {formData.accountType === ACCOUNT_TYPES.SUPERMARKET_OWNER && (
                <>
                  <div className="h-px bg-slate-100 my-4"></div>
                  <h3 className="font-bold text-[#429EBD] mb-2">بيانات المتجر</h3>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-500 block pr-1">اسم المتجر *</label>
                    <input type="text" value={formData.storeName} onChange={e => setFormData({ ...formData, storeName: e.target.value })} className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-5 border border-slate-200 focus:border-[#429EBD] outline-none font-bold text-slate-800 transition-all" placeholder="مثال: سوبر ماركت النجاح" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-500 block pr-1">المحافظة *</label>
                    <div className="relative">
                      <select value={formData.governorateId} onChange={e => setFormData({ ...formData, governorateId: e.target.value })} disabled={isLoadingGovernorates} className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-5 border border-slate-200 focus:border-[#429EBD] outline-none font-bold text-slate-800 transition-all appearance-none">
                        <option value="">{isLoadingGovernorates ? 'جاري التحميل...' : 'اختر المحافظة'}</option>
                        {governorates.map(g => <option key={g.id} value={g.id}>{g.name_ar}</option>)}
                      </select>
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-500 block pr-1">نوع النشاط (اختياري)</label>
                    <div className="flex flex-wrap gap-2">
                      {BUSINESS_TYPES.map(type => (
                        <button key={type.id} onClick={() => setFormData({ ...formData, businessType: type.id })} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${formData.businessType === type.id ? 'bg-[#429EBD] text-white' : 'bg-slate-100 text-slate-400'}`}>
                          {type.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3 pt-2">
                    <label className="text-sm font-bold text-slate-500 block pr-1">الموقع *</label>
                    <button onClick={getCurrentLocation} disabled={isGettingLocation} className={`w-full h-14 rounded-2xl font-bold border-2 transition-all flex items-center justify-center gap-2 ${formData.location ? 'bg-green-500/5 border-green-500/20 text-green-500' : 'bg-transparent border-[#429EBD]/20 text-[#429EBD]'}`}>
                      {isGettingLocation ? 'جاري تحديد الموقع...' : formData.location ? 'تم تحديد الموقع بنجاح ✓' : '📍 تحديد الموقع تلقائياً'}
                    </button>
                    <div className="text-center text-xs text-slate-300">أو</div>
                    <input type="text" value={formData.manualAddress} onChange={e => setFormData({ ...formData, manualAddress: e.target.value })} className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-5 border border-slate-200 focus:border-[#429EBD] outline-none font-bold text-slate-800 transition-all" placeholder="أدخل العنوان يدوياً" />
                  </div>

                  {error && <p className="text-red-500 text-sm mt-2 text-center bg-red-500/5 p-3 rounded-2xl border border-red-500/10">{error}</p>}

                  <button onClick={handleRegister} className="w-full h-14 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-2xl font-black shadow-lg shadow-[#429EBD]/20 active:scale-[0.98] transition-all mt-4">
                    {isLoading ? t('creating') : 'إنشاء الحساب وبدء العمل'}
                  </button>
                </>
              )}

              {/* For Customers, show Next button */}
              {formData.accountType !== ACCOUNT_TYPES.SUPERMARKET_OWNER && (
                <>
                  {error && <p className="text-red-500 text-sm text-center bg-red-500/5 p-3 rounded-2xl border border-red-500/10">{error}</p>}
                  <button onClick={() => setStep(5)} className="w-full h-14 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-2xl font-black shadow-lg shadow-[#429EBD]/20 active:scale-[0.98] transition-all mt-4">
                    {t('next')}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Step 5: Location (Customer Only) */}
          {step === 5 && formData.accountType === ACCOUNT_TYPES.CUSTOMER && (
            <div className="space-y-6 text-center">
              <div className="w-24 h-24 bg-[#429EBD]/5 rounded-full flex items-center justify-center mx-auto text-[#429EBD] mb-4">
                <LocationIcon className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-black text-slate-800">{t('setLocation')}</h3>
              <p className="text-slate-400 text-sm">{t('betterService')}</p>

              {formData.location ? (
                <div className="p-4 bg-green-500/5 text-green-500 rounded-2xl font-bold border border-green-500/10">
                  ✓ تم تحديد الموقع
                </div>
              ) : (
                <button onClick={getCurrentLocation} disabled={isGettingLocation} className="w-full h-14 bg-transparent border-2 border-[#429EBD]/20 text-[#429EBD] rounded-2xl font-bold hover:bg-[#429EBD]/5 transition-all duration-300">
                  {isGettingLocation ? 'جاري التحديد...' : 'تحديد موقعي الحالي'}
                </button>
              )}
              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button onClick={() => { setFormData({ ...formData, location: null }); handleRegister(); }} className="flex-1 h-14 rounded-2xl text-slate-400 font-bold hover:bg-slate-50 transition-colors border border-slate-200">{t('skipLocation')}</button>
                <button onClick={handleRegister} className="flex-[2] h-14 bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-2xl font-black shadow-lg hover:shadow-xl transition-all">
                  {isLoading ? t('creating') : t('createAccount')}
                </button>
              </div>
            </div>
          )}

        </div>

        {step === 1 && !showCountryDropdown && (
          <p className="text-center mt-8 text-slate-400 font-medium relative z-20">
            {t('haveAccount')} <Link to="/login" className="text-[#429EBD] font-bold hover:underline">{t('login')}</Link>
          </p>
        )}
      </div>

      {/* Backend IP Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-md">
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl border border-slate-100">
            <h2 className="text-xl font-black text-[#429EBD] mb-6 text-right">إعدادات الاتصال</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-500 mb-2 text-right">عنوان IP للخادم</label>
                <input
                  type="text"
                  value={backendIP}
                  onChange={(e) => setBackendIP(e.target.value)}
                  className="w-full h-14 bg-[#F8F9FA] rounded-2xl px-4 text-center font-bold text-[#429EBD] outline-none border-2 border-transparent focus:border-[#429EBD]"
                  placeholder="192.168.x.x"
                />
              </div>
              <button
                onClick={() => {
                  localStorage.setItem('backend_ip', backendIP);
                  setShowSettings(false);
                  window.location.reload();
                }}
                className="w-full h-14 bg-[#429EBD] text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all"
              >
                حفظ وإعادة التشغيل
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="w-full h-14 bg-transparent border border-slate-200 text-slate-400 rounded-2xl font-bold active:scale-95 transition-all"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
