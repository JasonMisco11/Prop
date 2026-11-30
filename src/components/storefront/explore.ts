// Server helpers shared by /shop and /category/[slug] (plan 08): the sidebar's sport links, the
// headline label per scope, and the parsed URL in the shape ShopView renders before it hydrates.
import type { ShopUrlState } from '../../wix/storefront/shop-url';
import type { Category } from '../../wix/storefront/types';
import type { ShopUrlView } from './ShopView';

/** The parent category whose children are the store's styles (plan 15; was `sports`). */
export const STYLE_PARENT_SLUG = 'styles';

const POSSESSIVE: Record<string, string> = { men: "Men's", women: "Women's", kids: "Kids'" };

/** "All", then the style parent's children (Dresses, Shirts, Suits) in the merchant's order, each with Wix's direct product count. */
export function sneakerNav(categories: Category[], sportsId: string | null, currentId: string | null) {
  const sports = categories
    .filter((c) => sportsId !== null && c.parentId === sportsId)
    .sort((a, b) => a.index - b.index || a.name.localeCompare(b.name));
  return [
    { label: 'All', href: '/shop', count: null, current: currentId === null || currentId === sportsId },
    ...sports.map((c) => ({ label: c.name, href: `/category/${c.slug}`, count: c.productCount, current: c.id === currentId })),
  ];
}

/** A style's name for a count of one: "1 Dress". Unlisted names stay as the merchant wrote them. */
const SINGULAR: Record<string, string> = { dresses: 'Dress', shirts: 'Shirt', suits: 'Suit' };

/** The headline's words after the count: "Styles", "Dresses", "Men's Styles", "New Arrivals". */
export function scopeLabel(category: Category | null, sportsId: string | null): { one: string; many: string } {
  const styles = (prefix = '') => ({ one: `${prefix}Style`, many: `${prefix}Styles` });
  if (!category || category.id === sportsId) return styles();
  if (sportsId !== null && category.parentId === sportsId) return { one: SINGULAR[category.slug] ?? category.name, many: category.name };
  if (POSSESSIVE[category.slug]) return styles(`${POSSESSIVE[category.slug]} `);
  if (category.slug === 'new-arrivals') return { one: 'New Arrival', many: 'New Arrivals' };
  if (category.slug === 'popular') return styles('Popular ');
  return { one: category.name, many: category.name };
}

/** The URL selection as ShopView shows it until the store has started; mirrors the store's hasActiveFilters. */
export function urlView(state: ShopUrlState): ShopUrlView {
  const num = (value: number | string | undefined) => {
    if (value == null || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  };
  const search = state.search?.trim() ?? '';
  return {
    search: state.search ?? '',
    minPrice: num(state.minPrice),
    maxPrice: num(state.maxPrice),
    choiceIds: state.choiceIds,
    hasFilters: state.choiceIds.length > 0 || !!state.inStockOnly || state.minPrice != null || state.maxPrice != null || search !== '',
  };
}
