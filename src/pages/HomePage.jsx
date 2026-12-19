import { useEffect, useState } from 'react';
import { getHomepageProducts, preloadTools } from '../api/api';
import Hero from '../components/home/hero';
import OfficialSubscriptions from '../components/home/OfficialSubscriptions';
import ProductShowcase from '../components/home/ProductShowcase';
import SubscriptionOverview from '../components/home/SubscriptionOverview';
import TrustSection from '../components/home/TrustSection';
import HomeSupport from '../components/home/HomeSupport';

const initialSelection = { circle: [], featured: [], status: 'loading' };

export default function HomePage() {
  const [{ circle, featured, status }, setSelection] = useState(initialSelection);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status === 'ready') preloadTools();
  }, [status]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let fetching = false;
    let previous;

    async function refresh() {
      if (fetching) return;
      fetching = true;
      try {
        const products = await getHomepageProducts({ signal });
        const snapshot = JSON.stringify(products);
        if (signal.aborted || snapshot === previous) return;
        previous = snapshot;
        setSelection({
          circle: products.filter((product) => product.homepage_circle && (product.circle_icon || product.main_image)),
          featured: products.filter((product) => product.featured),
          status: 'ready',
        });
      } catch {
        if (!signal.aborted && !previous) setSelection({ ...initialSelection, status: 'error' });
      } finally {
        fetching = false;
      }
    }

    function onReturn() {
      if (!document.hidden) refresh();
    }
    refresh();
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [attempt]);

  function retry() {
    setSelection(initialSelection);
    setAttempt((value) => value + 1);
  }

  return (
    <div className="home-showroom">
      <Hero products={circle} loading={status === 'loading'} />
      <OfficialSubscriptions />
      {(featured.length > 0 || status === 'error') && (
        <ProductShowcase products={featured} onRetry={retry} />
      )}
      <SubscriptionOverview />
      <TrustSection />
      <HomeSupport />
    </div>
  );
}
