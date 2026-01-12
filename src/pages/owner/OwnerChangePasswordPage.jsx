import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import api from '../../services/api';

// SVG Icons
const Icons = {
    back: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
    ),
    lock: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
    ),
    eye: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
    ),
    eyeOff: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        </svg>
    ),
    shield: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
    ),
    check: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    ),
    x: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
};

const OwnerChangePasswordPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [validation, setValidation] = useState({
        minLength: false,
        hasNumber: false,
        hasLetter: false,
        passwordsMatch: false,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Validate password requirements
        if (name === 'newPassword') {
            setValidation(prev => ({
                ...prev,
                minLength: value.length >= 8,
                hasNumber: /\d/.test(value),
                hasLetter: /[a-zA-Z]/.test(value),
                passwordsMatch: value === formData.confirmPassword,
            }));
        }

        if (name === 'confirmPassword') {
            setValidation(prev => ({
                ...prev,
                passwordsMatch: value === formData.newPassword,
            }));
        }
    };

    const togglePassword = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        // Validate
        if (!formData.currentPassword) {
            setMessage({ type: 'error', text: 'يرجى إدخال كلمة المرور الحالية' });
            return;
        }

        if (!validation.minLength || !validation.hasNumber || !validation.hasLetter) {
            setMessage({ type: 'error', text: 'كلمة المرور الجديدة لا تستوفي المتطلبات' });
            return;
        }

        if (!validation.passwordsMatch) {
            setMessage({ type: 'error', text: 'كلمتا المرور غير متطابقتين' });
            return;
        }

        setLoading(true);

        try {
            await api.put('/auth/change-password', {
                current_password: formData.currentPassword,
                new_password: formData.newPassword,
            });

            setMessage({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح!' });
            setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });

            // Navigate back after success
            setTimeout(() => navigate('/owner/settings'), 2000);
        } catch (error) {
            console.error('Error changing password:', error);
            if (error.response?.status === 401) {
                setMessage({ type: 'error', text: 'كلمة المرور الحالية غير صحيحة' });
            } else {
                setMessage({ type: 'error', text: 'حدث خطأ. حاول مرة أخرى.' });
            }
        } finally {
            setLoading(false);
        }
    };

    const PasswordField = ({ icon, label, name, value, showPassword, onToggle }) => (
        <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <span className="text-[#429EBD]">{icon}</span>
                {label}
            </label>
            <div className="relative">
                <input
                    type={showPassword ? 'text' : 'password'}
                    name={name}
                    value={value}
                    onChange={handleChange}
                    className="w-full px-4 py-3 pl-12 rounded-xl border-2 border-[#429EBD]/30 
                        bg-white dark:bg-slate-900 text-slate-800 dark:text-white
                        focus:border-[#429EBD] focus:ring-2 focus:ring-[#429EBD]/20 transition-all duration-200"
                    dir="ltr"
                    placeholder="••••••••"
                />
                <button
                    type="button"
                    onClick={onToggle}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#429EBD] transition-colors"
                >
                    {showPassword ? Icons.eyeOff : Icons.eye}
                </button>
            </div>
        </div>
    );

    const RequirementItem = ({ met, text }) => (
        <div className={`flex items-center gap-2 text-sm ${met ? 'text-green-600' : 'text-slate-400'}`}>
            {met ? (
                <span className="text-green-500">{Icons.check}</span>
            ) : (
                <span className="text-slate-300">{Icons.x}</span>
            )}
            {text}
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
            {/* Header */}
            <div
                className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 pb-6 rounded-b-[2rem] shadow-xl"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 20px) + 1rem)' }}
            >
                <div className="flex items-center justify-between mb-4">
                    <button
                        onClick={() => navigate('/owner/settings')}
                        className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                    >
                        {Icons.back}
                    </button>
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        {Icons.lock}
                        تغيير كلمة المرور
                    </h1>
                    <div className="w-10" /> {/* Spacer */}
                </div>
                <p className="text-white/80 text-sm text-center">حافظ على أمان حسابك</p>
            </div>

            {/* Content */}
            <div className="px-5 py-6 -mt-4">
                {/* Security Icon */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex justify-center -mt-10 mb-6"
                >
                    <div className="w-20 h-20 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-3xl flex items-center justify-center text-white shadow-lg border-4 border-white dark:border-slate-800">
                        {Icons.shield}
                    </div>
                </motion.div>

                {/* Message */}
                {message.text && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`mb-4 p-4 rounded-xl text-center font-medium ${message.type === 'success'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}
                    >
                        {message.text}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Current Password */}
                    <Card ownerMode className="space-y-4">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                            <span className="text-[#429EBD]">{Icons.lock}</span>
                            كلمة المرور الحالية
                        </h3>
                        <PasswordField
                            icon={Icons.lock}
                            label="أدخل كلمة المرور الحالية"
                            name="currentPassword"
                            value={formData.currentPassword}
                            showPassword={showPasswords.current}
                            onToggle={() => togglePassword('current')}
                        />
                    </Card>

                    {/* New Password */}
                    <Card ownerMode className="space-y-4">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                            <span className="text-[#429EBD]">{Icons.shield}</span>
                            كلمة المرور الجديدة
                        </h3>
                        <PasswordField
                            icon={Icons.lock}
                            label="كلمة المرور الجديدة"
                            name="newPassword"
                            value={formData.newPassword}
                            showPassword={showPasswords.new}
                            onToggle={() => togglePassword('new')}
                        />
                        <PasswordField
                            icon={Icons.lock}
                            label="تأكيد كلمة المرور الجديدة"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            showPassword={showPasswords.confirm}
                            onToggle={() => togglePassword('confirm')}
                        />

                        {/* Password Requirements */}
                        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">متطلبات كلمة المرور:</p>
                            <RequirementItem met={validation.minLength} text="8 أحرف على الأقل" />
                            <RequirementItem met={validation.hasLetter} text="تحتوي على حروف" />
                            <RequirementItem met={validation.hasNumber} text="تحتوي على أرقام" />
                            <RequirementItem met={validation.passwordsMatch} text="تطابق كلمتي المرور" />
                        </div>
                    </Card>

                    {/* Submit Button */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Button
                            type="submit"
                            variant="owner"
                            className="w-full py-4 text-lg font-bold flex items-center justify-center gap-2"
                            disabled={loading || !validation.minLength || !validation.hasNumber || !validation.hasLetter || !validation.passwordsMatch}
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    {Icons.check}
                                    تغيير كلمة المرور
                                </>
                            )}
                        </Button>
                    </motion.div>
                </form>

                {/* Bottom Padding */}
                <div className="h-8" />
            </div>
        </div>
    );
};

export default OwnerChangePasswordPage;
