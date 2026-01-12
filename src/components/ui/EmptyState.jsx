import Button from './Button';

/**
 * EmptyState Component
 * مكون حالة الفراغ
 */
export default function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    actionLabel,
    onAction,
    ownerMode = false,
    size = 'md',
    className = '',
}) {
    const sizes = {
        sm: {
            icon: 'w-12 h-12',
            iconBg: 'w-20 h-20',
            title: 'text-base',
            desc: 'text-sm',
        },
        md: {
            icon: 'w-16 h-16',
            iconBg: 'w-28 h-28',
            title: 'text-lg',
            desc: 'text-base',
        },
        lg: {
            icon: 'w-20 h-20',
            iconBg: 'w-32 h-32',
            title: 'text-xl',
            desc: 'text-base',
        },
    };

    const style = sizes[size];
    const iconColor = ownerMode ? 'text-[#2D8BA6]' : 'text-[#429EBD]';
    const iconBgColor = ownerMode ? 'bg-[#2D8BA6]/10' : 'bg-[#429EBD]/10';

    const defaultIcon = (
        <svg className={style.icon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
    );

    return (
        <div className={`flex flex-col items-center justify-center py-12 px-6 text-center ${className}`}>
            <div className={`${style.iconBg} ${iconBgColor} rounded-full flex items-center justify-center mb-6`}>
                {Icon ? (
                    <Icon className={`${style.icon} ${iconColor}`} />
                ) : (
                    <span className={iconColor}>{defaultIcon}</span>
                )}
            </div>

            {title && (
                <h3 className={`${style.title} font-bold text-slate-700 dark:text-white mb-2`}>
                    {title}
                </h3>
            )}

            {description && (
                <p className={`${style.desc} text-slate-500 dark:text-slate-400 max-w-sm mb-6`}>
                    {description}
                </p>
            )}

            {actionLabel && onAction && (
                <Button
                    variant="primary"
                    ownerMode={ownerMode}
                    onClick={onAction}
                >
                    {actionLabel}
                </Button>
            )}

            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}

/**
 * Preset Empty States
 */
export function NoProductsEmpty({ onAction, ownerMode }) {
    return (
        <EmptyState
            title="لا توجد منتجات بعد"
            description="ابدأ بإضافة أول منتج لمتجرك"
            actionLabel="+ إضافة منتج"
            onAction={onAction}
            ownerMode={ownerMode}
            icon={(props) => (
                <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
            )}
        />
    );
}

export function NoOffersEmpty({ onAction, ownerMode }) {
    return (
        <EmptyState
            title="لا توجد عروض نشطة"
            description="أنشئ عرضاً جديداً لجذب المزيد من العملاء"
            actionLabel="+ إنشاء عرض"
            onAction={onAction}
            ownerMode={ownerMode}
            icon={(props) => (
                <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
            )}
        />
    );
}

export function NoOrdersEmpty() {
    return (
        <EmptyState
            title="لا توجد طلبات"
            description="طلباتك ستظهر هنا"
            icon={(props) => (
                <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
            )}
        />
    );
}
