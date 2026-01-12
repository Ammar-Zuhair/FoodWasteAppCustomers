import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Badge, Button, Alert, Skeleton, EmptyState } from '../../components/ui';
import { ArrowRightIcon } from '../../components/icons/Icons';
import { getOwnerPredictions, generateOwnerPredictions } from '../../utils/api/owner';

/**
 * Owner Predictions Page
 * صفحة التوقعات الذكية لصاحب السوبر ماركت
 */

export default function OwnerPredictionsPage() {
    const navigate = useNavigate();
    const [predictions, setPredictions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        fetchPredictions();
    }, []);

    const fetchPredictions = async () => {
        setIsLoading(true);
        try {
            const data = await getOwnerPredictions();
            setPredictions(data.predictions || []);
        } catch (error) {
            console.error('Failed to fetch predictions:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            await generateOwnerPredictions();
            await fetchPredictions();
        } catch (error) {
            console.error('Failed to generate predictions:', error);
            alert('فشل في توليد التوقعات');
        } finally {
            setIsGenerating(false);
        }
    };

    const getRecommendationColor = (type) => {
        switch (type) {
            case 'urgent_restock': return { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600', iconType: 'alert' };
            case 'restock': return { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600', iconType: 'box' };
            case 'offer': return { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600', iconType: 'tag' };
            default: return { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600', iconType: 'check' };
        }
    };

    const getRecommendationIcon = (iconType) => {
        switch (iconType) {
            case 'alert':
                return (
                    <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                );
            case 'box':
                return (
                    <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                );
            case 'tag':
                return (
                    <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                );
            case 'check':
                return (
                    <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-dvh bg-gradient-to-br from-[#429EBD]/5 to-[#67E8F9]/5 dark:from-slate-950 dark:to-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-6 pb-12 rounded-b-[2rem] shadow-xl">
                <div className="flex items-center gap-3 mb-2">
                    <button onClick={() => navigate('/owner/inventory')} className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
                        <ArrowRightIcon className="w-5 h-5 rtl:rotate-180" />
                    </button>
                    <h1 className="text-xl font-black flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        التوقعات الذكية
                    </h1>
                </div>
                <p className="text-white/80 text-sm mb-4">توقعات وتحليلات مبنية على الذكاء الاصطناعي</p>

                <Button
                    variant="white"
                    fullWidth
                    onClick={handleGenerate}
                    isLoading={isGenerating}
                    className="mt-2 text-[#429EBD]"
                >
                    {isGenerating ? 'جاري التحليل...' : 'توليد توصيات جديدة'}
                </Button>
            </div>

            {/* Content */}
            <div className="px-5 -mt-8 relative z-10 space-y-5 pb-10">
                {/* Demand Predictions */}
                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <Skeleton key={i} variant="card" height={100} />
                        ))}
                    </div>
                ) : predictions.length === 0 ? (
                    <Card ownerMode>
                        <EmptyState
                            title="لا توجد توقعات"
                            description="اضغط على زر التوليد للحصول على توصيات ذكية"
                            ownerMode
                        />
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {predictions.map((pred) => {
                            const colors = getRecommendationColor(pred.recommendation);
                            return (
                                <div
                                    key={pred.id}
                                    className={`p-4 rounded-xl border-2 bg-white dark:bg-slate-800 shadow-md ${pred.recommendation === 'urgent_restock' ? 'border-red-200 dark:border-red-800' :
                                        pred.recommendation === 'restock' ? 'border-amber-200 dark:border-amber-800' :
                                            pred.recommendation === 'offer' ? 'border-blue-200 dark:border-blue-800' :
                                                'border-green-200 dark:border-green-800'
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`p-2 rounded-lg ${colors.bg}`}>{getRecommendationIcon(colors.iconType)}</div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="font-bold text-slate-800 dark:text-white">{pred.product_name}</h3>
                                                <Badge variant={
                                                    pred.recommendation === 'urgent_restock' ? 'danger' :
                                                        pred.recommendation === 'restock' ? 'warning' : 'success'
                                                }>
                                                    {pred.confidence}% دقة
                                                </Badge>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 text-sm mb-3 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg">
                                                <div>
                                                    <span className="text-slate-500 block text-xs">الطلب المتوقع</span>
                                                    <span className="font-bold text-slate-800 dark:text-white">{Math.round(pred.predicted_demand)} وحدة</span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-500 block text-xs">الأيام للنفاذ</span>
                                                    <span className={`font-bold ${pred.days_until_stockout <= 3 ? 'text-red-500' : 'text-slate-800 dark:text-white'}`}>
                                                        {pred.days_until_stockout} أيام
                                                    </span>
                                                </div>
                                            </div>

                                            {(pred.recommendation === 'restock' || pred.recommendation === 'urgent_restock') && (
                                                <div className="flex items-center justify-between mt-2">
                                                    <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                                                        مقترح الطلب: {pred.suggested_quantity}
                                                    </span>
                                                    {/* Actions can be added here like "Order Now" */}
                                                </div>
                                            )}

                                            {pred.recommendation === 'offer' && (
                                                <p className="text-sm text-blue-600 font-bold mt-1 flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                                    </svg>
                                                    مقترح: إنشاء عرض ترويجي لتصريف المخزون
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* AI Info */}
                <Alert variant="info" className="mt-4">
                    <b>كيف تعمل التوقعات؟</b>
                    <br />
                    يقوم نظام الذكاء الاصطناعي بتحليل مخزونك ومعدل المبيعات لتوقع الاحتياجات المستقبلية ومساعدتك في اتخاذ القرار.
                </Alert>
            </div>
        </div>
    );
}
