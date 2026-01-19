import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePurchases } from '../context/PurchaseContext';
import { getStatusColor, getStatusIcon, getStatusLabel, getStatusDescription, canBuyerConfirmDelivery } from '../utils/orderStatus';

export const PurchaseDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { purchaseId } = route.params as { purchaseId: string };
  const { purchases, loading, fetchPurchases, updatePurchaseStatus } = usePurchases();
  const [purchase, setPurchase] = useState<any>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchPurchases();
  }, []);

  useEffect(() => {
    const foundPurchase = purchases.find(p => p.id === purchaseId);
    setPurchase(foundPurchase);
  }, [purchases, purchaseId]);

  if (loading || !purchase) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando detalles...</Text>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#ff9800';
      case 'shipped':
        return '#2196F3';
      case 'delivered':
        return '#28a745';
      case 'cancelled':
        return '#dc3545';
      case 'refunded':
        return '#6c757d';
      default:
        return '#007AFF';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return 'clock-outline';
      case 'shipped':
        return 'truck-delivery-outline';
      case 'delivered':
        return 'check-circle';
      case 'cancelled':
        return 'close-circle';
      case 'refunded':
        return 'undo';
      default:
        return 'information-outline';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendiente de envío';
      case 'shipped':
        return 'Enviado';
      case 'delivered':
        return 'Entregado';
      case 'cancelled':
        return 'Cancelado';
      case 'refunded':
        return 'Reembolsado';
      default:
        return 'Desconocido';
    }
  };

  const purchaseDate = new Date(purchase.created_at);
  const formattedDate = purchaseDate.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const totalPrice = purchase.price * purchase.quantity;

  return (
    <ScrollView style={styles.container}>
      {/* Estado de la compra */}
      <View style={[styles.statusSection, { borderLeftColor: getStatusColor(purchase.status) }]}>
        <View style={styles.statusIconContainer}>
          <MaterialCommunityIcons
            name={getStatusIcon(purchase.status)}
            size={32}
            color={getStatusColor(purchase.status)}
          />
        </View>
        <View style={styles.statusInfo}>
          <Text style={styles.statusLabel}>{getStatusLabel(purchase.status)}</Text>
          <Text style={styles.purchaseDate}>{formattedDate}</Text>
        </View>
      </View>

      {/* Producto */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Producto</Text>
        <View style={styles.productContent}>
          <Image
            source={{ uri: purchase.product_image }}
            style={styles.productImage}
          />
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{purchase.product_name}</Text>
            <View style={styles.quantityRow}>
              <Text style={styles.label}>Cantidad:</Text>
              <Text style={styles.value}>{purchase.quantity} unidades</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.label}>Precio unitario:</Text>
              <Text style={styles.priceValue}>${purchase.price.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Resumen de precios */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Resumen de pago</Text>
        <View style={styles.priceBreakdown}>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Precio unitario:</Text>
            <Text style={styles.breakdownValue}>${purchase.price.toFixed(2)}</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Cantidad:</Text>
            <Text style={styles.breakdownValue}>x{purchase.quantity}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Subtotal:</Text>
            <Text style={styles.breakdownValue}>${totalPrice.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total pagado</Text>
            <View style={styles.totalBox}>
              <MaterialCommunityIcons name="currency-usd" size={20} color="#fff" />
              <Text style={styles.totalValue}>{totalPrice.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Información del vendedor */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Vendedor</Text>
        <View style={styles.sellerContent}>
          <View style={styles.sellerIcon}>
            <MaterialCommunityIcons name="account-circle" size={40} color="#007AFF" />
          </View>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{purchase.seller_username}</Text>
            {purchase.seller_country && (
              <View style={styles.sellerLocation}>
                <MaterialCommunityIcons name="map-marker" size={14} color="#666" />
                <Text style={styles.sellerLocationText}>
                  {purchase.seller_country}
                  {purchase.seller_state ? `, ${purchase.seller_state}` : ''}
                </Text>
              </View>
            )}
            {purchase.seller_phone && (
              <View style={styles.sellerPhone}>
                <MaterialCommunityIcons name="phone" size={14} color="#666" />
                <Text style={styles.sellerPhoneText}>{purchase.seller_phone}</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* ID de compra */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Información de la transacción</Text>
        <View style={styles.transactionInfo}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="identifier" size={18} color="#007AFF" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>ID de compra</Text>
              <Text style={styles.infoValue}>{purchase.id}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar" size={18} color="#007AFF" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Fecha</Text>
              <Text style={styles.infoValue}>{formattedDate}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Botón de confirmar entrega */}
      {canBuyerConfirmDelivery(purchase.status) && (
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => {
              Alert.alert(
                'Confirmar entrega',
                '¿Confirmas que has recibido el pedido?',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Confirmar',
                    onPress: async () => {
                      setUpdating(true);
                      try {
                        await updatePurchaseStatus(purchase.id, 'delivered');
                        Alert.alert('Éxito', 'Entrega confirmada correctamente');
                      } catch (err) {
                        Alert.alert('Error', 'No se pudo confirmar la entrega');
                      } finally {
                        setUpdating(false);
                      }
                    },
                  },
                ]
              );
            }}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <MaterialCommunityIcons name="check-circle" size={18} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.confirmButtonText}>Confirmar que he recibido</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.spacing} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  statusSection: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  statusIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f4f8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  purchaseDate: {
    fontSize: 12,
    color: '#666',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  productContent: {
    flexDirection: 'row',
    gap: 12,
  },
  productImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
  },
  productInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#007AFF',
  },
  priceBreakdown: {
    gap: 10,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  breakdownLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  breakdownValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#e8e8e8',
    marginVertical: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  totalBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  sellerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sellerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f4f8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 6,
  },
  sellerLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sellerLocationText: {
    fontSize: 12,
    color: '#666',
  },
  sellerPhone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  sellerPhoneText: {
    fontSize: 12,
    color: '#666',
  },
  transactionInfo: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    fontFamily: 'monospace',
  },
  confirmButton: {
    backgroundColor: '#28a745',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  spacing: {
    height: 20,
  },
});
