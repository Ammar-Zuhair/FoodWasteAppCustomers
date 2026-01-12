/**
 * Skeleton Component
 * مكون التحميل السلس
 */
export default function Skeleton({
    variant = 'text',
    width,
    height,
    rounded = 'md',
    animate = true,
    className = '',
}) {
    const variants = {
        text: 'h-4 w-full',
        title: 'h-6 w-3/4',
        avatar: 'h-12 w-12 rounded-full',
        thumbnail: 'h-20 w-20 rounded-xl',
        card: 'h-32 w-full rounded-xl',
        button: 'h-11 w-24 rounded-xl',
        circle: 'rounded-full',
        rect: '',
    };

    const roundeds = {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
        xl: 'rounded-xl',
        full: 'rounded-full',
    };

    const baseClasses = 'bg-slate-200 dark:bg-slate-700';
    const animationClass = animate ? 'animate-pulse' : '';

    const customStyle = {};
    if (width) customStyle.width = typeof width === 'number' ? `${width}px` : width;
    if (height) customStyle.height = typeof height === 'number' ? `${height}px` : height;

    return (
        <div
            className={`
        ${baseClasses}
        ${variants[variant]}
        ${roundeds[rounded]}
        ${animationClass}
        ${className}
      `}
            style={customStyle}
        />
    );
}

/**
 * SkeletonGroup - Multiple skeletons
 */
export function SkeletonGroup({ count = 3, gap = 2, children }) {
    return (
        <div className={`space-y-${gap}`}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i}>{children}</div>
            ))}
        </div>
    );
}

/**
 * ProductSkeleton - Product card loading
 */
export function ProductSkeleton() {
    return (
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 space-y-3">
            <Skeleton variant="thumbnail" width="100%" height={120} rounded="xl" />
            <Skeleton variant="title" />
            <Skeleton variant="text" width="60%" />
            <div className="flex justify-between items-center">
                <Skeleton variant="button" width={80} />
                <Skeleton variant="text" width={60} />
            </div>
        </div>
    );
}
