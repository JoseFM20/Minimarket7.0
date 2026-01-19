import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../config/supabase';
import { useAuth } from './AuthContext';

export interface CartItem {
  id: string;              // id del cartitem
  product_id: string;
  name: string;
  price: number;
  image: string;
  seller_username: string;
  seller_country: string;
  seller_state: string;
  seller_id?: string;      // ID del vendedor
  quantity: number;
  stock?: number;          // Stock disponible del producto
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: any) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number, maxStock?: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  /* ==============================
     CARGAR CARRITO (MEMOIZADO)
  ============================== */
  const loadCart = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cartitem')
        .select('*')
        .eq('user_id', user.id);

      if (!error && data) {
        // Obtener stock de todos los productos en una sola query
        const productIds = [...new Set(data.map(item => item.product_id).filter(Boolean))];
        
        let stockMap: Record<string, number> = {};
        if (productIds.length > 0) {
          try {
            const { data: products, error: productError } = await supabase
              .from('product')
              .select('id, stock')
              .in('id', productIds);
            
            if (!productError && products) {
              stockMap = Object.fromEntries(
                products.map((p: any) => [p.id, p.stock])
              );
            }
          } catch (err) {
            console.error('Error loading product stock:', err);
          }
        }
        
        // Actualizar items con stock
        const itemsWithStock = data.map((item: any) => ({
          ...item,
          stock: stockMap[item.product_id] || item.stock || 0,
        }));
        
        // Actualizar inteligentemente: mantener cantidad local si es más reciente
        setCartItems(prevItems => {
          return itemsWithStock.map(newItem => {
            const existingItem = prevItems.find(p => p.id === newItem.id);
            // Si el item existe localmente, mantener su cantidad pero actualizar stock
            if (existingItem) {
              return {
                ...newItem,
                quantity: existingItem.quantity, // Mantener la cantidad del usuario
              };
            }
            return newItem;
          });
        });
      }
    } catch (err) {
      console.error('Error loading cart:', err);
    }
  }, [user]);

  useEffect(() => {
    loadCart();
    
    // Recargar el carrito cada 10 segundos (en lugar de 2) para evitar memory leak
    const interval = setInterval(() => {
      loadCart();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadCart]);

  /* ==============================
     ELIMINAR ITEM (MEMOIZADO)
  ============================== */
  const removeFromCart = useCallback(async (cartItemId: string) => {
    await supabase
      .from('cartitem')
      .delete()
      .eq('id', cartItemId);

    await loadCart();
  }, [loadCart]);

  /* ==============================
     ACTUALIZAR CANTIDAD (MEMOIZADO)
  ============================== */
  const updateQuantity = useCallback(async (cartItemId: string, quantity: number, maxStock?: number) => {
    if (quantity < 1) {
      await removeFromCart(cartItemId);
      return;
    }

    if (maxStock && quantity > maxStock) {
      throw new Error(`Solo hay ${maxStock} unidades disponibles`);
    }

    // Actualizar el estado local inmediatamente para que sea responsive
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === cartItemId ? { ...item, quantity } : item
      )
    );

    // Actualizar en la BD sin esperar
    await supabase
      .from('cartitem')
      .update({ quantity })
      .eq('id', cartItemId);
  }, [removeFromCart]);

  /* ==============================
     AGREGAR PRODUCTO (MEMOIZADO)
  ============================== */
  const addToCart = useCallback(async (product: any) => {
    if (!user) return;

    const existing = cartItems.find(
      item => item.product_id === product.id
    );

    if (existing) {
      const newQuantity = existing.quantity + 1;
      if (newQuantity > product.stock) {
        throw new Error(`Solo hay ${product.stock} unidades disponibles`);
      }
      await updateQuantity(existing.id, newQuantity);
      return;
    }

    await supabase.from('cartitem').insert({
      user_id: user.id,
      product_id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      seller_username: product.sellerUsername,
      seller_id: product.sellerId,
      seller_country: product.sellerCountry,
      seller_state: product.sellerState,
      quantity: 1,
      stock: product.stock,
    });

    await loadCart();
  }, [user, cartItems, loadCart, updateQuantity]);

  /* ==============================
     VACIAR CARRITO (MEMOIZADO)
  ============================== */
  const clearCart = useCallback(async () => {
    if (!user) return;

    await supabase
      .from('cartitem')
      .delete()
      .eq('user_id', user.id);

    setCartItems([]);
  }, [user]);

  const getTotalPrice = useCallback(() =>
    cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const getTotalItems = useCallback(() =>
    cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
