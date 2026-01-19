import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabase';
import { useAuth } from './AuthContext';

export interface Purchase {
  id: string;
  user_id: string;
  product_id: string;
  product_name: string;
  product_image?: string | null;
  price: number;
  quantity: number;
  seller_id: string;
  seller_username: string;
  seller_country?: string | null;
  seller_state?: string | null;
  seller_phone?: string | null;
  stripe_payment_intent_id?: string | null;
  stripe_session_id?: string | null;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  created_at: string;
}

interface PurchaseContextType {
  purchases: Purchase[];
  loading: boolean;
  error: string | null;
  fetchPurchases: () => Promise<void>;
  addPurchase: (purchase: Omit<Purchase, 'id' | 'created_at' | 'status'>) => Promise<void>;
  updatePurchaseStatus: (purchaseId: string, status: Purchase['status']) => Promise<void>;
}

const PurchaseContext = createContext<PurchaseContextType | undefined>(undefined);

export const PurchaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Obtener compras del usuario (MEMOIZADO)
  const fetchPurchases = useCallback(async () => {
    if (!user || !user.id) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('purchases')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      // Obtener información de vendedores de forma separada
      const purchasesData = data || [];
      const sellerIds = Array.from(new Set(purchasesData.map((p: any) => p.seller_id)));
      
      let sellersMap: { [key: string]: any } = {};
      if (sellerIds.length > 0) {
        const { data: sellersData } = await supabase
          .from('users')
          .select('id, username, phone, country, state')
          .in('id', sellerIds);
        
        sellersMap = Object.fromEntries(
          (sellersData || []).map(s => [s.id, s])
        );
      }
      
      // Mapear datos con información del vendedor
      const purchasesWithSellerInfo = purchasesData.map((purchase: any) => {
        const sellerInfo = sellersMap[purchase.seller_id];
        return {
          id: purchase.id,
          user_id: purchase.user_id,
          product_id: purchase.product_id,
          product_name: purchase.product_name,
          product_image: purchase.product_image,
          price: purchase.price,
          quantity: purchase.quantity,
          seller_id: purchase.seller_id,
          seller_username: sellerInfo?.username || 'Vendedor desconocido',
          seller_country: sellerInfo?.country || null,
          seller_state: sellerInfo?.state || null,
          seller_phone: sellerInfo?.phone || null,
          buyer_country: purchase.buyer_country,
          buyer_state: purchase.buyer_state,
          stripe_payment_intent_id: purchase.stripe_payment_intent_id,
          stripe_session_id: purchase.stripe_session_id,
          status: purchase.status,
          created_at: purchase.created_at,
        };
      });
      
      setPurchases(purchasesWithSellerInfo);
    } catch (err: any) {
      console.error('Error fetching purchases:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Agregar una compra (MEMOIZADO)
  const addPurchase = useCallback(async (purchase: Omit<Purchase, 'id' | 'created_at' | 'status'>) => {
    if (!user || !user.id) {
      setError('Usuario no logueado');
      console.error('No user logged in. Cannot create purchase.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('Iniciando compra para usuario:', user.id);

      // Crear la compra directamente sin verificar usuario
      // El usuario debe existir si llegó a este punto
      const { data, error: insertError } = await supabase
        .from('purchases')
        .insert([{
          ...purchase,
          user_id: user.id,
          status: 'pending',
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (insertError) {
        console.error('Error insertando compra:', insertError);
        console.log('Detalles del error:', {
          code: insertError.code,
          message: insertError.message,
          details: insertError.details,
        });
        throw insertError;
      }

      console.log('Compra creada exitosamente:', data);

      // Actualizar compras
      await fetchPurchases();
    } catch (err: any) {
      console.error('Error creating purchase:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, fetchPurchases]);

  // Actualizar estado de la compra (MEMOIZADO)
  const updatePurchaseStatus = useCallback(async (purchaseId: string, status: Purchase['status']) => {
    try {
      const { error: updateError } = await supabase
        .from('purchases')
        .update({ status })
        .eq('id', purchaseId);

      if (updateError) throw updateError;

      // Recargar todas las compras para reflejar el cambio
      if (!user || !user.id) return;
      
      const { data, error: fetchError } = await supabase
        .from('purchases')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      // Obtener información de vendedores
      const purchasesData = data || [];
      const sellerIds = Array.from(new Set(purchasesData.map((p: any) => p.seller_id)));
      
      let sellersMap: { [key: string]: any } = {};
      if (sellerIds.length > 0) {
        const { data: sellersData } = await supabase
          .from('users')
          .select('id, username, phone, country, state')
          .in('id', sellerIds);
        
        sellersMap = Object.fromEntries(
          (sellersData || []).map(s => [s.id, s])
        );
      }
      
      // Mapear con información del vendedor
      const purchasesWithSellerInfo = purchasesData.map((purchase: any) => {
        const sellerInfo = sellersMap[purchase.seller_id];
        return {
          id: purchase.id,
          user_id: purchase.user_id,
          product_id: purchase.product_id,
          product_name: purchase.product_name,
          product_image: purchase.product_image,
          price: purchase.price,
          quantity: purchase.quantity,
          seller_id: purchase.seller_id,
          seller_username: sellerInfo?.username || 'Vendedor desconocido',
          seller_country: sellerInfo?.country || null,
          seller_state: sellerInfo?.state || null,
          seller_phone: sellerInfo?.phone || null,
          buyer_country: purchase.buyer_country,
          buyer_state: purchase.buyer_state,
          stripe_payment_intent_id: purchase.stripe_payment_intent_id,
          stripe_session_id: purchase.stripe_session_id,
          status: purchase.status,
          created_at: purchase.created_at,
        };
      });
      
      setPurchases(purchasesWithSellerInfo);
    } catch (err: any) {
      console.error('Error updating purchase status:', err);
      setError(err.message);
      throw err;
    }
  }, [user]);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);

  return (
    <PurchaseContext.Provider value={{ purchases, loading, error, fetchPurchases, addPurchase, updatePurchaseStatus }}>
      {children}
    </PurchaseContext.Provider>
  );
};

export const usePurchases = (): PurchaseContextType => {
  const context = useContext(PurchaseContext);
  if (!context) throw new Error('usePurchases must be used within a PurchaseProvider');
  return context;
};
