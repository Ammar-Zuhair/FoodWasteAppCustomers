import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { ChatBotIcon, ArrowRightIcon } from '../components/icons/Icons';
import { getStoredUser } from '../utils/api/auth';
import { sendChatMessage, getChatSessions, createChatSession, getChatSession } from '../utils/api/consumer';

const CHAT_STORAGE_KEY = 'tarsheed_chat_messages';
const SESSION_STORAGE_KEY = 'tarsheed_chat_session_id';

export default function ChatPage() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [loadingSessions, setLoadingSessions] = useState(false);
    const messagesEndRef = useRef(null);
    const isInitialMount = useRef(true);
    const user = getStoredUser();

    // استرجاع المحادثة المحفوظة أو بدء محادثة جديدة
    useEffect(() => {
        // استخدام sessionStorage (يستمر أثناء التنقل، يُمسح عند إغلاق التطبيق)
        const savedMessages = sessionStorage.getItem(CHAT_STORAGE_KEY);
        const savedSessionId = sessionStorage.getItem(SESSION_STORAGE_KEY);

        if (savedMessages) {
            try {
                const parsed = JSON.parse(savedMessages);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setMessages(parsed);
                    if (savedSessionId) {
                        setCurrentSessionId(savedSessionId);
                    }
                    return; // لا تعرض رسالة الترحيب إذا وجدت محادثة محفوظة
                }
            } catch (e) {
                console.error('Error parsing saved messages:', e);
            }
        }

        // إذا لم توجد محادثة محفوظة، اعرض رسالة الترحيب
        const timer = setTimeout(() => {
            const greeting = {
                id: 1,
                role: 'assistant',
                content: `أهلاً بك يا ${user?.name || 'صديقي'}! 👋\nأنا مساعدك الذكي في تطبيق "ترشيد". 🤖\n\nويمكنني مساعدتك في:\n🥗 اقتراح وصفات لذيذة\n🏪 العثور على أقرب المتاجر العضوية\n🍎 معلومات عن المنتجات والغذائية\n🏢 معلومات عن شركتنا وأهدافها\n\nكيف يمكنني مساعدتك اليوم؟`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages([greeting]);
        }, 300);
        return () => clearTimeout(timer);
    }, []);

    // حفظ المحادثة تلقائياً عند كل تغيير
    useEffect(() => {
        if (messages.length > 0) {
            sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
        }
    }, [messages]);

    // حفظ session ID
    useEffect(() => {
        if (currentSessionId) {
            sessionStorage.setItem(SESSION_STORAGE_KEY, currentSessionId);
        }
    }, [currentSessionId]);

    // Fetch chat sessions for history
    const fetchSessions = useCallback(async () => {
        setLoadingSessions(true);
        try {
            const data = await getChatSessions(20);
            setSessions(data || []);
        } catch (error) {
            console.error('Error fetching sessions:', error);
            setSessions([]);
        } finally {
            setLoadingSessions(false);
        }
    }, []);

    // Load sessions when history opens
    useEffect(() => {
        if (isHistoryOpen) {
            fetchSessions();
        }
    }, [isHistoryOpen, fetchSessions]);

    const scrollToBottom = (behavior = 'smooth') => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior, block: 'end' });
        }
    };

    useEffect(() => {
        if (messages.length > 0) {
            if (isInitialMount.current) {
                // For the very first message (greeting), don't use smooth scroll to avoid jarring movement
                scrollToBottom('auto');
                isInitialMount.current = false;
            } else {
                scrollToBottom('smooth');
            }
        }
    }, [messages, isTyping]);

    const handleLoadSession = async (session) => {
        setSelectedSessionId(session.id);

        try {
            // جلب رسائل الجلسة من الـ Backend
            const sessionData = await getChatSession(session.id);

            if (sessionData && sessionData.messages) {
                const formattedMessages = sessionData.messages.map((msg, idx) => ({
                    id: idx + 1,
                    role: msg.role,
                    content: msg.content,
                    timestamp: new Date(msg.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }));

                setMessages(formattedMessages);
                setCurrentSessionId(session.id);
            }

            setIsHistoryOpen(false);
            setSelectedSessionId(null);
        } catch (error) {
            console.error('Error loading session:', error);
            setSelectedSessionId(null);
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = {
            id: Date.now(),
            role: 'user',
            content: input,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            // بناء تاريخ المحادثة لإرساله (آخر 5 رسائل)
            const conversationHistory = messages.slice(-5).map(msg => ({
                role: msg.role,
                content: msg.content
            }));

            // إضافة رسالة المستخدم الحالية
            conversationHistory.push({ role: 'user', content: input });

            // إرسال الرسالة إلى الـ Backend مع السياق
            const response = await sendChatMessage(input, currentSessionId, 'chatgpt', conversationHistory);

            if (response.success) {
                // تحديث الـ session_id إذا كانت جلسة جديدة
                if (response.session_id && !currentSessionId) {
                    setCurrentSessionId(response.session_id);
                }

                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    role: 'assistant',
                    content: response.response,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            } else {
                // في حالة وجود خطأ
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    role: 'assistant',
                    content: response.error || 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            }
        } catch (error) {
            console.error("Chat Error", error);
            // رسالة خطأ للمستخدم
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                role: 'assistant',
                content: '⚠️ عذراً، حدث خطأ في الاتصال. يرجى التأكد من اتصالك بالإنترنت والمحاولة مرة أخرى.',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleNewChat = async () => {
        // مسح المحادثة المحفوظة
        sessionStorage.removeItem(CHAT_STORAGE_KEY);
        sessionStorage.removeItem(SESSION_STORAGE_KEY);

        setMessages([]);
        setCurrentSessionId(null);
        setIsHistoryOpen(false);

        // إضافة رسالة ترحيب جديدة
        setTimeout(() => {
            setMessages([
                {
                    id: 1,
                    role: 'assistant',
                    content: `مرحباً! 👋 أنا جاهز لمحادثة جديدة.\n\nكيف يمكنني مساعدتك؟`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
            ]);
        }, 300);
    };

    // Format session date for display
    const formatSessionDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'اليوم';
        if (diffDays === 1) return 'أمس';
        if (diffDays < 7) return `منذ ${diffDays} أيام`;
        return date.toLocaleDateString('ar-SA');
    };

    return (
        <div
            className="bg-[#F8F9FA] flex flex-col overflow-hidden relative"
            style={{
                height: 'calc(100vh - env(safe-area-inset-bottom, 0px))'
            }}
        >

            {/* Header - Cyan Gradient */}
            <header
                className="sticky top-0 left-0 right-0 z-40 bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] pb-6 px-6 rounded-b-[2.5rem] shadow-2xl shadow-[#429EBD]/20 transition-all duration-500"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 2rem)' }}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/home')}
                            className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-all mr-1"
                        >
                            <svg className="w-5 h-5 rtl:rotate-0 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                        <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center overflow-hidden shadow-lg">
                            <ChatBotIcon className="w-6 h-6 text-white" active={true} />
                        </div>
                        <div>
                            <h1 className="text-lg font-black leading-tight text-white">المساعد الذكي</h1>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]"></span>
                                <span className="text-[10px] font-bold text-white/70">متصل الآن</span>
                            </div>
                        </div>
                    </div>

                    {/* History Button */}
                    <button
                        onClick={() => setIsHistoryOpen(true)}
                        className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-all duration-300 group"
                    >
                        <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                        </svg>
                    </button>
                </div>
            </header>

            {/* History Sidebar - Redesigned & Elegant */}
            {isHistoryOpen && (
                <>
                    {/* Backdrop with Blur */}
                    <div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity animate-in fade-in duration-300"
                        onClick={() => setIsHistoryOpen(false)}
                    />

                    {/* The Drawer */}
                    <div
                        className="fixed inset-y-0 right-0 w-80 max-w-[85vw] bg-white shadow-2xl z-[60] flex flex-col border-l border-slate-100 animate-in slide-in-from-right duration-500 cubic-bezier(0.16, 1, 0.3, 1)"
                    >

                        {/* Drawer Header - Cyan Gradient */}
                        <div
                            className="p-6 bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] shadow-lg"
                            style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)' }}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="text-2xl font-black text-white tracking-tight">الأرشيف</h2>
                                <button
                                    onClick={() => setIsHistoryOpen(false)}
                                    className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-all shadow-sm active:scale-95 border border-white/20"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <p className="text-xs text-white/70 font-medium">محادثاتك السابقة محفوظة وآمنة 🔒</p>
                        </div>

                        {/* Decorative Divider */}
                        <div className="h-4 bg-gradient-to-b from-black/10 to-transparent"></div>

                        {/* Conversation List */}
                        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4 no-scrollbar content-start">
                            {loadingSessions ? (
                                // Loading state
                                <div className="flex flex-col items-center justify-center py-20">
                                    <div className="w-10 h-10 border-4 border-[#429EBD]/20 border-t-[#429EBD] rounded-full animate-spin"></div>
                                    <p className="text-slate-400 text-sm font-bold mt-4 tracking-wide">جاري التحميل...</p>
                                </div>
                            ) : sessions.length > 0 ? (
                                sessions.map((session, index) => {
                                    const isSelected = selectedSessionId === session.id;
                                    return (
                                        <button
                                            key={session.id}
                                            onClick={() => handleLoadSession(session)}
                                            disabled={selectedSessionId !== null}
                                            className={`w-full relative group overflow-hidden rounded-[2rem] border p-4 transition-all duration-500 text-right
                                            ${isSelected
                                                    ? 'bg-[#429EBD]/5 border-[#429EBD] shadow-xl shadow-[#429EBD]/10 scale-[0.98]'
                                                    : 'bg-[#F8F9FA] border-slate-100 hover:border-[#429EBD]/40 hover:shadow-lg active:scale-[0.98]'
                                                }
                                        `}
                                            style={{ animationDelay: `${index * 50}ms` }}
                                        >
                                            {/* Selection Indicator Tip */}
                                            {isSelected && (
                                                <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-[#429EBD] rounded-r-full"></div>
                                            )}

                                            <div className="relative flex gap-4 items-center">
                                                {/* Icon Box */}
                                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-500
                                                ${isSelected
                                                        ? 'bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] text-white rotate-[360deg] shadow-lg shadow-[#429EBD]/40'
                                                        : 'bg-white text-[#429EBD] group-hover:scale-110 border border-slate-100'
                                                    }
                                            `}>
                                                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                                    </svg>
                                                </div>

                                                {/* Text Info */}
                                                <div className="flex flex-col flex-1 min-w-0">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className={`font-black text-sm truncate transition-colors duration-300 ${isSelected ? 'text-[#429EBD]' : 'text-slate-800'}`}>
                                                            {session.title || 'محادثة'}
                                                        </span>
                                                        <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
                                                            {formatSessionDate(session.created_at)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[#429EBD]/40"></span>
                                                        <p className="text-[11px] font-bold text-slate-400 line-clamp-1">
                                                            {session.message_count || 0} رسالة في هذه الجلسة
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    )
                                })
                            ) : (
                                <div className="flex flex-col items-center justify-center py-20 text-center">
                                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-4 transition-transform hover:rotate-12 duration-500 border border-slate-100">
                                        <ChatBotIcon className="w-10 h-10 text-[#429EBD] opacity-50" />
                                    </div>
                                    <p className="text-slate-800 font-black text-lg">الأرشيف فارغ</p>
                                    <p className="text-xs text-slate-400 mt-2 font-bold px-10 leading-relaxed">ابدأ محادثة جديدة الآن وستظهر هنا تلقائياً!</p>
                                </div>
                            )}
                        </div>

                        {/* Bottom Action Area */}
                        <div
                            className="p-6 bg-white border-t border-slate-100 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-10"
                            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.5rem)' }}
                        >
                            <button
                                onClick={handleNewChat}
                                className="w-full h-16 rounded-[2rem] bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white font-black text-lg shadow-xl shadow-[#429EBD]/30 hover:shadow-[#429EBD]/50 active:scale-95 transition-all duration-300 flex items-center justify-center gap-3 group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                                <svg className="w-6 h-6 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                                </svg>
                                <span className="relative z-10">محادثة جديدة</span>
                            </button>
                        </div>
                    </div>

                </>
            )}

            {/* Chat Area */}
            <main className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}
                    >
                        <div className={`max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <div
                                className={`p-4 rounded-3xl relative text-sm font-bold leading-relaxed shadow-sm whitespace-pre-line ${msg.role === 'user'
                                    ? 'bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white rounded-br-none'
                                    : 'bg-white text-slate-800 rounded-bl-none border border-slate-100'
                                    }`}
                            >
                                {msg.content}
                            </div>
                            <span className="text-[10px] text-slate-400 mt-1 px-1 font-medium">{msg.timestamp}</span>
                        </div>
                    </div>
                ))}

                {isTyping && (
                    <div className="flex justify-start w-full animate-in fade-in duration-300">
                        <div className="bg-white p-4 rounded-3xl rounded-bl-none border border-slate-100 shadow-sm flex items-center gap-1">
                            <span className="w-2 h-2 bg-[#429EBD] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="w-2 h-2 bg-[#429EBD] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="w-2 h-2 bg-[#429EBD] rounded-full animate-bounce"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </main>

            {/* Input Area */}
            <div className="p-4 bg-white z-30 border-t border-slate-100">
                <div className="bg-slate-50 p-2 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-2 pointer-events-auto">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="اسألني عن أي شيء..."
                        className="flex-1 h-12 bg-transparent px-4 font-bold placeholder:text-slate-400 outline-none text-right text-slate-800"
                        dir="rtl"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isTyping}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${input.trim() && !isTyping
                            ? 'bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white shadow-lg shadow-[#429EBD]/30 active:scale-90 rotate-180'
                            : 'bg-slate-200 text-slate-400 rotate-0'
                            }`}
                    >
                        <ArrowRightIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>

        </div>
    );
}
