import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getPrimaryProductImage } from '../services/farmService';
import type { CartItem, CartTotals, Product } from '../types';

const CART_STORAGE_KEY = 'ferme_ishan_cart_v1';

interface CartContextValue {
  items: CartItem[];
  totals: CartTotals;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.product_id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity >= 1
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    const safeQty = Math.max(product.min_quantity || 1, Math.floor(quantity));
    const primaryImage = getPrimaryProductImage(product);
    const isPriceOnRequest =
      product.price_on_request || product.price === null || product.price <= 0;

    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        const nextQty = existing.quantity + safeQty;
        const capped =
          product.stock_quantity !== null && product.stock_quantity >= 0
            ? Math.min(nextQty, Math.max(existing.quantity, product.stock_quantity))
            : nextQty;
        return prev.map((i) =>
          i.product_id === product.id
            ? {
                ...i,
                name: product.name,
                price: isPriceOnRequest ? null : product.price,
                price_on_request: isPriceOnRequest,
                unit: product.unit,
                quantity: capped,
                stock_quantity: product.stock_quantity,
              }
            : i
        );
      }

      const cappedNew =
        product.stock_quantity !== null && product.stock_quantity > 0
          ? Math.min(safeQty, product.stock_quantity)
          : safeQty;

      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          slug: product.slug,
          category_name: product.category?.name ?? 'Catalogue',
          image_url: primaryImage?.image_url ?? null,
          price: isPriceOnRequest ? null : product.price,
          price_on_request: isPriceOnRequest,
          unit: product.unit,
          min_quantity: product.min_quantity || 1,
          quantity: cappedNew,
          stock_quantity: product.stock_quantity,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.product_id !== productId);
      }
      return prev.map((item) => {
        if (item.product_id !== productId) return item;
        const minQty = item.min_quantity || 1;
        let next = Math.max(minQty, Math.floor(quantity));
        if (item.stock_quantity !== null && item.stock_quantity > 0) {
          next = Math.min(next, item.stock_quantity);
        }
        return { ...item, quantity: next };
      });
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo<CartTotals>(() => {
    let knownSubtotal = 0;
    let pricedItemsCount = 0;
    let priceOnRequestItemsCount = 0;
    let totalItemsCount = 0;

    for (const item of items) {
      totalItemsCount += item.quantity;
      if (item.price_on_request || item.price === null || item.price <= 0) {
        priceOnRequestItemsCount += 1;
      } else {
        pricedItemsCount += 1;
        knownSubtotal += item.price * item.quantity;
      }
    }

    return {
      knownSubtotal,
      hasPriceOnRequest: priceOnRequestItemsCount > 0,
      pricedItemsCount,
      priceOnRequestItemsCount,
      totalItemsCount,
    };
  }, [items]);

  const value = useMemo(
    () => ({ items, totals, addItem, updateQuantity, removeItem, clearCart }),
    [items, totals, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart doit être utilisé dans un CartProvider.');
  }
  return ctx;
}
