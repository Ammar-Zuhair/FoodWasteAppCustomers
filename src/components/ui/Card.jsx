/**
 * Card Component
 * مكون البطاقة الموحد
 */
export default function Card({
    children,
    title,
    subtitle,
    icon: Icon,
    action,
    padding = 'md',
    ownerMode = false,
    className = '',
    ...props
}) {
    const paddings = {
        none: '',
        sm: 'p-3',
        md: 'p-5',
        lg: 'p-6',
    };

    const borderColor = ownerMode
        ? 'border-[#429EBD]/20'
        : 'border-slate-100 dark:border-slate-800';

    return (
        <div
            className={`
        bg-white dark:bg-slate-900 rounded-2xl 
        shadow-lg shadow-slate-200/50 dark:shadow-none 
        border ${borderColor}
        transition-colors
        ${paddings[padding]}
        ${className}
      `}
            {...props}
        >
            {(title || subtitle || Icon || action) && (
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        {Icon && (
                            <div className={`p-2 rounded-xl ${ownerMode ? 'bg-[#429EBD]/10 text-[#429EBD]' : 'bg-[#429EBD]/10 text-[#429EBD]'}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                        )}
                        <div className="text-right">
                            {title && (
                                <h3 className={`font-bold ${ownerMode ? 'text-[#429EBD]' : 'text-[#053F5C] dark:text-white'}`}>
                                    {title}
                                </h3>
                            )}
                            {subtitle && (
                                <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
                            )}
                        </div>
                    </div>
                    {action && <div>{action}</div>}
                </div>
            )}
            {children}
        </div>
    );
}
