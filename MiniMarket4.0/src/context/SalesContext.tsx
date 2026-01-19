import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabase';
import { useAuth } from './AuthContext';

export interface Sale {
  id: string;
  seller_id: string;
  product_id: string;
  product_name: string;
  product_image?: string | null;
  price: number;
  quantity: number;
  buyer_id: string;
  buyer_username: string;
  buyer_country?: string | null;
  buyer_state?: string | null;
  buyer_city?: string | null;
  buyer_address?: string | null;
  buyer_phone?: string | null;
  stripe_payment_intent_id?: string | null;
  stripe_session_id?: string | null;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  created_at: string;
}

interface SalesContextType {
  sales: Sale[];
  loading: boolean;
  error: string | null;
  fetchSales: () => Promise<void>;
  updateSaleStatus: (saleId: string, status: Sale['status']) => Promise<void>;
}

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export const SalesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Obtener ventas del vendedor (MEMOIZADO)
  const fetchSales = useCallback(async () => {
    if (!user || !user.id) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('purchases')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      // Obtener info de compradores de forma separada
      const salesData = data || [];
      const userIds = Array.from(new Set(salesData.map((s: any) => s.user_id)));
      
      let usersMap: { [key: string]: any } = {};
      if (userIds.length > 0) {
        const { data: usersData } = await supabase
          .from('users')
          .select('id, username, phone, address, city, country, state')
          .in('id', userIds);
        
        usersMap = Object.fromEntries(
          (usersData || []).map(u => [u.id, u])
        );
      }
      
      // Mapear datos para incluir el nombre y teléfono del comprador
      const salesWithBuyerInfo = salesData.map((sale: any) => {
        const buyerInfo = usersMap[sale.user_id];
        return {
          id: sale.id,
          seller_id: sale.seller_id,
          product_id: sale.product_id,
          product_name: sale.product_name,
          product_image: sale.product_image,
          price: sale.price,
          quantity: sale.quantity,
          buyer_id: sale.user_id,
          buyer_username: buyerInfo?.username || 'Comprador desconocido',
          buyer_country: buyerInfo?.country || sale.buyer_country || null,
          buyer_state: buyerInfo?.state || sale.buyer_state || null,
          buyer_city: buyerInfo?.city || null,
          buyer_address: buyerInfo?.address || null,
          buyer_phone: buyerInfo?.phone || null,
          stripe_payment_intent_id: sale.stripe_payment_intent_id,
          stripe_session_id: sale.stripe_session_id,
          status: sale.status,
          created_at: sale.created_at,
        };
      });
      
      setSales(salesWithBuyerInfo);
    } catch (err: any) {
      console.error('Error fetching sales:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Actualizar estado de la venta (MEMOIZADO)
  const updateSaleStatus = useCallback(async (saleId: string, status: Sale['status']) => {
    try {
      const { error: updateError } = await supabase
        .from('purchases')
        .update({ status })
        .eq('id', saleId);

      if (updateError) throw updateError;

      // Recargar todas las ventas para reflejar el cambio
      if (!user || !user.id) return;
      
      const { data, error: fetchError } = await supabase
        .from('purchases')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      // Obtener info de compradores
      const salesData = data || [];
      const userIds = Array.from(new Set(salesData.map((s: any) => s.user_id)));
      
      let usersMap: { [key: string]: any } = {};
      if (userIds.length > 0) {
        const { data: usersData } = await supabase
          .from('users')
          .select('id, username, phone, country, state, city, address')
          .in('id', userIds);
        
        usersMap = Object.fromEntries(
          (usersData || []).map(u => [u.id, u])
        );
      }
      
      // Mapear con info de compradores
      const salesWithBuyerInfo = salesData.map((sale: any) => {
        const buyerInfo = usersMap[sale.user_id];
        return {
          id: sale.id,
          seller_id: sale.seller_id,
          product_id: sale.product_id,
          product_name: sale.product_name,
          product_image: sale.product_image,
          price: sale.price,
          quantity: sale.quantity,
          buyer_id: sale.user_id,
          buyer_username: buyerInfo?.username || 'Comprador desconocido',
          buyer_country: buyerInfo?.country || sale.buyer_country || null,
          buyer_state: buyerInfo?.state || sale.buyer_state || null,
          buyer_city: buyerInfo?.city || null,
          buyer_address: buyerInfo?.address || null,
          buyer_phone: buyerInfo?.phone || null,
          stripe_payment_intent_id: sale.stripe_payment_intent_id,
          stripe_session_id: sale.stripe_session_id,
          status: sale.status,
          created_at: sale.created_at,
        };
      });
      
      setSales(salesWithBuyerInfo);
    } catch (err: any) {
      console.error('Error updating sale status:', err);
      setError(err.message);
      throw err;
    }
  }, [user]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  return (
    <SalesContext.Provider value={{ sales, loading, error, fetchSales, updateSaleStatus }}>
      {children}
    </SalesContext.Provider>
  );
};

export const useSales = (): SalesContextType => {
  const context = useContext(SalesContext);
  if (!context) throw new Error('useSales must be used within a SalesProvider');
  return context;
};
