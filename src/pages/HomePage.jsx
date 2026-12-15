import Hero from '../components/home/hero';
import OfficialSubscriptions from '../components/home/OfficialSubscriptions';
import ProductShowcase from '../components/home/ProductShowcase';
import SubscriptionOverview from '../components/home/SubscriptionOverview';
import TrustSection from '../components/home/TrustSection';
import HomeSupport from '../components/home/HomeSupport';

export default function HomePage() {
  return (
    <div className="home-showroom">
      <Hero />
      <OfficialSubscriptions />
      <ProductShowcase />
      <SubscriptionOverview />
      <TrustSection />
      <HomeSupport />
    </div>
  );
}
