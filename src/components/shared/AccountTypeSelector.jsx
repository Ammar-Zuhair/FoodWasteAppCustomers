import { ACCOUNT_TYPES } from '../../contexts/AuthContext';

/**
 * AccountTypeSelector Component
 * مكون اختيار نوع الحساب
 */
export default function AccountTypeSelector({
    selectedType,
    onSelect,
    className = ''
}) {
    const types = [
        {
            id: ACCOUNT_TYPES.CUSTOMER,
            title: 'مستهلك',
            description: 'تصفح العروض، اشترِ بأفضل الأسعار',
            icon: (
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
            color: 'from-[#429EBD] to-[#053F5C]',
            bgLight: 'bg-[#429EBD]/10',
            textColor: 'text-[#429EBD]',
        },
        {
            id: ACCOUNT_TYPES.SUPERMARKET_OWNER,
            title: 'صاحب سوبر ماركت',
            description: 'أدر متجرك، أضف منتجاتك وعروضك',
            icon: (
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            ),
            color: 'from-[#429EBD] to-[#2D8BA6]',
            bgLight: 'bg-[#429EBD]/10',
            textColor: 'text-[#429EBD]',
        },
    ];

    return (
        <div className={`space-y-4 ${className}`}>
            <h3 className="text-lg font-bold text-center text-[#053F5C] dark:text-white mb-6">
                اختر نوع حسابك
            </h3>

            <div className="space-y-3">
                {types.map((type) => {
                    const isSelected = selectedType === type.id;

                    return (
                        <button
                            key={type.id}
                            onClick={() => onSelect(type.id)}
                            className={`
                w-full p-5 rounded-2xl border-2 text-right transition-all duration-300
                flex items-center gap-4
                ${isSelected
                                    ? `border-transparent bg-gradient-to-r ${type.color} text-white shadow-lg scale-[1.02]`
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                                }
              `}
                        >
                            <div className={`
                flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center
                ${isSelected ? 'bg-white/20' : type.bgLight}
              `}>
                                <span className={isSelected ? 'text-white' : type.textColor}>
                                    {type.icon}
                                </span>
                            </div>

                            <div className="flex-1">
                                <h4 className={`font-bold text-lg ${isSelected ? 'text-white' : 'text-slate-700 dark:text-white'}`}>
                                    {type.title}
                                </h4>
                                <p className={`text-sm ${isSelected ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                    {type.description}
                                </p>
                            </div>

                            {isSelected && (
                                <div className="flex-shrink-0">
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <p className="text-center text-sm text-slate-400 dark:text-slate-500 mt-4">
                يمكنك تغيير نوع الحساب لاحقاً من الإعدادات
            </p>
        </div>
    );
}
