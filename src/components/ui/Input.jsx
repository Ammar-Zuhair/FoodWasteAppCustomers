import { forwardRef } from 'react';

/**
 * Unified Input Component
 * مكون حقل الإدخال الموحد
 */
const Input = forwardRef(({
    label,
    error,
    helperText,
    icon: Icon,
    iconPosition = 'left',
    ownerMode = false,
    className = '',
    ...props
}, ref) => {
    const focusColor = ownerMode ? '#429EBD' : '#429EBD';
    const focusRing = ownerMode ? 'focus:ring-[#429EBD]/10' : 'focus:ring-[#429EBD]/10';
    const focusBorder = ownerMode ? 'focus:border-[#429EBD]' : 'focus:border-[#429EBD]';
    const labelColor = ownerMode ? 'text-[#429EBD]' : 'text-[#053F5C] dark:text-slate-300';

    return (
        <div className="space-y-1.5">
            {label && (
                <label className={`text-sm font-bold block text-right pr-1 ${labelColor}`}>
                    {label}
                </label>
            )}
            <div className="relative">
                {Icon && iconPosition === 'left' && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <Icon className="w-5 h-5" />
                    </div>
                )}
                <input
                    ref={ref}
                    className={`
            w-full h-12 bg-slate-50 dark:bg-slate-800 rounded-xl 
            border border-slate-200 dark:border-slate-700 
            ${focusBorder} focus:bg-white dark:focus:bg-slate-700 
            focus:ring-4 ${focusRing} outline-none 
            px-4 ${Icon && iconPosition === 'left' ? 'pl-11' : ''} ${Icon && iconPosition === 'right' ? 'pr-11' : ''}
            text-right font-medium text-base text-slate-700 dark:text-white 
            transition-all placeholder:text-slate-400
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}
            ${className}
          `}
                    {...props}
                />
                {Icon && iconPosition === 'right' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <Icon className="w-5 h-5" />
                    </div>
                )}
            </div>
            {error && (
                <p className="text-sm text-red-500 text-right pr-1">{error}</p>
            )}
            {helperText && !error && (
                <p className="text-sm text-slate-400 text-right pr-1">{helperText}</p>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
