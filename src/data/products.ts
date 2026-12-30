/**
 * Product order and stable ids. Copy lives in src/i18n/<lang>/home.json under products.items.
 */
export type ProductId = 'dispatch' | 'recall' | 'daybook';

export interface Product {
  id: ProductId;
}

export const products: Product[] = [
  { id: 'dispatch' },
  { id: 'recall' },
  { id: 'daybook' },
];
