import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

type RoleSelectionScreenProps = {
  navigation: any;
};

type Role = 'buyer' | 'seller' | null;

export const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({ navigation }) => {
  const { setUserRole, isLoading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<Role>(null);

  const handleContinue = async () => {
    if (!selectedRole) {
      Alert.alert('Error', 'Por favor selecciona un rol para continuar');
      return;
    }

    try {
      await setUserRole(selectedRole);
      // La navegación ocurrirá automáticamente gracias al RootNavigator
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el rol. Por favor intenta de nuevo.');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>¿Qué quieres hacer hoy?</Text>
        <Text style={styles.subtitle}>Elige un rol para comenzar</Text>
      </View>

      {/* Role Cards */}
      <View style={styles.cardsContainer}>
        {/* Buyer Card */}
        <TouchableOpacity
          style={[
            styles.roleCard,
            selectedRole === 'buyer' && styles.roleCardSelected,
          ]}
          onPress={() => setSelectedRole('buyer')}
        >
          <View style={styles.cardContent}>
            <MaterialCommunityIcons
              name="shopping"
              size={56}
              color={selectedRole === 'buyer' ? '#007AFF' : '#999'}
            />
            <Text style={[styles.roleTitle, selectedRole === 'buyer' && styles.roleTitleSelected]}>
              Comprador
            </Text>
            <Text style={styles.roleDescription}>
              Busca y compra productos de otros vendedores
            </Text>
            {selectedRole === 'buyer' && (
              <View style={styles.checkmark}>
                <MaterialCommunityIcons name="check-circle-outline" size={28} color="#007AFF" />
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Seller Card */}
        <TouchableOpacity
          style={[
            styles.roleCard,
            selectedRole === 'seller' && styles.roleCardSelected,
          ]}
          onPress={() => setSelectedRole('seller')}
        >
          <View style={styles.cardContent}>
            <MaterialCommunityIcons
              name="store"
              size={56}
              color={selectedRole === 'seller' ? '#007AFF' : '#999'}
            />
            <Text style={[styles.roleTitle, selectedRole === 'seller' && styles.roleTitleSelected]}>
              Vendedor
            </Text>
            <Text style={styles.roleDescription}>
              Publica y vende productos a otros usuarios
            </Text>
            {selectedRole === 'seller' && (
              <View style={styles.checkmark}>
                <MaterialCommunityIcons name="check-circle-outline" size={28} color="#007AFF" />
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Info Text */}
      <View style={styles.infoBox}>
        <MaterialCommunityIcons name="swap-horizontal" size={20} color="#ff9800" />
        <Text style={styles.infoText}>
          Podrás cambiar de rol cuando lo desees desde tu perfil
        </Text>
      </View>

      {/* Continue Button */}
      <TouchableOpacity
        style={[
          styles.continueButton,
          !selectedRole && styles.continueButtonDisabled,
        ]}
        onPress={handleContinue}
        disabled={isLoading || !selectedRole}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Text style={styles.continueButtonText}>Continuar como</Text>
            <Text style={styles.continueButtonRole}>
              {selectedRole === 'buyer' ? 'Comprador' : 'Vendedor'}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  cardsContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
  },
  roleCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  cardContent: {
    alignItems: 'center',
    width: '100%',
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginTop: 16,
  },
  roleTitleSelected: {
    color: '#007AFF',
  },
  roleDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 20,
  },
  checkmark: {
    marginTop: 16,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#fff3e0',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 12,
    color: '#ff9800',
    flex: 1,
    fontWeight: '500',
  },
  continueButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  continueButtonDisabled: {
    backgroundColor: '#ccc',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  continueButtonRole: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
});
