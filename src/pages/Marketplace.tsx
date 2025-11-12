import { useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { FilterSidebar } from '../components/marketplace/FilterSidebar';
import { ProductFeed } from '../components/marketplace/ProductFeed';
import { MarketplaceFilters } from '../types/marketplace';
import { router } from '../lib/router';

export default function Marketplace() {
  const [filters, setFilters] = useState<MarketplaceFilters>({
    category: null,
    price: null,
    searchQuery: '',
  });
  const [currentRoute, setCurrentRoute] = useState(router.getCurrentRoute());

  useEffect(() => {
    const unsubscribe = router.subscribe((route) => {
      setCurrentRoute(route);
    });
    return unsubscribe;
  }, []);

  return (
    <AppLayout
      currentRoute={currentRoute}
      rightSidebar={
        <FilterSidebar
          currentFilters={filters}
          onFiltersChange={setFilters}
        />
      }
    >
      <ProductFeed filters={filters} />
    </AppLayout>
  );
}
