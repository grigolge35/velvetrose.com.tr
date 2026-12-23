/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { CategoryStoriesBar } from './components/CategoryStoriesBar';
import { ProductGrid } from './components/ProductGrid';
import { ExtraGiftsShowcase } from './components/ExtraGiftsShowcase';
import { SeoArticlesSection } from './components/SeoArticlesSection';
import { Footer } from './components/Footer';
import { ExtraGiftModal } from './components/ExtraGiftModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ArticleModal } from './components/ArticleModal';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { ScrollNavButtons } from './components/ScrollNavButtons';
import { LegalPolicyPage } from './components/LegalPolicyPage';
import { LEGAL_PATH_TO_TAB } from './components/LegalPoliciesModal';

function AppContent() {
  const { setActiveModal, placeOrder, products, setSelectedProductDetail } = useShop();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname.replace(/\/+$/, '') || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToPath = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path.replace(/\/+$/, '') || '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeLegalTab = LEGAL_PATH_TO_TAB[currentPath];

  useEffect(() => {
    // Google Ads / Merchant Center ürün bağlantısı (?urun=ID) desteği
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('urun');
    if (productId && products.length > 0) {
      const matched = products.find((p) => p.id === productId);
      if (matched) {
        setSelectedProductDetail(matched);
      }
    }
  }, [products, setSelectedProductDetail]);

  useEffect(() => {
    // PayTR ödeme dönüşü kontrolü (?payment=success veya ?payment=failed)
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment');
    if (paymentStatus === 'success') {
      try {
        const raw = localStorage.getItem('velvet_pending_paytr_order');
        if (raw) {
          const pending = JSON.parse(raw);
          if (pending?.orderData) {
            placeOrder(pending.orderData);
          }
          localStorage.removeItem('velvet_pending_paytr_order');
        }
      } catch (err) {
        console.error('PayTR sipariş tamamlama hatası:', err);
      }
      window.history.replaceState({}, '', window.location.pathname);
    } else if (paymentStatus === 'failed') {
      alert('Kart ödemesi tamamlanamadı veya banka tarafından onaylanmadı. Lütfen tekrar deneyiniz.');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [placeOrder]);

  useEffect(() => {
    // Secret keyboard shortcut: Ctrl + Shift + A or Alt + A
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) ||
        (e.altKey && (e.key === 'a' || e.key === 'A'))
      ) {
        e.preventDefault();
        setActiveModal('admin');
      }
    };

    // Secret URL detection (#admin or ?admin=1 / ?yonetim=1)
    const checkUrl = () => {
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      if (
        hash === '#admin' ||
        hash === '#yonetim' ||
        search.includes('admin=') ||
        search.includes('yonetim=')
      ) {
        setActiveModal('admin');
      }
    };

    checkUrl();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', checkUrl);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', checkUrl);
    };
  }, [setActiveModal]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#1C1917]">
      {/* Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1">
        {activeLegalTab ? (
          <LegalPolicyPage activeTab={activeLegalTab} onNavigate={navigateToPath} />
        ) : (
          <>
            <CategoryStoriesBar />
            <ProductGrid />
            <ExtraGiftsShowcase />
            <SeoArticlesSection />
          </>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Floating WhatsApp Quick Support Widget */}
      <WhatsAppFloatingButton />

      {/* Floating Scroll Up / Down Navigation Arrows */}
      <ScrollNavButtons />

      {/* All Interactive Modals & Drawers */}
      <ExtraGiftModal />
      <CartDrawer />
      <CheckoutModal />
      <OrderTrackingModal />
      <AdminPanelModal />
      <ProductDetailModal />
      <ArticleModal />
    </div>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <AppContent />
    </ShopProvider>
  );
}
