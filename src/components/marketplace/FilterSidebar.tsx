import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '../ui/input';
import { MarketplaceFilters } from '../../types/marketplace';
import { mockMarketplaceCategories } from '../../lib/mockDataEntertainment';

interface CategoryItem {
  id: string;
  name: string;
  subtitle?: string;
  count?: number;
}

const mockPriceFilters: CategoryItem[] = [
  { id: 'low', name: 'Доступно каждому', subtitle: 'до 5 000 ₽' },
  { id: 'medium', name: 'Средний класс', subtitle: '5 000 - 20 000 ₽' },
  { id: 'high', name: 'Для партноменклатуры', subtitle: 'от 20 000 ₽' },
];

const CategoryWidget = ({ 
  title, 
  items, 
  onSelect, 
  selectedId 
}: { 
  title: string;
  items: CategoryItem[];
  onSelect: (id: string | null) => void;
  selectedId: string | null;
}) => (
  <div className="bg-muted rounded-2xl border border-border mb-4 overflow-hidden">
    <h2 className="font-black text-xl px-4 py-3 border-b border-border text-foreground">
      {title}
    </h2>
    {items.map((item) => (
      <div 
        key={item.id} 
        className={`px-4 py-3 hover:bg-accent cursor-pointer transition-colors flex justify-between items-center ${
          selectedId === item.id ? 'bg-accent' : ''
        }`}
        onClick={() => onSelect(item.id === selectedId ? null : item.id)}
      >
        <div>
          {item.subtitle && (
            <div className="text-muted-foreground text-sm">{item.subtitle}</div>
          )}
          <div className="font-bold text-foreground">{item.name}</div>
        </div>
        {item.count !== undefined && (
          <div className="text-muted-foreground text-sm">{item.count} шт.</div>
        )}
      </div>
    ))}
    <div 
      className="px-4 py-4 text-primary hover:bg-accent cursor-pointer transition-colors text-[15px]"
      onClick={() => onSelect(null)}
    >
      {selectedId ? 'Сбросить фильтр' : 'Показать все'}
    </div>
  </div>
);

interface FilterSidebarProps {
  currentFilters: MarketplaceFilters;
  onFiltersChange: (filters: MarketplaceFilters) => void;
}

export function FilterSidebar({ currentFilters, onFiltersChange }: FilterSidebarProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...currentFilters, searchQuery: e.target.value });
  };

  const handleCategorySelect = (categoryId: string | null) => {
    onFiltersChange({ 
      ...currentFilters, 
      category: currentFilters.category === categoryId ? null : categoryId 
    });
  };

  const handlePriceSelect = (priceId: string | null) => {
    onFiltersChange({ 
      ...currentFilters, 
      price: currentFilters.price === priceId ? null : priceId 
    });
  };

  // Преобразуем категории в нужный формат
  const categoryItems: CategoryItem[] = mockMarketplaceCategories.map(cat => ({
    id: cat.id,
    name: cat.name,
    count: cat.listingsCount,
  }));

  return (
    <>
      {/* Search Bar */}
      <div className="sticky top-0 bg-background pb-3 z-20">
        <div className="group relative">
          <Search className="w-5 h-5 absolute left-4 top-3 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Поиск товаров" 
            value={currentFilters.searchQuery}
            onChange={handleSearchChange}
            className="w-full bg-input border-transparent group-focus-within:bg-background group-focus-within:border-primary rounded-full py-3 pl-12 pr-4 text-foreground placeholder:text-muted-foreground outline-none transition-all"
          />
        </div>
      </div>

      {/* Filters Widget */}
      <CategoryWidget 
        title="Категории Госплана"
        items={categoryItems}
        selectedId={currentFilters.category}
        onSelect={handleCategorySelect}
      />

      <CategoryWidget 
        title="Ценовая политика"
        items={mockPriceFilters}
        selectedId={currentFilters.price}
        onSelect={handlePriceSelect}
      />

      <div className="text-muted-foreground text-[13px] px-4 flex flex-wrap gap-x-3 gap-y-1">
        <span>Условия</span>
        <span>Политика партии</span>
        <span>Cookie Госстандарт</span>
        <span>© 2025 USSR X Corp.</span>
      </div>
    </>
  );
}

