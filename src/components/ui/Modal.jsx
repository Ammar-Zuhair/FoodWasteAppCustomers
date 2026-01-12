import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Modal Component
 * مكون النافذة المنبثقة
 */
export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    size = 'md',
    ownerMode = false,
    showCloseButton = true,
    closeOnOverlayClick = true,
}) {
    const modalRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizes = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        full: 'max-w-[calc(100%-2rem)]',
    };

    const headerBg = ownerMode
        ? 'bg-gradient-to-r from-[#429EBD] to-[#2D8BA6]'
        : 'bg-gradient-to-r from-[#429EBD] to-[#2D8BA6]';

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={closeOnOverlayClick ? onClose : undefined}
            />

            {/* Modal */}
            <div
                ref={modalRef}
                className={`
          relative w-full ${sizes[size]} 
          bg-white dark:bg-slate-900 
          rounded-2xl shadow-2xl overflow-hidden
          animate-in fade-in zoom-in-95 duration-200
        `}
            >
                {/* Header */}
                {title && (
                    <div className={`${headerBg} px-6 py-4 text-white`}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold">{title}</h2>
                            {showCloseButton && (
                                <button
                                    onClick={onClose}
                                    className="p-1 rounded-full hover:bg-white/20 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Content */}
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
}
