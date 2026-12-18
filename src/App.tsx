import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';

import { CartToast } from './components/CartToast';
import { FeedbackModal } from './components/FeedbackModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ScrollTopButton } from './components/ScrollTopButton';
import { catalogCategories } from './data/catalog';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { ComparePage } from './pages/ComparePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';
import { SearchPage } from './pages/SearchPage';
import { CartProvider } from './state/cart';
import { CompareProvider } from './state/compare';
import { FavoritesProvider } from './state/favorites';
import { QuickOrderProvider } from './state/quickOrder';

/** При переходе на другую страницу поднимаемся к её началу. */
function ScrollToTopOnNavigate() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return null;
}

/** Каркас приложения: шапка, страницы по маршрутам, футер и модальные окна. */
function AppLayout() {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const openFeedback = useCallback(() => setIsFeedbackOpen(true), []);
  const closeFeedback = useCallback(() => setIsFeedbackOpen(false), []);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <ScrollToTopOnNavigate />
      <Header categories={catalogCategories} onOpenFeedback={openFeedback} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenFeedback={openFeedback} />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:categoryId" element={<CatalogPage />} />
          <Route path="/catalog/:categoryId/:groupId" element={<CatalogPage />} />
          <Route path="/catalog/:categoryId/:groupId/:productId" element={<ProductPage onOpenFeedback={openFeedback} />} />
          <Route path="/cart" element={<CartPage onOpenFeedback={openFeedback} />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/compare" element={<ComparePage />} />
          {/* Остальные ссылки демо пока ведут на главную. */}
          <Route path="*" element={<HomePage onOpenFeedback={openFeedback} />} />
        </Routes>
      </main>

      <Footer onOpenFeedback={openFeedback} />
      <ScrollTopButton />
      <CartToast />
      <FeedbackModal open={isFeedbackOpen} onClose={closeFeedback} />
    </div>
  );
}

/** Точка входа: роутер и провайдер корзины. */
export default function App() {
  // На GitHub Pages приложение живёт в подпути (например, `/ComTermo-Cart/`),
  // поэтому basename берём из base Vite — локально это корень `/`.
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <BrowserRouter basename={basename}>
      <FavoritesProvider>
        <CompareProvider>
          <CartProvider>
            <QuickOrderProvider>
              <AppLayout />
            </QuickOrderProvider>
          </CartProvider>
        </CompareProvider>
      </FavoritesProvider>
    </BrowserRouter>
  );
}
