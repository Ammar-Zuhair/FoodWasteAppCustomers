import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from '../components/shared/BottomNav';

export default function MainLayout() {
    const location = useLocation();

    // الصفحات التي يجب إخفاء شريط التنقل فيها
    const hiddenPaths = [
        '/chat',
        '/profile',
        '/badges',
        '/orders',
        '/fridge',
        '/cart',
        '/settings',
        '/complaints',
        '/locations',
    ];

    // إخفاء الشريط أيضاً في الصفحات الديناميكية
    const hideBottomNav = hiddenPaths.includes(location.pathname) ||
        location.pathname.startsWith('/market/') ||
        location.pathname.startsWith('/product/') ||
        location.pathname.startsWith('/order/');

    return (
        <div
            className="min-h-screen bg-[#F8F9FA]"
            style={{
                paddingBottom: hideBottomNav ? '0' : 'calc(6rem + max(env(safe-area-inset-bottom, 0px), 20px))'
            }}
        >
            <Outlet />
            {!hideBottomNav && <BottomNav />}
        </div>
    );
}
