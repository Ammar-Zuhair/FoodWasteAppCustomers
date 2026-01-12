import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { RecipesProvider } from './contexts/RecipesContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import OwnerLayout from './layouts/OwnerLayout';
import { logout } from './utils/api/auth';

// Lazy load pages for better startup performance
const IntroPage = lazy(() => import('./pages/IntroPage'));
const WelcomePage = lazy(() => import('./pages/WelcomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const ScannerPage = lazy(() => import('./pages/ScannerPage'));
const RecipesPage = lazy(() => import('./pages/RecipesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const MarketDetailsPage = lazy(() => import('./pages/MarketDetailsPage'));
const FridgePage = lazy(() => import('./pages/FridgePage'));
const BadgesPage = lazy(() => import('./pages/BadgesPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const OrderDetailsPage = lazy(() => import('./pages/OrderDetailsPage'));

// Owner Pages - صفحات صاحب السوبر ماركت
const OwnerOnboardingPage = lazy(() => import('./pages/OwnerOnboardingPage'));
const OwnerDashboardPage = lazy(() => import('./pages/owner/OwnerDashboardPage'));
const OwnerProductsPage = lazy(() => import('./pages/owner/OwnerProductsPage'));
const OwnerInventoryPage = lazy(() => import('./pages/owner/OwnerInventoryPage'));
const OwnerOffersPage = lazy(() => import('./pages/owner/OwnerOffersPage'));
const OwnerPredictionsPage = lazy(() => import('./pages/owner/OwnerPredictionsPage'));
const OwnerChatPage = lazy(() => import('./pages/owner/OwnerChatPage'));
const OwnerAnalyticsPage = lazy(() => import('./pages/owner/OwnerAnalyticsPage'));
const OwnerSettingsPage = lazy(() => import('./pages/owner/OwnerSettingsPage'));
const OwnerScannerPage = lazy(() => import('./pages/owner/OwnerScannerPage'));
const OwnerProfilePage = lazy(() => import('./pages/owner/OwnerProfilePage'));
const OwnerChangePasswordPage = lazy(() => import('./pages/owner/OwnerChangePasswordPage'));

// Loading component
const PageLoading = () => (
  <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-slate-950">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#429EBD] border-t-transparent"></div>
  </div>
);

function App() {
  // Listen for authentication expiration events
  useEffect(() => {
    const handleAuthExpired = () => {
      console.log('Authentication expired (Customers) - logging out...');
      logout();
      window.location.href = '/login';
    };

    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <RecipesProvider>
              <Suspense fallback={<PageLoading />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<IntroPage />} />
                  <Route path="/welcome" element={<WelcomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Owner Onboarding - صفحة الإعداد الأولي للمالك */}
                  <Route path="/owner-onboarding" element={<ProtectedRoute><OwnerOnboardingPage /></ProtectedRoute>} />

                  {/* Owner Layout - صفحات صاحب السوبر ماركت */}
                  <Route element={<OwnerLayout />}>
                    <Route path="/owner/dashboard" element={<ProtectedRoute><OwnerDashboardPage /></ProtectedRoute>} />
                    <Route path="/owner/products" element={<ProtectedRoute><OwnerProductsPage /></ProtectedRoute>} />
                    <Route path="/owner/inventory" element={<ProtectedRoute><OwnerInventoryPage /></ProtectedRoute>} />
                    <Route path="/owner/offers" element={<ProtectedRoute><OwnerOffersPage /></ProtectedRoute>} />
                    <Route path="/owner/predictions" element={<ProtectedRoute><OwnerPredictionsPage /></ProtectedRoute>} />
                    <Route path="/owner/analytics" element={<ProtectedRoute><OwnerAnalyticsPage /></ProtectedRoute>} />
                    <Route path="/owner/chat" element={<ProtectedRoute><OwnerChatPage /></ProtectedRoute>} />
                    <Route path="/owner/settings" element={<ProtectedRoute><OwnerSettingsPage /></ProtectedRoute>} />
                    <Route path="/owner/scanner" element={<ProtectedRoute><OwnerScannerPage /></ProtectedRoute>} />
                    <Route path="/owner/profile" element={<ProtectedRoute><OwnerProfilePage /></ProtectedRoute>} />
                    <Route path="/owner/change-password" element={<ProtectedRoute><OwnerChangePasswordPage /></ProtectedRoute>} />
                  </Route>

                  {/* Customer Layout - صفحات المستهلك */}
                  <Route element={<MainLayout />}>
                    <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                    <Route path="/offers" element={<ProtectedRoute><OffersPage /></ProtectedRoute>} />
                    <Route path="/market/:id" element={<ProtectedRoute><MarketDetailsPage /></ProtectedRoute>} />
                    <Route path="/scanner" element={<ProtectedRoute><ScannerPage /></ProtectedRoute>} />
                    <Route path="/recipes" element={<ProtectedRoute><RecipesPage /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                    <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
                    <Route path="/product/:id" element={<ProtectedRoute><ProductDetailsPage /></ProtectedRoute>} />
                    <Route path="/fridge" element={<ProtectedRoute><FridgePage /></ProtectedRoute>} />
                    <Route path="/badges" element={<ProtectedRoute><BadgesPage /></ProtectedRoute>} />
                    <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
                    <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                    <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailsPage /></ProtectedRoute>} />
                  </Route>
                </Routes>
              </Suspense>
            </RecipesProvider>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
