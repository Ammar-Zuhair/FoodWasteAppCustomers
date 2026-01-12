import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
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
    store: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
    ),
    phone: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
    ),
    email: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    location: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    ),
    clock: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    user: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    ),
    edit: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
    ),
    save: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    ),
    category: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
    ),
};

const OwnerProfilePage = () => {
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [formData, setFormData] = useState({
        storeName: '',
        ownerName: '',
        phone: '',
        email: '',
        address: '',
        category: '',
        openingHours: '',
        closingHours: '',
    });

    useEffect(() => {
        if (user) {
            setFormData({
                storeName: user.store_name || user.name || '',
                ownerName: user.owner_name || user.name || '',
                phone: user.phone || '',
                email: user.email || '',
                address: user.address || '',
                category: user.category || 'سوبر ماركت',
                openingHours: user.opening_hours || '08:00',
                closingHours: user.closing_hours || '22:00',
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            // API call to update profile
            const response = await api.put('/merchant/profile', formData);
            if (response.data) {
                updateUser({ ...user, ...formData });
                setMessage({ type: 'success', text: 'تم تحديث المعلومات بنجاح!' });
                setIsEditing(false);
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({ type: 'error', text: 'حدث خطأ أثناء التحديث. حاول مرة أخرى.' });
        } finally {
            setLoading(false);
        }
    };

    const InputField = ({ icon, label, name, type = 'text', value, disabled }) => (
        <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <span className="text-[#429EBD]">{icon}</span>
                {label}
            </label>
            <input
                type={type}
                name={name}
                value={value}
                onChange={handleChange}
                disabled={disabled}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200
                    ${disabled
                        ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                        : 'bg-white dark:bg-slate-900 border-[#429EBD]/30 focus:border-[#429EBD] focus:ring-2 focus:ring-[#429EBD]/20 text-slate-800 dark:text-white'
                    }`}
                dir="rtl"
            />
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
                        {Icons.store}
                        معلومات المتجر
                    </h1>
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`p-2 rounded-xl transition-colors ${isEditing ? 'bg-white/30' : 'hover:bg-white/20'}`}
                    >
                        {Icons.edit}
                    </button>
                </div>
                <p className="text-white/80 text-sm text-center">إدارة معلومات متجرك</p>
            </div>

            {/* Content */}
            <div className="px-5 py-6 -mt-4">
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

                {/* Store Avatar */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex justify-center -mt-10 mb-6"
                >
                    <div className="w-24 h-24 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] rounded-3xl flex items-center justify-center text-white text-4xl font-bold shadow-lg border-4 border-white dark:border-slate-800">
                        {formData.storeName ? formData.storeName.charAt(0) : 'م'}
                    </div>
                </motion.div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Store Info Card */}
                    <Card ownerMode className="space-y-4">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                            <span className="text-[#429EBD]">{Icons.store}</span>
                            معلومات المتجر
                        </h3>
                        <InputField
                            icon={Icons.store}
                            label="اسم المتجر"
                            name="storeName"
                            value={formData.storeName}
                            disabled={!isEditing}
                        />
                        <InputField
                            icon={Icons.category}
                            label="نوع المتجر"
                            name="category"
                            value={formData.category}
                            disabled={!isEditing}
                        />
                        <InputField
                            icon={Icons.location}
                            label="العنوان"
                            name="address"
                            value={formData.address}
                            disabled={!isEditing}
                        />
                    </Card>

                    {/* Owner Info Card */}
                    <Card ownerMode className="space-y-4">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                            <span className="text-[#429EBD]">{Icons.user}</span>
                            معلومات المالك
                        </h3>
                        <InputField
                            icon={Icons.user}
                            label="اسم المالك"
                            name="ownerName"
                            value={formData.ownerName}
                            disabled={!isEditing}
                        />
                        <InputField
                            icon={Icons.phone}
                            label="رقم الهاتف"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            disabled={!isEditing}
                        />
                        <InputField
                            icon={Icons.email}
                            label="البريد الإلكتروني"
                            name="email"
                            type="email"
                            value={formData.email}
                            disabled={!isEditing}
                        />
                    </Card>

                    {/* Working Hours Card */}
                    <Card ownerMode className="space-y-4">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                            <span className="text-[#429EBD]">{Icons.clock}</span>
                            ساعات العمل
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <InputField
                                icon={Icons.clock}
                                label="وقت الافتتاح"
                                name="openingHours"
                                type="time"
                                value={formData.openingHours}
                                disabled={!isEditing}
                            />
                            <InputField
                                icon={Icons.clock}
                                label="وقت الإغلاق"
                                name="closingHours"
                                type="time"
                                value={formData.closingHours}
                                disabled={!isEditing}
                            />
                        </div>
                    </Card>

                    {/* Save Button */}
                    {isEditing && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <Button
                                type="submit"
                                variant="owner"
                                className="w-full py-4 text-lg font-bold flex items-center justify-center gap-2"
                                disabled={loading}
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        {Icons.save}
                                        حفظ التغييرات
                                    </>
                                )}
                            </Button>
                        </motion.div>
                    )}
                </form>

                {/* Bottom Padding */}
                <div className="h-8" />
            </div>
        </div>
    );
};

export default OwnerProfilePage;
