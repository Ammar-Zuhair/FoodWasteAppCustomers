import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, logout as apiLogout } from '../utils/api/auth';

/**
 * AuthContext - Unified authentication with account types
 * سياق المصادقة الموحد مع دعم نوع الحساب
 */

const AuthContext = createContext(null);

// Account types constants
export const ACCOUNT_TYPES = {
    CUSTOMER: 'customer',
    SUPERMARKET_OWNER: 'supermarket_owner',
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [accountType, setAccountType] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [onboardingCompleted, setOnboardingCompleted] = useState(false);

    // Initialize from localStorage on mount
    useEffect(() => {
        const initAuth = () => {
            try {
                const token = localStorage.getItem('access_token');
                const storedUser = localStorage.getItem('user_data');
                const storedAccountType = localStorage.getItem('account_type');
                const storedOnboarding = localStorage.getItem('onboarding_completed');

                if (token && storedUser) {
                    setUser(JSON.parse(storedUser));
                    setAccountType(storedAccountType || ACCOUNT_TYPES.CUSTOMER);
                    setOnboardingCompleted(storedOnboarding === 'true');
                }
            } catch (error) {
                console.error('Error initializing auth:', error);
                clearAuth();
            } finally {
                setIsLoading(false);
            }
        };

        initAuth();
    }, []);

    // Clear all auth data
    const clearAuth = useCallback(() => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        localStorage.removeItem('account_type');
        localStorage.removeItem('onboarding_completed');
        setUser(null);
        setAccountType(null);
        setOnboardingCompleted(false);
    }, []);

    // Login function
    const login = useCallback(async (phoneNumber, password) => {
        const response = await apiLogin(phoneNumber, password);

        // Extract account type from response or token
        const type = response.user?.account_type || response.account_type || ACCOUNT_TYPES.CUSTOMER;
        const onboarding = response.user?.onboarding_completed || false;

        // Store in localStorage
        localStorage.setItem('user_data', JSON.stringify(response.user));
        localStorage.setItem('account_type', type);
        localStorage.setItem('onboarding_completed', String(onboarding));

        setUser(response.user);
        setAccountType(type);
        setOnboardingCompleted(onboarding);

        return { user: response.user, accountType: type, onboardingCompleted: onboarding };
    }, []);

    // Logout function
    const logout = useCallback(() => {
        apiLogout();
        clearAuth();
    }, [clearAuth]);

    // Set account type (during registration)
    const setUserAccountType = useCallback((type) => {
        localStorage.setItem('account_type', type);
        setAccountType(type);
    }, []);

    // Complete onboarding
    const completeOnboarding = useCallback(() => {
        localStorage.setItem('onboarding_completed', 'true');
        setOnboardingCompleted(true);
    }, []);

    // Update user data
    const updateUser = useCallback((userData) => {
        const updated = { ...user, ...userData };
        localStorage.setItem('user_data', JSON.stringify(updated));
        setUser(updated);
    }, [user]);

    // Check if user is supermarket owner
    const isOwner = accountType === ACCOUNT_TYPES.SUPERMARKET_OWNER;

    // Check if user is customer
    const isCustomer = accountType === ACCOUNT_TYPES.CUSTOMER;

    // Check if authenticated
    const isAuthenticated = !!user && !!localStorage.getItem('access_token');

    // Check if owner needs onboarding
    const needsOnboarding = isOwner && !onboardingCompleted;

    const value = {
        user,
        accountType,
        isLoading,
        isAuthenticated,
        isOwner,
        isCustomer,
        onboardingCompleted,
        needsOnboarding,
        login,
        logout,
        setUserAccountType,
        completeOnboarding,
        updateUser,
        ACCOUNT_TYPES,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
