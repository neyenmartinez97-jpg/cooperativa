import { Product, User, UserRole, Customer } from './types';

// REEMPLAZA ESTA URL CON LA URL DE TU LOGO (puedes subirla a imgur o usar una ruta local)
export const LOGO_URL = "https://via.placeholder.com/150x150/4c1d95/ffffff?text=PURPURA";

export const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Administrador', role: UserRole.ADMIN, pin: '1234' },
  { id: 'u2', name: 'Vendedor Ruta 1', role: UserRole.SELLER, pin: '0000' },
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Agua Bidón 20L', price: 4000, requiresBottle: true, capacityLabel: '20L' },
  { id: 'p2', name: 'Agua Bidón 12L', price: 2800, requiresBottle: true, capacityLabel: '12L' },
  { id: 'p3', name: 'Pack Botellas 500ml', price: 3500, requiresBottle: false, capacityLabel: 'Pack' },
  { id: 'p4', name: 'Dispenser Natural', price: 8000, requiresBottle: false, capacityLabel: 'Unit' },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { 
    id: 'c1', 
    name: 'Juan Pérez (Kiosco)', 
    phone: '5491112345678', 
    address: 'Av. Principal 123', 
    debt: 0, 
    bottlesHeld: { '20L': 2, '12L': 0 } 
  },
  { 
    id: 'c2', 
    name: 'Familia Gómez', 
    phone: '5491187654321', 
    address: 'Calle 4 Nro 500', 
    debt: 1500, 
    bottlesHeld: { '20L': 1 } 
  },
];