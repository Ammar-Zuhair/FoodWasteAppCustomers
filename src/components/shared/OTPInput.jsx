import { useState, useRef, useEffect } from 'react';

export default function OTPInput({ length = 6, onComplete, error }) {
  const [otp, setOtp] = useState(Array(length).fill(''));
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // الانتقال للحقل التالي
    if (value && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // التحقق من اكتمال الرمز
    if (newOtp.every(digit => digit !== '')) {
      onComplete(newOtp.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, length);
    if (/^\d+$/.test(pastedData)) {
      const newOtp = pastedData.split('').concat(Array(length - pastedData.length).fill(''));
      setOtp(newOtp);
      if (pastedData.length === length) {
        onComplete(pastedData);
      } else {
        inputRefs.current[pastedData.length]?.focus();
      }
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-center gap-3 mb-4">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold rounded-xl border-2 transition-all duration-200 ${error
                ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600'
                : digit
                  ? 'border-[#429EBD] bg-[#429EBD]/10 dark:bg-[#429EBD]/20 text-[#053F5C] dark:text-white'
                  : 'border-[#429EBD]/40 bg-white dark:bg-slate-800 text-[#053F5C] dark:text-white'
              } focus:outline-none focus:ring-2 focus:ring-[#429EBD]/30 focus:border-[#429EBD]`}
          />
        ))}
      </div>
      {error && (
        <p className="text-sm text-red-500 text-center font-medium">{error}</p>
      )}
    </div>
  );
}


