import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, ACCOUNT_TYPES } from '../../contexts/AuthContext';

/**
 * RoleGuard Component
 * حماية المسارات حسب الدور
 */
export default function RoleGuard({
    children,
    allowedRoles = [],
    redirectTo = '/login',
    requireOnboarding = false,
}) {
    const { isAuthenticated, isLoading, accountType, needsOnboarding } = useAuth();
    const location = useLocation();

    // Show loading while checking auth
    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-slate-950">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#429EBD] border-t-transparent"></div>
            </div>
        );
    }

    // Not authenticated
    if (!isAuthenticated) {
        return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }

    // Owner needs onboarding
    if (needsOnboarding && requireOnboarding && location.pathname !== '/owner-onboarding') {
        return <Navigate to="/owner-onboarding" replace />;
    }

    // Check if user has allowed role
    if (allowedRoles.length > 0 && !allowedRoles.includes(accountType)) {
        // Redirect based on role
        const defaultRoute = accountType === ACCOUNT_TYPES.SUPERMARKET_OWNER
            ? '/owner/dashboard'
            : '/home';
        return <Navigate to={defaultRoute} replace />;
    }

    return children;
}

/**
 * CustomerRoute - Only customers can access
 */
export function CustomerRoute({ children }) {
    return (
        <RoleGuard allowedRoles={[ACCOUNT_TYPES.CUSTOMER]}>
            {children}
        </RoleGuard>
    );
}

/**
 * OwnerRoute - Only supermarket owners can access
 */
export function OwnerRoute({ children }) {
    return (
        <RoleGuard
            allowedRoles={[ACCOUNT_TYPES.SUPERMARKET_OWNER]}
            requireOnboarding={true}
        >
            {children}
        </RoleGuard>
    );
}

/**
 * AuthenticatedRoute - Any authenticated user
 */
export function AuthenticatedRoute({ children }) {
    return <RoleGuard>{children}</RoleGuard>;
}
