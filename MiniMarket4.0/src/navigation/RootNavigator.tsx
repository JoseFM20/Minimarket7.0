import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { AuthScreen } from '../screens/AuthScreen';
import { RoleSelectionScreen } from '../screens/RoleSelectionScreen';
import { MainTabsNavigator } from './TabsNavigator';

const Stack = createNativeStackNavigator();

const defaultHeaderOptions = {
  headerShown: true,
  headerBackTitle: 'Atrás',
  headerBackTitleVisible: true,
  headerTintColor: '#007AFF',
};

export const RootNavigator: React.FC = () => {
  const { isSignedIn, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {isSignedIn ? (
        <Stack.Group>
          {/* Si el usuario NO tiene un rol asignado, muestra selección */}
          {(user?.is_buyer === undefined && user?.is_seller === undefined) || 
           (user?.is_buyer === false && user?.is_seller === false) ? (
            <Stack.Screen 
              name="RoleSelection" 
              component={RoleSelectionScreen}
              options={{
                ...defaultHeaderOptions,
                title: 'Seleccionar rol',
              }}
            />
          ) : (
            <Stack.Screen name="Main" component={MainTabsNavigator} />
          )}
        </Stack.Group>
      ) : (
        <Stack.Group>
          <Stack.Screen name="Auth" component={AuthScreen} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
};
