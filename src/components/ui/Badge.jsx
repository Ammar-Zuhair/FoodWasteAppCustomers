/**
 * Badge Component
 * مكون الشارة الموحد
 */
export default function Badge({
    children,
    variant = 'default',
    size = 'md',
    dot = false,
    className = '',
}) {
    const variants = {
        default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        primary: 'bg-[#429EBD]/10 text-[#429EBD]',
        owner: 'bg-[#2D8BA6]/10 text-[#2D8BA6]',
        success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        danger: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    };

    const sizes = {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-sm px-2.5 py-1',
        lg: 'text-base px-3 py-1.5',
    };

    const dotVariants = {
        default: 'bg-slate-400',
        primary: 'bg-[#429EBD]',
        owner: 'bg-[#2D8BA6]',
        success: 'bg-green-500',
        warning: 'bg-amber-500',
        danger: 'bg-red-500',
        info: 'bg-blue-500',
    };

    return (
        <span
            className={`
        inline-flex items-center gap-1.5 font-semibold rounded-full
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
        >
            {dot && (
                <span className={`w-2 h-2 rounded-full ${dotVariants[variant]}`} />
            )}
            {children}
        </span>
    );
}
