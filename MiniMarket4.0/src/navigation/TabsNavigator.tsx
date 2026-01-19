import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { HomeScreen } from '../screens/HomeScreen';
import { ProductListScreen } from '../screens/ProductListScreen';
import { ProductDetailScreen } from '../screens/ProductDetailScreen';
import { MyProductsScreen } from '../screens/MyProductsScreen';
import { CreateProductScreen } from '../screens/CreateProductScreen';
import { EditProductScreen } from '../screens/EditProductScreen';
import { MyPurchasesScreen } from '../screens/MyPurchasesScreen';
import { MySalesScreen } from '../screens/MySalesScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { CartScreen } from '../screens/CartScreen';
import { PaymentScreen } from '../screens/PaymentScreen';
import { PurchaseDetailScreen } from '../screens/PurchaseDetailScreen';
import { SaleDetailScreen } from '../screens/SaleDetailScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const ShopStack = createNativeStackNavigator();
const MyProductsStack = createNativeStackNavigator();
const MyPurchasesStack = createNativeStackNavigator();
const MySalesStack = createNativeStackNavigator();

// Opciones de header estandarizadas con botón de volver
const defaultHeaderOptions = {
  headerShown: true,
  headerBackTitle: 'Atrás',
  headerBackTitleVisible: true,
  headerTintColor: '#007AFF',
};

const HomeStackNavigator = () => {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <HomeStack.Screen name="HomeScreen" component={ProductListScreen} />
      <HomeStack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ 
          title: 'Detalle del producto',
          ...defaultHeaderOptions,
        }}
      />
    </HomeStack.Navigator>
  );
};

const ShopStackNavigator = () => {
  return (
    <ShopStack.Navigator
      screenOptions={defaultHeaderOptions}
    >
      <ShopStack.Screen
        name="CartIndex"
        component={CartScreen}
        options={{ title: 'Mi Carrito' }}
      />
      <ShopStack.Screen
        name="Payment"
        component={PaymentScreen}
        options={{ title: 'Procesar pago' }}
      />
    </ShopStack.Navigator>
  );
};

const MyProductsStackNavigator = () => {
  return (
    <MyProductsStack.Navigator
      screenOptions={defaultHeaderOptions}
    >
      <MyProductsStack.Screen
        name="MyProductsScreen"
        component={MyProductsScreen}
        options={{ title: 'Mis productos' }}
      />
      <MyProductsStack.Screen
        name="CreateProduct"
        component={CreateProductScreen}
        options={{ title: 'Crear producto' }}
      />
      <MyProductsStack.Screen
        name="EditProduct"
        component={EditProductScreen}
        options={{ title: 'Editar producto' }}
      />
    </MyProductsStack.Navigator>
  );
};

const MyPurchasesStackNavigator = () => {
  return (
    <MyPurchasesStack.Navigator
      screenOptions={defaultHeaderOptions}
    >
      <MyPurchasesStack.Screen
        name="MyPurchasesScreen"
        component={MyPurchasesScreen}
        options={{ title: 'Mis compras' }}
      />
      <MyPurchasesStack.Screen
        name="PurchaseDetail"
        component={PurchaseDetailScreen}
        options={{ title: 'Detalle de compra' }}
      />
    </MyPurchasesStack.Navigator>
  );
};

const MySalesStackNavigator = () => {
  return (
    <MySalesStack.Navigator
      screenOptions={defaultHeaderOptions}
    >
      <MySalesStack.Screen
        name="MySalesScreen"
        component={MySalesScreen}
        options={{ title: 'Mis ventas' }}
      />
      <MySalesStack.Screen
        name="SaleDetail"
        component={SaleDetailScreen}
        options={{ 
          title: 'Detalles de la venta',
          ...defaultHeaderOptions,
        }}
      />
    </MySalesStack.Navigator>
  );
};

export const MainTabsNavigator: React.FC = () => {
  const { user } = useAuth();
  const isBuyer = user?.is_buyer;
  const isSeller = user?.is_seller;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'ShopTab') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'MyProductsTab') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'MyPurchasesTab') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (route.name === 'MySalesTab') {
            iconName = focused ? 'trending-up' : 'trending-up-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
      })}
    >
      {/* Si es Comprador */}
      {isBuyer && (
        <>
          <Tab.Screen
            name="HomeTab"
            component={HomeStackNavigator}
            options={{ title: 'Explorar' }}
          />
          <Tab.Screen
            name="ShopTab"
            component={ShopStackNavigator}
            options={{ title: 'Carrito' }}
          />
          <Tab.Screen
            name="MyPurchasesTab"
            component={MyPurchasesStackNavigator}
            options={{ title: 'Compras' }}
          />
        </>
      )}

      {/* Si es Vendedor */}
      {isSeller && (
        <>
          <Tab.Screen
            name="MyProductsTab"
            component={MyProductsStackNavigator}
            options={{ title: 'Mis productos' }}
          />
          <Tab.Screen
            name="MySalesTab"
            component={MySalesStackNavigator}
            options={{ title: 'Mis ventas' }}
          />
        </>
      )}

      {/* Perfil siempre disponible */}
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Perfil', ...defaultHeaderOptions }}
      />
    </Tab.Navigator>
  );
};
