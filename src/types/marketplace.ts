import { MarketplaceListing } from './index';

export interface MarketplaceFilters {
  category: string | null;
  price: string | null;
  searchQuery: string;
}

// Расширение существующего типа MarketplaceListing для использования в компонентах
export interface MarketplaceListingWithStats extends MarketplaceListing {
  sellerUsername: string;
  sellerHandle: string;
  stats: {
    comments: number;
    reposts: number;
    likes: number;
  };
  imageColor?: string;
}

