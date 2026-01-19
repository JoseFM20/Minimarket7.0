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
import { useSales } from '../context/SalesContext';

export const MySalesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { sales, loading, fetchSales } = useSales();

  // Recargar ventas cada vez que la pantalla obtiene el foco
  useFocusEffect(
    React.useCallback(() => {
      fetchSales();
    }, [fetchSales])
  );

  useEffect(() => {
    try {
      fetchSales();
    } catch (error) {
      console.error('Error loading sales:', error);
    }
  }, [fetchSales]);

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
      style={styles.saleCard}
      onPress={() => navigation.navigate('SaleDetail', { saleId: item.id })}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.product_image }} style={styles.productImage} />
      <View style={styles.saleInfo}>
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
              {item.status === 'delivered' ? 'Entregada' : item.status === 'shipped' ? 'Enviada' : 'Pendiente'}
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
        <Text style={styles.loadingText}>Cargando ventas...</Text>
      </View>
    );
  }

  if (sales.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No tienes ventas realizadas</Text>
        <Text style={styles.emptySubtext}>
          Crea productos y espera a que los compren
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={sales}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />
    </View>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  listContainer: {
    paddingVertical: 8,
  },
  saleCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    paddingRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: 90,
    height: 90,
    backgroundColor: '#e0e0e0',
  },
  saleInfo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#007AFF',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  quantityDate: {
    fontSize: 12,
    color: '#999',
  },
});
