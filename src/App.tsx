import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AdminAccountPage } from './admin/AdminAccountPage';
import { AdminCategoriesPage } from './admin/AdminCategoriesPage';
import { AdminDashboardPage } from './admin/AdminDashboardPage';
import { AdminLayout } from './admin/AdminLayout';
import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminOrdersPage } from './admin/AdminOrdersPage';
import { AdminProductsPage } from './admin/AdminProductsPage';
import { AdminSettingsPage } from './admin/AdminSettingsPage';
import { ProtectedAdminRoute } from './admin/ProtectedAdminRoute';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FarmProvider } from './context/FarmContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './layouts/PublicLayout';
import { AboutPage } from './pages/AboutPage';
import { CartPage } from './pages/CartPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastProvider>
        <AuthProvider>
          <FarmProvider>
            <CartProvider>
              <Routes>
                {/* Interface publique */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/boutique" element={<ShopPage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/produit/:slug" element={<ProductDetailPage />} />
                  <Route path="/panier" element={<CartPage />} />
                  <Route path="/commande" element={<CheckoutPage />} />
                  <Route path="/a-propos" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/mentions-legales" element={<LegalPage />} />
                  <Route path="/politique-confidentialite" element={<PrivacyPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Connexion administrateur */}
                <Route path="/admin/connexion" element={<AdminLoginPage />} />

                {/* Espace administrateur privé et protégé */}
                <Route path="/admin" element={<ProtectedAdminRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="produits" element={<AdminProductsPage />} />
                    <Route path="categories" element={<AdminCategoriesPage />} />
                    <Route path="commandes" element={<AdminOrdersPage />} />
                    <Route path="parametres" element={<AdminSettingsPage />} />
                    <Route path="compte" element={<AdminAccountPage />} />
                  </Route>
                </Route>
              </Routes>
            </CartProvider>
          </FarmProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
