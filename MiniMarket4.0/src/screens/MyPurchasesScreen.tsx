import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePurchases } from '../context/PurchaseContext';

export const MyPurchasesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { purchases, loading, fetchPurchases } = usePurchases();

  // Recargar compras cada vez que la pantalla obtiene el foco
  useFocusEffect(
    React.useCallback(() => {
      fetchPurchases();
    }, [fetchPurchases])
  );

  useEffect(() => {
    fetchPurchases();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return '#28a745';
      case 'pending':
        return '#ff9800';
      case 'cancelled':
        return '#dc3545';
      default:
        return '#007AFF';
    }
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.purchaseCard}
      onPress={() => navigation.navigate('PurchaseDetail', { purchaseId: item.id })}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.product_image }} style={styles.productImage} />
      <View style={styles.purchaseInfo}>
        <Text style={styles.productName}>{item.product_name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <MaterialCommunityIcons
              name={item.status === 'delivered' ? 'check-circle' : item.status === 'shipped' ? 'truck-delivery-outline' : 'clock-outline'}
              size={14}
              color="#fff"
              style={{ marginRight: 4 }}
            />
            <Text style={styles.statusText}>
              {item.status === 'delivered' ? 'Entregado' : item.status === 'shipped' ? 'En camino' : 'Pendiente'}
            </Text>
          </View>
        </View>
        <Text style={styles.quantityDate}>
          {item.quantity} unidad{item.quantity > 1 ? 'es' : ''} • {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color="#ccc" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando compras...</Text>
      </View>
    );
  }

  if (purchases.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No tienes compras realizadas</Text>
        <Text style={styles.emptySubtext}>
          Comienza a explorar productos disponibles
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={purchases}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  listContainer: { padding: 16, paddingBottom: 40 },
  purchaseCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    alignItems: 'center',
    paddingRight: 12,
  },
  productImage: { width: 100, height: 100, backgroundColor: '#e0e0e0' },
  purchaseInfo: { flex: 1, padding: 12, justifyContent: 'space-between' },
  productName: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 8 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  price: { fontSize: 16, fontWeight: '700', color: '#007AFF' },
  statusBadge: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: 'center',
  },
  statusText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  quantityDate: { fontSize: 12, color: '#999' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#666', marginBottom: 8, textAlign: 'center' },
  emptySubtext: { fontSize: 14, color: '#999', textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: '#666' },
});
