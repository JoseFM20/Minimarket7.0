export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  state: string;
  city: string;
  is_buyer?: boolean;
  is_seller?: boolean;
  createdAt: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  register: (username: string, email: string, password: string, phone: string, address: string, country: string, state: string, city: string) => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  setUserRole: (role: 'buyer' | 'seller') => Promise<void>;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  stock: number;
  sellerId: string;
  sellerUsername: string;
  sellerPhone?: string;
  sellerCountry: string;
  sellerState: string;
  createdAt: string;
}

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
