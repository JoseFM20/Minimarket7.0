import { useState, useCallback } from 'react';
import { Purchase } from '../types';
import { STORAGE_KEYS } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../config/supabase';

export const usePurchases = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPurchases = useCallback(async () => {
    setLoading(true);
    try {
      // Obtener compras donde el usuario es el vendedor (vendedor's sales)
      const { data, error: fetchError } = await supabase
        .from('purchases')
        .select('*')
        .eq('seller_id', user?.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      // Obtener información de compradores
      const purchasesData = data || [];
      const buyerIds = Array.from(new Set(purchasesData.map((p: any) => p.user_id)));
      
      let buyersMap: { [key: string]: any } = {};
      if (buyerIds.length > 0) {
        const { data: buyersData } = await supabase
          .from('users')
          .select('id, username, phone')
          .in('id', buyerIds);
        
        buyersMap = Object.fromEntries(
          (buyersData || []).map(b => [b.id, b])
        );
      }

      // Mapear con información del comprador
      const formattedPurchases = purchasesData.map((purchase: any) => {
        const buyerInfo = buyersMap[purchase.user_id];
        return {
          id: purchase.id,
          user_id: purchase.user_id,
          product_id: purchase.product_id,
          product_name: purchase.product_name,
          product_image: purchase.product_image || null,
          price: purchase.price,
          quantity: purchase.quantity,
          seller_id: purchase.seller_id,
          seller_username: user?.username || 'Vendedor desconocido',
          seller_country: user?.country || null,
          seller_state: user?.state || null,
          seller_phone: user?.phone || null,
          buyer_country: purchase.buyer_country,
          buyer_state: purchase.buyer_state,
          stripe_payment_intent_id: purchase.stripe_payment_intent_id,
          stripe_session_id: purchase.stripe_session_id,
          status: purchase.status,
          created_at: purchase.created_at,
        };
      });

      setPurchases(formattedPurchases);
      setError(null);
    } catch (err) {
      console.error('Error al cargar compras:', err);
      setError('Error al cargar compras');
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.username, user?.country, user?.state, user?.phone]);

  const getSellerPurchases = useCallback(() => {
    return purchases.filter(purchase => purchase.seller_id === user?.id);
  }, [purchases, user?.id]);

  return {
    purchases,
    loading,
    error,
    loadPurchases,
    getSellerPurchases,
  };
};