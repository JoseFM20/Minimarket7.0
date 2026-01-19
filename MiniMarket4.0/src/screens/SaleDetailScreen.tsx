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
import { useSales } from '../context/SalesContext';
import { getStatusColor, getStatusIcon, getStatusLabel, getStatusDescription, canSellerConfirmShipment } from '../utils/orderStatus';

export const SaleDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { saleId } = route.params as { saleId: string };
  const { sales, loading, fetchSales, updateSaleStatus } = useSales();
  const [sale, setSale] = useState<any>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchSales();
  }, []);

  useEffect(() => {
    const foundSale = sales.find(s => s.id === saleId);
    setSale(foundSale);
  }, [sales, saleId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando detalles...</Text>
      </View>
    );
  }

  if (!sale) {
    return (
      <View style={styles.loadingContainer}>
        <MaterialCommunityIcons name="alert-circle-outline" size={48} color="#dc3545" />
        <Text style={styles.loadingText}>No se encontró la venta</Text>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Volver</Text>
        </TouchableOpacity>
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

  const saleDate = new Date(sale.created_at);
  const formattedDate = saleDate.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const totalPrice = sale.price * (sale.quantity || 1);

  return (
    <ScrollView style={styles.container}>
      {/* Estado de la venta */}
      <View style={[styles.statusSection, { borderLeftColor: getStatusColor(sale.status) }]}>
        <View style={styles.statusIconContainer}>
          <MaterialCommunityIcons
            name={getStatusIcon(sale.status)}
            size={32}
            color={getStatusColor(sale.status)}
          />
        </View>
        <View style={styles.statusInfo}>
          <Text style={styles.statusLabel}>{getStatusLabel(sale.status)}</Text>
          <Text style={styles.saleDate}>{formattedDate}</Text>
        </View>
      </View>

      {/* Producto */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Producto vendido</Text>
        <View style={styles.productContent}>
          {sale.product_image && (
            <Image
              source={{ uri: sale.product_image }}
              style={styles.productImage}
            />
          )}
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{sale.product_name}</Text>
            <View style={styles.quantityRow}>
              <Text style={styles.label}>Cantidad:</Text>
              <Text style={styles.value}>{sale.quantity || 1} unidades</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.label}>Precio unitario:</Text>
              <Text style={styles.priceValue}>${sale.price.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Resumen de pago */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Resumen de pago</Text>
        <View style={styles.priceBreakdown}>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Precio unitario:</Text>
            <Text style={styles.breakdownValue}>${sale.price.toFixed(2)}</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Cantidad:</Text>
            <Text style={styles.breakdownValue}>x{sale.quantity || 1}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Subtotal:</Text>
            <Text style={styles.breakdownValue}>${totalPrice.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total recibido</Text>
            <View style={styles.totalBox}>
              <MaterialCommunityIcons name="currency-usd" size={20} color="#fff" />
              <Text style={styles.totalValue}>{totalPrice.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Información del comprador */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Comprador</Text>
        <View style={styles.buyerContent}>
          <View style={styles.buyerIcon}>
            <MaterialCommunityIcons name="account-circle" size={40} color="#007AFF" />
          </View>
          <View style={styles.buyerInfo}>
            <Text style={styles.buyerLabel}>Nombre</Text>
            <Text style={styles.buyerName}>{sale.buyer_username}</Text>
            {sale.buyer_phone && (
              <>
                <Text style={[styles.buyerLabel, { marginTop: 8 }]}>Teléfono</Text>
                <Text style={styles.buyerPhone}>{sale.buyer_phone}</Text>
              </>
            )}
            {sale.buyer_address && (
              <>
                <Text style={[styles.buyerLabel, { marginTop: 8 }]}>Dirección</Text>
                <Text style={styles.buyerPhone}>{sale.buyer_address}</Text>
              </>
            )}
            {sale.buyer_city && (
              <>
                <Text style={[styles.buyerLabel, { marginTop: 8 }]}>Ciudad</Text>
                <Text style={styles.buyerPhone}>{sale.buyer_city}</Text>
              </>
            )}
            {sale.buyer_state && (
              <>
                <Text style={[styles.buyerLabel, { marginTop: 8 }]}>Estado/Región</Text>
                <Text style={styles.buyerPhone}>{sale.buyer_state}</Text>
              </>
            )}
            {sale.buyer_country && (
              <>
                <Text style={[styles.buyerLabel, { marginTop: 8 }]}>País</Text>
                <Text style={styles.buyerPhone}>{sale.buyer_country}</Text>
              </>
            )}
          </View>
        </View>
      </View>

      {/* ID de venta */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Información de la transacción</Text>
        <View style={styles.transactionInfo}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="identifier" size={18} color="#007AFF" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>ID de venta</Text>
              <Text style={styles.infoValue}>{sale.id}</Text>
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

      {/* Botón de confirmar envío */}
      {canSellerConfirmShipment(sale.status) && (
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.shipButton}
            onPress={() => {
              Alert.alert(
                'Confirmar envío',
                '¿Confirmas que has enviado este pedido?',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Confirmar',
                    onPress: async () => {
                      setUpdating(true);
                      try {
                        await updateSaleStatus(sale.id, 'shipped');
                        Alert.alert('Éxito', 'Envío confirmado correctamente');
                      } catch (err) {
                        Alert.alert('Error', 'No se pudo confirmar el envío');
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
                <MaterialCommunityIcons name="truck-delivery" size={18} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.shipButtonText}>Confirmar envío</Text>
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
  saleDate: {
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
    backgroundColor: '#28a745',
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
  buyerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  buyerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f4f8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyerInfo: {
    flex: 1,
  },
  buyerLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  buyerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  buyerPhone: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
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
  shipButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  shipButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  spacing: {
    height: 20,
  },
  backButton: {
    marginTop: 16,
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
