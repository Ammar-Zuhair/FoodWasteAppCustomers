import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { HomeIcon, OffersIcon, ScannerIcon, RecipesIcon } from '../icons/Icons';
import { useState, useEffect, useMemo, memo } from 'react';

const BottomNav = memo(() => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  const PATHS = ['/home', '/recipes', '/scanner', '/offers'];

  const [activeIndex, setActiveIndex] = useState(() => {
    const index = PATHS.findIndex(path => location.pathname.startsWith(path));
    return index !== -1 ? index : 0;
  });

  const navItems = useMemo(() => [
    { Icon: HomeIcon, label: t('home'), path: '/home' },
    { Icon: RecipesIcon, label: t('recipes'), path: '/recipes' },
    { Icon: ScannerIcon, label: t('scanner'), path: '/scanner' },
    { Icon: OffersIcon, label: t('supermarkets'), path: '/offers' },
  ], [t]);

  useEffect(() => {
    const index = navItems.findIndex(item => location.pathname.startsWith(item.path));
    if (index !== -1) {
      setActiveIndex(index);
    }
  }, [location.pathname, navItems]);

  // Fixed padding for Android navigation bar
  const paddingBottomStyle = { paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        ...paddingBottomStyle,
        background: 'linear-gradient(135deg, #429EBD 0%, #2D8BA6 100%)',
        boxShadow: '0 -10px 40px rgba(66, 158, 189, 0.25)'
      }}
    >
      <div className="flex items-center justify-around h-16 relative">
        {navItems.map((item, index) => {
          const isActive = index === activeIndex;
          const Icon = item.Icon;

          return (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              className="flex-1 flex flex-col items-center justify-center py-2 group focus:outline-none relative"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {/* Icon Container */}
              <div
                className={`flex items-center justify-center rounded-full transition-all duration-300 ${isActive
                    ? 'bg-white w-14 h-14 -mt-6 shadow-xl shadow-white/30'
                    : 'bg-white/15 w-10 h-10 hover:bg-white/25'
                  }`}
                style={{
                  transform: isActive ? 'translateY(-4px) scale(1)' : 'translateY(0) scale(0.95)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                <Icon
                  className={`transition-all duration-300 ${isActive
                      ? 'w-7 h-7 text-[#429EBD]'
                      : 'w-5 h-5 text-white/80'
                    }`}
                  active={isActive}
                />
              </div>

              {/* Label */}
              <span
                className={`text-[10px] font-black transition-all duration-300 ${isActive
                    ? 'text-white mt-1.5 opacity-100'
                    : 'text-white/70 mt-1 opacity-80'
                  }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

export default BottomNav;
