
// Yelp Data Types
export interface YelpBusiness {
  id: string;
  name: string;
  image_url: string;
  rating: number;
  price?: string;
  categories: { alias: string; title: string }[];
  review_count: number;
  location: {
    address1: string;
    city: string;
  };
  // Extended attributes for GenUI logic
  amenities?: {
    wifi?: boolean;
    restroom_type?: string;
    payment_types?: string[];
  };
  review_highlights?: string[];
}

// GenUI Schema Types
export interface GenUICard {
  id: string;
  label: string;
  icon?: string; 
  image_source?: string;
  tts_text: string;
  modifiers: string[];
  // 'danger' style for error reporting
  style?: 'default' | 'danger' | 'accent'; 
}

export interface GenUISection {
  title: string;
  category: 'menu' | 'service' | 'logistics' | 'issues' | 'payment';
  cards: GenUICard[];
}

export interface GenUISchema {
  theme: string;
  placeName: string;
  sections: GenUISection[];
}

export interface SearchState {
  query: string;
  status: 'idle' | 'searching_yelp' | 'results_found' | 'generating_ui' | 'ready' | 'error';
  results?: YelpBusiness[];
  error?: string;
}
