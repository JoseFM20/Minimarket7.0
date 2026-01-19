import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Animated,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../context/AuthContext';
import { usePurchases } from '../hooks/usePurchases';
import { useSales } from '../context/SalesContext';
import { countries, states } from '../utils/locations';
import { validateEmail } from '../utils/validators';

export const ProfileScreen: React.FC = () => {
  const { user, logout, updateProfile, setUserRole } = useAuth();
  const { purchases, loadPurchases } = usePurchases();
  const { sales, fetchSales } = useSales();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingRole, setIsChangingRole] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [editedUser, setEditedUser] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    country: user?.country || '',
    state: user?.state || '',
    city: user?.city || '',
    newPassword: '', // Opcional, no obligatorio
  });

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  // Cargar datos según el rol
  useEffect(() => {
    if (user?.is_seller) {
      fetchSales();
    } else if (user?.is_buyer) {
      loadPurchases();
    }
  }, [user?.is_seller, user?.is_buyer]);

  const handleSave = async () => {
    try {
      // Validar correo
      if (!editedUser.email || !validateEmail(editedUser.email)) {
        return Alert.alert('Correo inválido', 'Por favor ingresa un correo electrónico válido');
      }

      // Validar teléfono (solo números, entre 7 y 15 dígitos)
      const phoneDigits = editedUser.phone.replace(/\D/g, '');
      if (!editedUser.phone || !/^\d+$/.test(editedUser.phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
        return Alert.alert('Teléfono inválido', 'El teléfono debe tener solo números (entre 7 y 15 dígitos)');
      }

      // Validar ciudad (mínimo 3 caracteres, sin símbolos especiales)
      if (!editedUser.city || editedUser.city.length < 3 || !/^[a-záéíóúñ\s'-]+$/i.test(editedUser.city)) {
        return Alert.alert('Ciudad inválida', 'La ciudad debe tener mínimo 3 caracteres y solo puede contener letras, espacios y apóstrofes');
      }

      const updates: any = { ...editedUser };
      // Solo enviar newPassword si fue llenado
      if (!editedUser.newPassword) delete updates.newPassword;

      await updateProfile(updates);
      setIsEditing(false);
      Alert.alert('Éxito', 'Perfil actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'No se pudo actualizar');
    }
  };

  const handleCancel = () => {
    setEditedUser({
      username: user?.username || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      country: user?.country || '',
      state: user?.state || '',
      city: user?.city || '',
      newPassword: '',
    });
    setIsEditing(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleSwitchRole = async () => {
    try {
      const newRole = user?.is_buyer ? 'seller' : 'buyer';
      Alert.alert(
        'Cambiar de rol',
        `¿Estás seguro que deseas cambiar a ${newRole === 'buyer' ? 'Comprador' : 'Vendedor'}?`,
        [
          {
            text: 'Cancelar',
            onPress: () => setIsChangingRole(false),
            style: 'cancel',
          },
          {
            text: 'Cambiar',
            onPress: async () => {
              await setUserRole(newRole);
              setIsChangingRole(false);
            },
            style: 'destructive',
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'No se pudo cambiar el rol');
    }
  };

  // Calcular estadísticas según el rol
  const sellerData = user?.is_seller 
    ? sales 
    : purchases;

  const totalEarnings = sellerData
    .filter(item => item.status === 'delivered')
    .reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);

  const totalSales = sellerData.filter(item => item.status === 'delivered').length;
  const pendingSales = sellerData.filter(item => item.status === 'pending' || item.status === 'shipped').length;

  return (
    <ScrollView style={styles.container}>
      <Animated.View style={{ opacity: fadeAnim }}>
        {/* Header azul */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>{user?.username?.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.username}>{user?.username}</Text>
              <View style={styles.locationRow}>
                <MaterialCommunityIcons name="map-marker" size={16} color="rgba(255,255,255,0.8)" />
                <Text style={styles.location}>{user?.country} · {user?.state}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Sección de información */}
        <View style={styles.content}>
          {/* Usuario */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialCommunityIcons name="account" size={20} color="#007AFF" />
              <Text style={styles.label}>Usuario</Text>
            </View>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={editedUser.username}
              onChangeText={(text) => setEditedUser({ ...editedUser, username: text })}
              editable={isEditing}
              placeholderTextColor="#999"
            />
          </View>

          {/* Correo */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialCommunityIcons name="email" size={20} color="#007AFF" />
              <Text style={styles.label}>Correo electrónico</Text>
            </View>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={editedUser.email}
              onChangeText={(text) => setEditedUser({ ...editedUser, email: text })}
              editable={isEditing}
              placeholderTextColor="#999"
            />
          </View>

          {/* Nueva contraseña opcional */}
          {isEditing && (
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <MaterialCommunityIcons name="lock" size={20} color="#ff9800" />
                <Text style={styles.label}>Nueva contraseña (opcional)</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Mínimo 6 caracteres"
                value={editedUser.newPassword}
                onChangeText={(text) => setEditedUser({ ...editedUser, newPassword: text })}
                secureTextEntry
                placeholderTextColor="#999"
              />
            </View>
          )}

          {/* Teléfono */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialCommunityIcons name="phone" size={20} color="#007AFF" />
              <Text style={styles.label}>Teléfono</Text>
            </View>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={editedUser.phone}
              onChangeText={(text) => setEditedUser({ ...editedUser, phone: text })}
              editable={isEditing}
              placeholderTextColor="#999"
            />
          </View>

          {/* Dirección */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialCommunityIcons name="home" size={20} color="#007AFF" />
              <Text style={styles.label}>Dirección</Text>
            </View>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={editedUser.address}
              onChangeText={(text) => setEditedUser({ ...editedUser, address: text })}
              editable={isEditing}
              placeholderTextColor="#999"
            />
          </View>

          {/* País */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialCommunityIcons name="earth" size={20} color="#007AFF" />
              <Text style={styles.label}>País</Text>
            </View>
            {isEditing ? (
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={editedUser.country}
                  onValueChange={(val) =>
                    setEditedUser({ ...editedUser, country: val, state: '', city: '' })
                  }
                >
                  <Picker.Item label="Selecciona un país" value="" />
                  {countries.map((c) => (
                    <Picker.Item key={c.value} label={c.label} value={c.value} />
                  ))}
                </Picker>
              </View>
            ) : (
              <View style={[styles.input, styles.readOnlyField]}>
                <Text style={styles.readOnlyText}>{user?.country}</Text>
              </View>
            )}
          </View>

          {/* Estado */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialCommunityIcons name="map-marker-radius" size={20} color="#007AFF" />
              <Text style={styles.label}>Estado/Provincia</Text>
            </View>
            {isEditing ? (
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={editedUser.state}
                  enabled={!!editedUser.country}
                  onValueChange={(val) => setEditedUser({ ...editedUser, state: val, city: '' })}
                >
                  <Picker.Item label="Selecciona un estado" value="" />
                  {editedUser.country &&
                    states[editedUser.country]?.map((s) => (
                      <Picker.Item key={s.value} label={s.label} value={s.value} />
                    ))}
                </Picker>
              </View>
            ) : (
              <View style={[styles.input, styles.readOnlyField]}>
                <Text style={styles.readOnlyText}>{user?.state}</Text>
              </View>
            )}
          </View>

          {/* Ciudad */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialCommunityIcons name="city" size={20} color="#007AFF" />
              <Text style={styles.label}>Ciudad</Text>
            </View>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={editedUser.city}
              onChangeText={(text) => setEditedUser({ ...editedUser, city: text })}
              editable={isEditing}
              placeholderTextColor="#999"
            />
          </View>
        </View>

        {/* Sección de Ganancias (solo si es vendedor) */}
        {user?.is_seller && (
          <View style={styles.earningsSection}>
            <View style={styles.earningsHeader}>
              <MaterialCommunityIcons name="currency-usd" size={24} color="#28a745" />
              <Text style={styles.earningSectionTitle}>Mis ganancias</Text>
            </View>

            <View style={styles.earningsGrid}>
              <View style={styles.earningsCard}>
                <View style={styles.earningsCardIcon}>
                  <MaterialCommunityIcons name="cash-multiple" size={28} color="#28a745" />
                </View>
                <Text style={styles.earningsCardLabel}>Total ganado</Text>
                <Text style={styles.earningsCardValue}>${totalEarnings.toFixed(2)}</Text>
              </View>

              <View style={styles.earningsCard}>
                <View style={styles.earningsCardIcon}>
                  <MaterialCommunityIcons name="check-circle" size={28} color="#007AFF" />
                </View>
                <Text style={styles.earningsCardLabel}>Ventas completadas</Text>
                <Text style={styles.earningsCardValue}>{totalSales}</Text>
              </View>

              <View style={styles.earningsCard}>
                <View style={styles.earningsCardIcon}>
                  <MaterialCommunityIcons name="clock" size={28} color="#ff9800" />
                </View>
                <Text style={styles.earningsCardLabel}>Ventas pendientes</Text>
                <Text style={styles.earningsCardValue}>{pendingSales}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Sección de Roles */}
        <View style={styles.rolesSection}>
          <View style={styles.rolesSectionHeader}>
            <MaterialCommunityIcons 
              name={user?.is_buyer ? 'shopping' : 'store'} 
              size={20} 
              color={user?.is_buyer ? '#007AFF' : '#ff9800'} 
            />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.rolesSectionTitle}>Rol actual</Text>
              <Text style={styles.rolesBadgeText}>
                {user?.is_buyer ? 'Comprador' : 'Vendedor'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.switchRoleButton}
              onPress={handleSwitchRole}
            >
              <MaterialCommunityIcons name="swap-horizontal" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actions}>
          {isEditing ? (
            <>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <MaterialCommunityIcons name="check-circle" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Guardar cambios</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <MaterialCommunityIcons name="close-circle" size={20} color="#fff" />
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
              <MaterialCommunityIcons name="pencil" size={20} color="#fff" />
              <Text style={styles.editButtonText}>Editar perfil</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <MaterialCommunityIcons name="logout" size={20} color="#fff" />
            <Text style={styles.logoutButtonText}>Cerrar sesión</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  header: {
    backgroundColor: '#007AFF',
    paddingTop: 24,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  location: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#fff',
    color: '#333',
  },
  inputDisabled: {
    backgroundColor: '#f5f5f5',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  readOnlyField: {
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
  },
  readOnlyText: {
    color: '#666',
    fontSize: 14,
  },
  actions: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 12,
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelButton: {
    flexDirection: 'row',
    backgroundColor: '#999',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#dc3545',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  rolesSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  earningsSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  earningsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  earningSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginLeft: 10,
  },
  earningsGrid: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  earningsCard: {
    width: '31%',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  earningsCardIcon: {
    marginBottom: 8,
  },
  earningsCardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  earningsCardValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
  },
  rolesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rolesSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  rolesBadgeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginTop: 2,
  },
  switchRoleButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editRolesButton: {
    padding: 8,
  },
  rolesDisplayContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    marginTop: 60,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  roleCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  roleCardContent: {
    alignItems: 'center',
    width: '100%',
  },
  roleCardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
  },
  roleCardTitleSelected: {
    color: '#007AFF',
  },
  roleCardDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  checkmark: {
    marginTop: 12,
  },
  modalActions: {
    gap: 12,
    marginTop: 20,
    paddingBottom: 20,
  },
  modalSaveButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  modalSaveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalCancelButton: {
    flexDirection: 'row',
    backgroundColor: '#999',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  modalCancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
