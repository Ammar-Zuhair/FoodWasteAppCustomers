import { useState } from 'react';

/**
 * Smart Product Image Component
 * Handles image loading errors and displays fallback when:
 * - Image URL is null/empty
 * - Image URL is an invalid short link (ibb.co/xxx)
 * - Image fails to load
 */
export default function ProductImage({
    src,
    alt = '',
    className = 'w-full h-full object-cover',
    fallbackText = 'HSA',
    fallbackClassName = 'text-hsa-primary/20 dark:text-[#429EBD]/10 font-black text-xl tracking-widest select-none',
    fallbackEmoji = null // e.g., '📦'
}) {
    const [hasError, setHasError] = useState(false);

    // Check if image URL is valid (not a short link without direct image path)
    const isValidImageUrl = src && (
        // Direct image URLs
        src.includes('.jpg') ||
        src.includes('.jpeg') ||
        src.includes('.png') ||
        src.includes('.webp') ||
        src.includes('.gif') ||
        // Direct ibb.co image URLs (i.ibb.co/xxx/image.jpg)
        src.includes('i.ibb.co') ||
        // Unsplash images
        src.includes('images.unsplash.com') ||
        // Other image CDNs
        src.includes('cdn.') ||
        src.includes('/images/') ||
        src.includes('/img/')
    ) && !src.match(/^https?:\/\/ibb\.co\/[a-zA-Z0-9]+$/); // Exclude short ibb.co links

    const showFallback = !src || hasError || !isValidImageUrl;

    if (showFallback) {
        return (
            <div className={`flex items-center justify-center ${className.includes('rounded') ? '' : 'rounded-xl'}`}>
                {fallbackEmoji ? (
                    <span className="text-2xl">{fallbackEmoji}</span>
                ) : (
                    <span className={fallbackClassName}>{fallbackText}</span>
                )}
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            onError={() => setHasError(true)}
            loading="lazy"
        />
    );
}
