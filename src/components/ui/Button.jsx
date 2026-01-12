import { forwardRef } from 'react';

/**
 * Unified Button Component
 * مكون الزر الموحد
 */
const Button = forwardRef(({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    fullWidth = false,
    icon: Icon,
    iconPosition = 'left',
    ownerMode = false,
    className = '',
    ...props
}, ref) => {
    const baseClasses = 'inline-flex items-center justify-center font-bold transition-all duration-300 rounded-xl focus:outline-none focus:ring-4 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed';

    const variants = {
        primary: ownerMode
            ? 'bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white shadow-lg hover:shadow-xl focus:ring-[#429EBD]/20'
            : 'bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white shadow-lg hover:shadow-xl focus:ring-[#429EBD]/20',
        secondary: 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 focus:ring-slate-200/50',
        danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-200',
        ghost: 'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:ring-slate-200/50',
        outline: ownerMode
            ? 'bg-transparent border-2 border-[#429EBD] text-[#429EBD] hover:bg-[#429EBD] hover:text-white focus:ring-[#429EBD]/20'
            : 'bg-transparent border-2 border-[#429EBD] text-[#429EBD] hover:bg-[#429EBD] hover:text-white focus:ring-[#429EBD]/20',
    };

    const sizes = {
        sm: 'h-9 px-3 text-sm gap-1.5',
        md: 'h-11 px-4 text-base gap-2',
        lg: 'h-14 px-6 text-lg gap-3',
    };

    const widthClass = fullWidth ? 'w-full' : '';

    return (
        <button
            ref={ref}
            disabled={disabled || isLoading}
            className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
            {...props}
        >
            {isLoading ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
            ) : (
                <>
                    {Icon && iconPosition === 'left' && <Icon className="w-5 h-5" />}
                    {children}
                    {Icon && iconPosition === 'right' && <Icon className="w-5 h-5" />}
                </>
            )}
        </button>
    );
});

Button.displayName = 'Button';

export default Button;
