import { useNavigate } from 'react-router-dom';
import { LocationIcon, StarIcon } from '../icons/Icons';
import { useLanguage } from '../../contexts/LanguageContext';

// تدرجات خفيفة قريبة من اللون الأساسي
const subtleAccents = [
    { border: '#429EBD', bg: 'rgba(66, 158, 189, 0.04)', accent: 'rgba(66, 158, 189, 0.08)' },
    { border: '#0D9488', bg: 'rgba(13, 148, 136, 0.04)', accent: 'rgba(13, 148, 136, 0.08)' },
    { border: '#0891B2', bg: 'rgba(8, 145, 178, 0.04)', accent: 'rgba(8, 145, 178, 0.08)' },
    { border: '#2D8BA6', bg: 'rgba(45, 139, 166, 0.04)', accent: 'rgba(45, 139, 166, 0.08)' },
];

export default function MarketCard({ market, index = 0 }) {
    const { t } = useLanguage();
    const navigate = useNavigate();

    // اختيار تدرج خفيف
    const accentIndex = (market.id || index) % subtleAccents.length;
    const accent = subtleAccents[accentIndex];

    return (
        <div
            onClick={() => navigate(`/market/${market.id}`)}
            className="group relative w-full bg-white rounded-[2rem] p-5 flex gap-5 items-center cursor-pointer overflow-hidden transition-all duration-500 hover:shadow-2xl active:scale-[0.97]"
            style={{
                border: `1px solid ${accent.border}20`,
                boxShadow: `0 4px 20px rgba(66, 158, 189, 0.08), 0 1px 3px rgba(0,0,0,0.05)`,
                background: `linear-gradient(135deg, white 0%, ${accent.bg} 100%)`,
                animationDelay: `${index * 100}ms`,
                animation: 'slideInUp 0.5s ease-out forwards',
            }}
        >
            {/* Subtle decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-30"
                    style={{ background: `radial-gradient(circle, ${accent.accent} 0%, transparent 70%)` }}></div>
                <div className="absolute -bottom-8 -left-8 w-24 h-24 rounded-full opacity-20"
                    style={{ background: `radial-gradient(circle, ${accent.accent} 0%, transparent 70%)` }}></div>
                {/* Shimmer Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
            </div>

            {/* Market Info */}
            <div className="flex-1 min-w-0 text-right relative z-10">
                {/* Title & Rating */}
                <div className="flex items-center justify-between mb-3 gap-3">
                    {/* Rating Badge */}
                    <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-orange-400 px-3 py-1.5 rounded-xl shadow-md shadow-amber-200/50 transform group-hover:scale-105 transition-transform duration-300">
                        <StarIcon className="w-3.5 h-3.5 text-white" />
                        <span className="text-xs font-black text-white">{market.rating}</span>
                    </div>

                    {/* Market Name */}
                    <h3 className="text-lg font-black text-slate-800 truncate group-hover:text-[#429EBD] transition-colors duration-300">
                        {market.name}
                    </h3>
                </div>

                {/* Location & Distance */}
                <div className="flex items-center gap-2 justify-end text-slate-400 text-xs font-bold mb-3">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors duration-300"
                        style={{ background: accent.accent }}>
                        <span className="truncate max-w-[100px] text-slate-500">{market.address}</span>
                        <LocationIcon className="w-4 h-4" style={{ color: accent.border }} />
                    </div>
                    <div className="h-4 w-px bg-slate-200"></div>
                    <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl"
                        style={{ background: accent.accent }}>
                        <span className="font-black" style={{ color: accent.border }}>{market.distance}</span>
                    </div>
                </div>

                {/* Offers Count Badge */}
                {market.offers_count > 0 && (
                    <div className="flex justify-end">
                        <span className="relative text-[11px] font-black px-4 py-1.5 rounded-full flex items-center gap-1.5 overflow-hidden text-white"
                            style={{
                                background: `linear-gradient(135deg, ${accent.border}, ${accent.border}cc)`,
                                boxShadow: `0 4px 15px ${accent.border}30`
                            }}>
                            <span className="absolute inset-0 rounded-full bg-white/20 animate-ping opacity-50"></span>
                            <svg className="w-3.5 h-3.5 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="relative z-10">{market.offers_count} عرض متاح</span>
                        </span>
                    </div>
                )}
            </div>

            {/* Market Avatar */}
            <div className="relative flex-shrink-0">
                {/* Glow Ring */}
                <div className="absolute -inset-1 rounded-2xl blur-md opacity-40 group-hover:opacity-60 transition-opacity duration-300 animate-pulse"
                    style={{ background: `linear-gradient(135deg, ${accent.border}, ${accent.border}80)` }}></div>

                {/* Avatar */}
                <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl overflow-hidden transform group-hover:scale-105 group-hover:rotate-2 transition-all duration-500"
                    style={{ background: `linear-gradient(135deg, ${accent.border}, ${accent.border}cc)` }}>
                    {/* Inner Glow */}
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/20"></div>

                    {/* Letter */}
                    <span className="relative z-10 font-black text-3xl uppercase text-white drop-shadow-lg">
                        {market.name.charAt(0)}
                    </span>

                    {/* Decorative Circle */}
                    <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-white/15 rounded-full"></div>
                </div>
            </div>

            {/* Arrow Indicator */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0">
                <div className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: accent.accent }}>
                    <svg className="w-4 h-4 rtl:rotate-180" style={{ color: accent.border }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                    </svg>
                </div>
            </div>
        </div>
    );
}
