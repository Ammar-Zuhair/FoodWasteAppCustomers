import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, Button, Badge, Skeleton } from '../../components/ui';

/**
 * Owner Chat Page - AI Assistant for Supermarket Owner
 * صفحة المساعد الذكي لصاحب السوبر ماركت
 */

const API_URL = import.meta.env.VITE_API_URL || 'https://srv1265534.hstgr.cloud';

export default function OwnerChatPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState(null);
    const messagesEndRef = useRef(null);

    // Quick Actions - أسئلة سريعة
    const quickActions = [
        { id: 1, label: 'ما المنتجات المنخفضة؟', iconType: 'chart-down' },
        { id: 2, label: 'متى أطلب الحليب؟', iconType: 'clock' },
        { id: 3, label: 'أفضل عرض يمكنني تقديمه؟', iconType: 'tag' },
        { id: 4, label: 'توقعات الطلب هذا الأسبوع', iconType: 'chart' },
    ];

    // دالة لإرجاع أيقونة SVG حسب النوع
    const getQuickActionIcon = (iconType) => {
        switch (iconType) {
            case 'chart-down':
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                    </svg>
                );
            case 'clock':
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            case 'tag':
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                );
            case 'chart':
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                );
            default:
                return null;
        }
    };

    // Initialize with welcome message
    useEffect(() => {
        setMessages([
            {
                id: 'welcome',
                role: 'assistant',
                content: `مرحباً ${user?.name || 'صاحب المتجر'}!\n\nأنا مساعدك الذكي. يمكنني مساعدتك في:\n\n• تحليل المخزون والمبيعات\n• توقعات الطلب\n• اقتراحات العروض\n• تنبيهات المنتجات\n\nكيف يمكنني مساعدتك اليوم؟`,
                timestamp: new Date()
            }
        ]);
    }, [user]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (text = inputValue) => {
        if (!text.trim() || isLoading) return;

        const userMessage = {
            id: Date.now(),
            role: 'user',
            content: text.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_URL}/api/v1/owner/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: text.trim()
                })
            });

            const data = await response.json();

            if (response.ok) {
                const assistantMessage = {
                    id: Date.now() + 1,
                    role: 'assistant',
                    content: data.response || 'لم أفهم سؤالك. هل يمكنك إعادة صياغته؟',
                    stats: data.stats,
                    timestamp: new Date()
                };

                setMessages(prev => [...prev, assistantMessage]);
            } else {
                throw new Error(data.detail || 'حدث خطأ');
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                role: 'assistant',
                content: 'عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
                isError: true,
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleQuickAction = (action) => {
        handleSend(action.label);
    };

    return (
        <div className="min-h-dvh flex flex-col bg-gradient-to-br from-[#429EBD]/5 to-[#67E8F9]/5 dark:from-slate-950 dark:to-slate-900">
            {/* Header */}
            <div
                className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-4 rounded-b-[2rem] shadow-xl shadow-[#429EBD]/20"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1rem)' }}
            >
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/owner/dashboard')}
                        className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-all"
                    >
                        <svg className="w-5 h-5 rtl:rotate-0 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="font-bold">المساعد الذكي</h1>
                        <p className="text-white/80 text-xs">مدعوم بالذكاء الاصطناعي</p>
                    </div>
                    <div className="mr-auto">
                        <Badge variant="success" dot size="sm">متصل</Badge>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                    >
                        <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 ${msg.role === 'user'
                                ? 'bg-[#429EBD] text-white rounded-tr-none'
                                : msg.isError
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-tl-none'
                                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm rounded-tl-none'
                                }`}
                        >
                            <p className="whitespace-pre-line text-sm leading-relaxed">{msg.content}</p>
                            <p className={`text-[10px] mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-slate-400'
                                }`}>
                                {new Date(msg.timestamp).toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-end">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                            <div className="flex gap-1">
                                <div className="w-2 h-2 bg-[#429EBD] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-2 h-2 bg-[#429EBD] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-2 h-2 bg-[#429EBD] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            {messages.length <= 2 && (
                <div className="px-4 pb-2">
                    <p className="text-xs text-slate-400 mb-2 text-center">أسئلة سريعة</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {quickActions.map((action) => (
                            <button
                                key={action.id}
                                onClick={() => handleQuickAction(action)}
                                className="px-3 py-2 bg-white dark:bg-slate-800 border border-[#429EBD]/30 rounded-full text-sm font-medium text-slate-700 dark:text-white hover:bg-[#429EBD]/10 transition-colors flex items-center gap-1.5"
                            >
                                <span className="text-[#429EBD]">{getQuickActionIcon(action.iconType)}</span>
                                {action.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input */}
            <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                        placeholder="اكتب سؤالك هنا..."
                        disabled={isLoading}
                        className="flex-1 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#429EBD] outline-none px-4 text-right font-medium dark:text-white transition-all disabled:opacity-50"
                    />
                    <Button
                        variant="primary"
                        ownerMode
                        onClick={() => handleSend()}
                        disabled={!inputValue.trim() || isLoading}
                    >
                        <svg className="w-5 h-5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </Button>
                </div>
            </div>
        </div>
    );
}
