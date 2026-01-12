import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, Badge, Button, Skeleton } from '../../components/ui';

/**
 * Owner Analytics Page - KPIs and Reports
 * صفحة التحليلات ومؤشرات الأداء لصاحب السوبر ماركت
 */

export default function OwnerAnalyticsPage() {
    const { user } = useAuth();

    const [isLoading, setIsLoading] = useState(true);
    const [period, setPeriod] = useState('week');
    const [kpis, setKpis] = useState({});
    const [salesData, setSalesData] = useState([]);

    // Mock data
    useEffect(() => {
        setTimeout(() => {
            setKpis({
                total_sales: 125000,
                sales_change: 12.5,
                products_sold: 342,
                products_change: 8.2,
                active_offers: 5,
                offer_redemptions: 89,
                new_customers: 23,
                customers_change: 15.3,
                avg_basket_size: 3650,
                basket_change: -2.1,
                top_products: [
                    { name: 'حليب المراعي', sales: 45000, count: 90 },
                    { name: 'خبز عربي', sales: 32000, count: 160 },
                    { name: 'عصير تروبيكانا', sales: 18000, count: 36 },
                ],
                waste_reduced: 15,
                predicted_savings: 8500,
            });

            setSalesData([
                { day: 'السبت', sales: 15000 },
                { day: 'الأحد', sales: 22000 },
                { day: 'الإثنين', sales: 18000 },
                { day: 'الثلاثاء', sales: 25000 },
                { day: 'الأربعاء', sales: 20000 },
                { day: 'الخميس', sales: 28000 },
                { day: 'الجمعة', sales: 35000 },
            ]);

            setIsLoading(false);
        }, 500);
    }, [period]);

    const formatNumber = (num) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'م';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'ك';
        return num.toString();
    };

    const getChangeColor = (change) => {
        if (change > 0) return 'text-green-600';
        if (change < 0) return 'text-red-600';
        return 'text-slate-500';
    };

    const maxSales = Math.max(...salesData.map(d => d.sales));

    return (
        <div className="min-h-dvh bg-gradient-to-br from-[#429EBD]/5 to-[#67E8F9]/5 dark:from-slate-950 dark:to-slate-900 pb-24">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#429EBD] to-[#2D8BA6] text-white px-5 py-6">
                <h1 className="text-xl font-black mb-2 flex items-center gap-2">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                    </svg>
                    التحليلات والتقارير
                </h1>
                <p className="text-white/80 text-sm mb-4">تتبع أداء متجرك</p>

                {/* Period Selector */}
                <div className="flex gap-2 bg-white/10 rounded-xl p-1">
                    {[
                        { id: 'week', label: 'أسبوع' },
                        { id: 'month', label: 'شهر' },
                        { id: 'year', label: 'سنة' },
                    ].map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setPeriod(p.id)}
                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-bold transition-all ${period === p.id
                                ? 'bg-white text-[#429EBD]'
                                : 'text-white/80 hover:text-white'
                                }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="px-5 py-5 space-y-5">
                {isLoading ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            {[1, 2, 3, 4].map(i => (
                                <Skeleton key={i} variant="card" height={100} />
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Main KPIs */}
                        <div className="grid grid-cols-2 gap-3">
                            <Card ownerMode className="text-center">
                                <div className="text-3xl font-black text-[#429EBD]">
                                    {formatNumber(kpis.total_sales)}
                                </div>
                                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">المبيعات (ر.ي)</div>
                                <span className={`text-xs font-bold ${getChangeColor(kpis.sales_change)}`}>
                                    {kpis.sales_change > 0 ? '↑' : '↓'} {Math.abs(kpis.sales_change)}%
                                </span>
                            </Card>

                            <Card ownerMode className="text-center">
                                <div className="text-3xl font-black text-slate-800 dark:text-white">
                                    {kpis.products_sold}
                                </div>
                                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">منتج مباع</div>
                                <span className={`text-xs font-bold ${getChangeColor(kpis.products_change)}`}>
                                    {kpis.products_change > 0 ? '↑' : '↓'} {Math.abs(kpis.products_change)}%
                                </span>
                            </Card>

                            <Card ownerMode className="text-center">
                                <div className="text-3xl font-black text-green-600">
                                    {kpis.new_customers}
                                </div>
                                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">عميل جديد</div>
                                <span className={`text-xs font-bold ${getChangeColor(kpis.customers_change)}`}>
                                    {kpis.customers_change > 0 ? '↑' : '↓'} {Math.abs(kpis.customers_change)}%
                                </span>
                            </Card>

                            <Card ownerMode className="text-center">
                                <div className="text-3xl font-black text-blue-600">
                                    {formatNumber(kpis.avg_basket_size)}
                                </div>
                                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">متوسط السلة</div>
                                <span className={`text-xs font-bold ${getChangeColor(kpis.basket_change)}`}>
                                    {kpis.basket_change > 0 ? '↑' : '↓'} {Math.abs(kpis.basket_change)}%
                                </span>
                            </Card>
                        </div>

                        {/* Sales Chart */}
                        <Card title="المبيعات اليومية" ownerMode>
                            <div className="flex items-end gap-2 h-40 mt-4">
                                {salesData.map((day, idx) => (
                                    <div key={idx} className="flex-1 flex flex-col items-center">
                                        <div
                                            className="w-full bg-gradient-to-t from-[#429EBD] to-[#67E8F9] rounded-t-lg transition-all hover:opacity-80"
                                            style={{ height: `${(day.sales / maxSales) * 100}%` }}
                                        />
                                        <span className="text-xs text-slate-500 mt-2">{day.day}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Offers Performance */}
                        <Card title="أداء العروض" ownerMode>
                            <div className="grid grid-cols-2 gap-4 mt-2">
                                <div className="text-center p-4 bg-[#429EBD]/10 rounded-xl">
                                    <div className="text-2xl font-black text-[#429EBD]">{kpis.active_offers}</div>
                                    <div className="text-sm text-slate-500">عروض نشطة</div>
                                </div>
                                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                    <div className="text-2xl font-black text-green-600">{kpis.offer_redemptions}</div>
                                    <div className="text-sm text-slate-500">استخدام العروض</div>
                                </div>
                            </div>
                        </Card>

                        {/* Top Products */}
                        <Card title="أكثر المنتجات مبيعاً" ownerMode>
                            <div className="space-y-3 mt-2">
                                {kpis.top_products?.map((product, idx) => (
                                    <div key={idx} className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${idx === 0 ? 'bg-[#429EBD]' : idx === 1 ? 'bg-slate-400' : 'bg-amber-600'
                                            }`}>
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-bold text-slate-800 dark:text-white">{product.name}</div>
                                            <div className="text-sm text-slate-500">{product.count} قطعة</div>
                                        </div>
                                        <div className="text-left">
                                            <div className="font-bold text-[#429EBD]">{formatNumber(product.sales)}</div>
                                            <div className="text-xs text-slate-400">ر.ي</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Waste Reduction */}
                        <Card title="تقليل الهدر" ownerMode className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                            <div className="flex items-center gap-4 mt-2">
                                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl font-black">
                                    {kpis.waste_reduced}%
                                </div>
                                <div>
                                    <div className="font-bold text-green-700 dark:text-green-400">
                                        تقليل الهدر بنسبة {kpis.waste_reduced}%
                                    </div>
                                    <div className="text-sm text-slate-500">
                                        وفرت <b className="text-green-600">{formatNumber(kpis.predicted_savings)} ر.ي</b> هذا الشهر
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}
