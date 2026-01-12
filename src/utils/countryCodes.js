/**
 * قائمة رموز الدول للهواتف
 */
export const countryCodes = [
  { code: '+967', name: 'اليمن', flag: '🇾🇪' },
  { code: '+966', name: 'السعودية', flag: '🇸🇦' },
  { code: '+971', name: 'الإمارات', flag: '🇦🇪' },
  { code: '+965', name: 'الكويت', flag: '🇰🇼' },
  { code: '+974', name: 'قطر', flag: '🇶🇦' },
  { code: '+973', name: 'البحرين', flag: '🇧🇭' },
  { code: '+968', name: 'عمان', flag: '🇴🇲' },
  { code: '+961', name: 'لبنان', flag: '🇱🇧' },
  { code: '+962', name: 'الأردن', flag: '🇯🇴' },
  { code: '+963', name: 'سوريا', flag: '🇸🇾' },
  { code: '+964', name: 'العراق', flag: '🇮🇶' },
  { code: '+20', name: 'مصر', flag: '🇪🇬' },
  { code: '+212', name: 'المغرب', flag: '🇲🇦' },
  { code: '+213', name: 'الجزائر', flag: '🇩🇿' },
  { code: '+216', name: 'تونس', flag: '🇹🇳' },
  { code: '+218', name: 'ليبيا', flag: '🇱🇾' },
  { code: '+249', name: 'السودان', flag: '🇸🇩' },
  { code: '+1', name: 'الولايات المتحدة', flag: '🇺🇸' },
  { code: '+44', name: 'المملكة المتحدة', flag: '🇬🇧' },
  { code: '+33', name: 'فرنسا', flag: '🇫🇷' },
  { code: '+49', name: 'ألمانيا', flag: '🇩🇪' },
  { code: '+39', name: 'إيطاليا', flag: '🇮🇹' },
  { code: '+34', name: 'إسبانيا', flag: '🇪🇸' },
  { code: '+90', name: 'تركيا', flag: '🇹🇷' },
  { code: '+98', name: 'إيران', flag: '🇮🇷' },
  { code: '+92', name: 'باكستان', flag: '🇵🇰' },
  { code: '+91', name: 'الهند', flag: '🇮🇳' },
  { code: '+86', name: 'الصين', flag: '🇨🇳' },
  { code: '+81', name: 'اليابان', flag: '🇯🇵' },
  { code: '+82', name: 'كوريا الجنوبية', flag: '🇰🇷' },
  { code: '+65', name: 'سنغافورة', flag: '🇸🇬' },
  { code: '+60', name: 'ماليزيا', flag: '🇲🇾' },
  { code: '+62', name: 'إندونيسيا', flag: '🇮🇩' },
  { code: '+27', name: 'جنوب أفريقيا', flag: '🇿🇦' },
  { code: '+55', name: 'البرازيل', flag: '🇧🇷' },
  { code: '+52', name: 'المكسيك', flag: '🇲🇽' },
  { code: '+7', name: 'روسيا', flag: '🇷🇺' },
];

/**
 * الحصول على رمز الدولة الافتراضي (اليمن)
 */
export const getDefaultCountryCode = () => {
  return countryCodes[0]; // اليمن
};

/**
 * البحث عن رمز الدولة
 */
export const findCountryByCode = (code) => {
  return countryCodes.find(country => country.code === code) || getDefaultCountryCode();
};

