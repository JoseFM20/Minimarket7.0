import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';
import { countries, states, cities } from '../utils/locations';
import { validateEmail } from '../utils/validators';

type AuthMode = 'login' | 'register';

export const AuthScreen: React.FC = () => {
  const { login, register, isLoading } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [emailError, setEmailError] = useState('');

  // Validaciones de contraseña dinámicas
  const passwordChecks = {
    length: password.length >= 8,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  };

  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;
  const isPasswordValid = passwordStrength === 4;

  // Animación de entrada
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  // Limpiar campos al cambiar entre login y register
  useEffect(() => {
    setUsername('');
    setEmail('');
    setPassword('');
    setPhone('');
    setAddress('');
    setCountry('');
    setState('');
    setCity('');
    setEmailError('');
    setShowPassword(false);
  }, [mode]);

  const validatePassword = (value: string) =>
    value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value);

  const getPasswordStrengthColor = () => {
    if (passwordStrength === 0) return '#999';
    if (passwordStrength === 1) return '#ff3333';
    if (passwordStrength === 2) return '#ff9933';
    if (passwordStrength === 3) return '#ffcc33';
    return '#28a745';
  };

  const getPasswordStrengthLabel = () => {
    if (passwordStrength === 0) return '';
    if (passwordStrength === 1) return 'Muy débil';
    if (passwordStrength === 2) return 'Débil';
    if (passwordStrength === 3) return 'Normal';
    return '¡Excelente!';
  };

  const validateCity = (value: string) =>
    value.length >= 3 && /^[a-záéíóúñ\s'-]+$/i.test(value);

  const handleAuth = async () => {
    try {
      // Validar email en ambos modos
      if (!email || !validateEmail(email)) {
        setEmailError('Por favor ingresa un correo electrónico válido');
        return;
      }
      setEmailError('');

      if (mode === 'login') {
        if (!password) return Alert.alert('Error', 'La contraseña es obligatoria');
        await login(email, password);
      } else {
        if (!username || !password || !phone || !address || !country || !state || !city)
          return Alert.alert('Error', 'Por favor completa todos los campos');

        if (!validatePassword(password))
          return Alert.alert(
            'Contraseña inválida',
            'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número'
          );

        // Validar que la ciudad sea válida (sin símbolos especiales)
        if (!validateCity(city)) {
          return Alert.alert('Ciudad inválida', 'La ciudad debe tener mínimo 3 caracteres y solo puede contener letras, espacios y apóstrofes');
        }

        await register(username, email, password, phone, address, country, state, city);
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Ocurrió un error');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header con icono dinámico */}
        <View style={styles.headerSection}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="store" size={56} color="#007AFF" />
          </View>
          <Text style={styles.title}>MiniMarket</Text>
          <Text style={styles.subtitle}>
            {mode === 'login' ? 'Bienvenido' : 'Comienza a vender'}
          </Text>
        </View>

        <View style={styles.form}>
          {mode === 'register' && (
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons name="account" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Nombre de usuario"
                placeholderTextColor="#999"
                value={username}
                onChangeText={setUsername}
                editable={!isLoading}
              />
            </View>
          )}

          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons name="email" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, emailError ? styles.inputError : null]}
              placeholder="Correo electrónico"
              placeholderTextColor="#999"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setEmailError('');
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
            />
          </View>
          {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons name="lock" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              textContentType="password"
              autoComplete="password"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
            >
              <MaterialCommunityIcons
                name={showPassword ? 'eye' : 'eye-off'}
                size={20}
                color="#007AFF"
              />
            </TouchableOpacity>
          </View>

          {mode === 'register' && password.length > 0 && (
            <>
              {/* Barra de fortaleza de contraseña */}
              <View style={styles.passwordStrengthContainer}>
                <View style={styles.strengthBar}>
                  <View
                    style={[
                      styles.strengthFill,
                      {
                        width: `${(passwordStrength / 4) * 100}%`,
                        backgroundColor: getPasswordStrengthColor(),
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.strengthLabel, { color: getPasswordStrengthColor() }]}>
                  {getPasswordStrengthLabel()}
                </Text>
              </View>

              {/* Checklist dinámico */}
              <View style={styles.checksContainer}>
                <View style={styles.checkItem}>
                  <MaterialCommunityIcons
                    name={passwordChecks.length ? 'check-circle' : 'circle-outline'}
                    size={16}
                    color={passwordChecks.length ? '#28a745' : '#ccc'}
                  />
                  <Text style={[styles.checkText, { color: passwordChecks.length ? '#28a745' : '#999' }]}>
                    Mínimo 8 caracteres
                  </Text>
                </View>

                <View style={styles.checkItem}>
                  <MaterialCommunityIcons
                    name={passwordChecks.hasUpperCase ? 'check-circle' : 'circle-outline'}
                    size={16}
                    color={passwordChecks.hasUpperCase ? '#28a745' : '#ccc'}
                  />
                  <Text style={[styles.checkText, { color: passwordChecks.hasUpperCase ? '#28a745' : '#999' }]}>
                    Una mayúscula
                  </Text>
                </View>

                <View style={styles.checkItem}>
                  <MaterialCommunityIcons
                    name={passwordChecks.hasLowerCase ? 'check-circle' : 'circle-outline'}
                    size={16}
                    color={passwordChecks.hasLowerCase ? '#28a745' : '#ccc'}
                  />
                  <Text style={[styles.checkText, { color: passwordChecks.hasLowerCase ? '#28a745' : '#999' }]}>
                    Una minúscula
                  </Text>
                </View>

                <View style={styles.checkItem}>
                  <MaterialCommunityIcons
                    name={passwordChecks.hasNumber ? 'check-circle' : 'circle-outline'}
                    size={16}
                    color={passwordChecks.hasNumber ? '#28a745' : '#ccc'}
                  />
                  <Text style={[styles.checkText, { color: passwordChecks.hasNumber ? '#28a745' : '#999' }]}>
                    Un número
                  </Text>
                </View>
              </View>
            </>
          )}

          {mode === 'register' && (
            <>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="phone" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Teléfono"
                  placeholderTextColor="#999"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  textContentType="none"
                  autoComplete="off"
                />
              </View>

              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="map-marker" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Dirección"
                  placeholderTextColor="#999"
                  value={address}
                  onChangeText={setAddress}
                  textContentType="none"
                  autoComplete="off"
                />
              </View>

              <View style={styles.pickerContainer}>
                <View style={styles.pickerLabelContainer}>
                  <MaterialCommunityIcons name="earth" size={18} color="#007AFF" />
                  <Text style={styles.label}>País</Text>
                </View>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={country}
                    onValueChange={(value) => {
                      setCountry(value);
                      setState('');
                      setCity('');
                    }}
                    style={styles.picker}
                  >
                    <Picker.Item label="Selecciona un país" value="" />
                    {countries.map((item) => (
                      <Picker.Item key={item.value} label={item.label} value={item.value} />
                    ))}
                  </Picker>
                </View>
              </View>

              {country && (
                <View style={styles.pickerContainer}>
                  <View style={styles.pickerLabelContainer}>
                    <MaterialCommunityIcons name="map" size={18} color="#007AFF" />
                    <Text style={styles.label}>Estado</Text>
                  </View>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={state}
                      onValueChange={(value) => {
                        setState(value);
                        setCity('');
                      }}
                      style={styles.picker}
                    >
                      <Picker.Item label="Selecciona un estado" value="" />
                      {states[country]?.map((item) => (
                        <Picker.Item key={item.value} label={item.label} value={item.value} />
                      ))}
                    </Picker>
                  </View>
                </View>
              )}

              {state && (
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons name="city" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Ciudad"
                    placeholderTextColor="#999"
                    value={city}
                    onChangeText={setCity}
                    editable={!isLoading}
                    textContentType="none"
                    autoComplete="off"
                  />
                </View>
              )}
            </>
          )}

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleAuth}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <MaterialCommunityIcons
                  name={mode === 'login' ? 'login' : 'account-plus'}
                  size={20}
                  color="#fff"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.buttonText}>
                  {mode === 'login' ? 'Iniciar sesión' : 'Registrarse'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
            <Text style={styles.toggleText}>
              {mode === 'login'
                ? '¿No tienes cuenta? Regístrate aquí'
                : '¿Ya tienes cuenta? Inicia sesión'}
            </Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 30,
    justifyContent: 'center',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    elevation: 5,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 0,
    fontSize: 16,
    color: '#333',
  },
  inputError: {
    borderColor: '#ff3333',
    backgroundColor: '#fff5f5',
  },
  eyeButton: {
    padding: 8,
  },
  errorText: {
    color: '#ff3333',
    fontSize: 12,
    marginBottom: 12,
    marginTop: -8,
    fontWeight: '500',
  },
  passwordStrengthContainer: {
    marginBottom: 16,
  },
  strengthBar: {
    height: 6,
    backgroundColor: '#e9ecef',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 3,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  checksContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkText: {
    fontSize: 13,
    marginLeft: 8,
    fontWeight: '500',
  },
  passwordHint: {
    fontSize: 12,
    color: '#28a745',
    marginBottom: 16,
    fontWeight: '500',
    lineHeight: 18,
  },
  pickerContainer: {
    marginBottom: 16,
  },
  pickerLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  pickerWrapper: {
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    flexDirection: 'row',
    elevation: 4,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  toggleText: {
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    fontWeight: '600',
  },
});
