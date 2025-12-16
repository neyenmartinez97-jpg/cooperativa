export enum UserRole {
  ADMIN = 'ADMIN',
  SELLER = 'SELLER'
}

export enum PaymentMethod {
  CASH = 'CASH',
  TRANSFER = 'TRANSFER',
  DEBT = 'DEBT' // Fiado
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  pin: string; // Simple PIN for login
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description?: string;
  requiresBottle: boolean; // Does this product involve a returnable bottle?
  capacityLabel: string; // e.g., "20L", "12L"
}

export interface BottleStock {
  [productLabel: string]: number; // "20L": 5 means customer has 5 bottles of 20L
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  debt: number; // Positive means they owe money
  bottlesHeld: BottleStock; // Inventory of bottles the customer currently has
  lastPurchaseDate?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface EmptyReturn {
  label: string; // "20L"
  quantity: number;
}

export interface Sale {
  id: string;
  customerId: string;
  sellerId: string;
  date: string; // ISO string
  items: CartItem[];
  emptiesReturned: EmptyReturn[]; // What they brought back
  subtotal: number;
  total: number; // Final price charged
  paymentMethod: PaymentMethod;
  amountPaid: number; // If part paid, part debt
  debtGenerated: number; // specifically from this sale
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}