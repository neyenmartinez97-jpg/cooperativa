import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Product, Customer, Sale, UserRole, FirebaseConfig } from '../types';
import { INITIAL_USERS, INITIAL_PRODUCTS, INITIAL_CUSTOMERS } from '../constants';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

interface AppContextType {
  currentUser: User | null;
  login: (pin: string) => boolean;
  logout: () => void;
  users: User[];
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (customer: Customer) => void;
  recordSale: (sale: Sale) => void;
  addUser: (user: User) => void;
  deleteUser: (id: string) => void;
  // Cloud Sync
  isCloudEnabled: boolean;
  saveFirebaseConfig: (config: FirebaseConfig) => void;
  firebaseConfig: FirebaseConfig | null;
  syncLocalToCloud: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// --- Local Storage Helper ---
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // 2. Configuration State
  const [firebaseConfig, setFirebaseConfig] = useLocalStorage<FirebaseConfig | null>('app_firebase_config', null);
  const [db, setDb] = useState<any>(null);
  const isCloudEnabled = !!db;

  // 3. Data State (We initialize with empty, but they will be filled by either LS or Cloud)
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [sales, setSales] = useState<Sale[]>([]);

  // 4. Initialize Cloud Connection
  useEffect(() => {
    if (firebaseConfig && firebaseConfig.apiKey) {
      try {
        const app = initializeApp(firebaseConfig);
        const firestore = getFirestore(app);
        setDb(firestore);
        console.log("Firebase initialized successfully");
      } catch (err) {
        console.error("Firebase init failed", err);
      }
    } else {
        setDb(null);
    }
  }, [firebaseConfig]);

  // 5. Data Listeners (Cloud vs Local)
  
  // Load Local Data on Mount if NOT cloud
  useEffect(() => {
    if (!isCloudEnabled) {
      const loadLocal = (key: string, setter: any, initial: any) => {
        const item = window.localStorage.getItem(key);
        if (item) setter(JSON.parse(item));
        else setter(initial);
      };
      loadLocal('app_users', setUsers, INITIAL_USERS);
      loadLocal('app_products', setProducts, INITIAL_PRODUCTS);
      loadLocal('app_customers', setCustomers, INITIAL_CUSTOMERS);
      loadLocal('app_sales', setSales, []);
    }
  }, [isCloudEnabled]);

  // Subscribe to Cloud Data if Cloud enabled
  useEffect(() => {
    if (isCloudEnabled && db) {
        const unsubs: (() => void)[] = [];
        
        const subscribe = (colName: string, setter: any) => {
             const unsubscribe = onSnapshot(collection(db, colName), (snapshot: any) => {
                 const data = snapshot.docs.map((doc: any) => doc.data());
                 setter(data);
             });
             unsubs.push(unsubscribe);
        }

        subscribe('users', setUsers);
        subscribe('products', setProducts);
        subscribe('customers', setCustomers);
        subscribe('sales', setSales);

        return () => unsubs.forEach(u => u());
    }
  }, [isCloudEnabled, db]);

  // 6. Persistence Helpers (Write to Cloud or Local)
  const saveData = async (collectionName: string, data: any[], newItem: any, isDelete = false) => {
      // Optimistic update for UI speed
      let newData = isDelete 
        ? data.filter(d => d.id !== newItem.id)
        : data.map(d => d.id === newItem.id ? newItem : d);
      
      // If adding new item (not in map)
      if (!isDelete && !data.find(d => d.id === newItem.id)) {
          newData = [...data, newItem];
      }

      if (isCloudEnabled && db) {
          // CLOUD WRITE
          try {
              if (isDelete) {
                  await deleteDoc(doc(db, collectionName, newItem.id));
              } else {
                  await setDoc(doc(db, collectionName, newItem.id), newItem);
              }
          } catch (e) {
              console.error("Cloud save failed", e);
              alert("Error guardando en la nube. Verifique conexión.");
          }
      } else {
          // LOCAL WRITE
          switch(collectionName) {
              case 'users': setUsers(newData); window.localStorage.setItem('app_users', JSON.stringify(newData)); break;
              case 'products': setProducts(newData); window.localStorage.setItem('app_products', JSON.stringify(newData)); break;
              case 'customers': setCustomers(newData); window.localStorage.setItem('app_customers', JSON.stringify(newData)); break;
              case 'sales': setSales(newData); window.localStorage.setItem('app_sales', JSON.stringify(newData)); break;
          }
      }
  };


  // --- Actions ---

  const login = (pin: string) => {
    const user = users.find(u => u.pin === pin);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => setCurrentUser(null);

  const saveFirebaseConfig = (config: FirebaseConfig) => {
    setFirebaseConfig(config);
  };

  const syncLocalToCloud = async () => {
    if (!isCloudEnabled || !db) return;
    
    // We explicitly read from LocalStorage state (which is currently in variables users, products etc if we just switched)
    // Actually, to be safe, let's read the state variables which should hold the local data right before this call
    
    const batchUpload = async (col: string, items: any[]) => {
        for (const item of items) {
            await setDoc(doc(db, col, item.id), item);
        }
    };

    if (confirm("¿Estás seguro? Esto copiará los datos actuales a la base de datos en la nube. Si ya hay datos en la nube, se sobrescribirán con los ID coincidentes.")) {
        try {
            await batchUpload('users', users);
            await batchUpload('products', products);
            await batchUpload('customers', customers);
            await batchUpload('sales', sales);
            alert("Sincronización completada con éxito.");
        } catch (e) {
            console.error(e);
            alert("Hubo un error al subir los datos.");
        }
    }
  };

  const addProduct = (product: Product) => saveData('products', products, product);
  const updateProduct = (product: Product) => saveData('products', products, product);
  const deleteProduct = (id: string) => saveData('products', products, { id }, true);

  const addCustomer = (customer: Customer) => saveData('customers', customers, customer);
  const updateCustomer = (customer: Customer) => saveData('customers', customers, customer);

  const addUser = (user: User) => saveData('users', users, user);
  const deleteUser = (id: string) => saveData('users', users, { id }, true);

  const recordSale = (sale: Sale) => {
    // 1. Save Sale
    saveData('sales', sales, sale);

    // 2. Update Customer
    const customer = customers.find(c => c.id === sale.customerId);
    if (customer) {
      let updatedBottlesHeld = { ...customer.bottlesHeld };
      
      // Stock = Stock + (Returned - Bought)
      sale.items.forEach(item => {
        if (item.product.requiresBottle) {
           const label = item.product.capacityLabel;
           updatedBottlesHeld[label] = (updatedBottlesHeld[label] || 0) - item.quantity;
        }
      });
      sale.emptiesReturned.forEach(empty => {
        const current = updatedBottlesHeld[empty.label] || 0;
        updatedBottlesHeld[empty.label] = current + empty.quantity;
      });

      const newDebt = customer.debt + sale.debtGenerated;

      const updatedCustomer = {
        ...customer,
        debt: newDebt,
        bottlesHeld: updatedBottlesHeld,
        lastPurchaseDate: sale.date
      };
      
      saveData('customers', customers, updatedCustomer);
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      login,
      logout,
      users,
      products,
      customers,
      sales,
      addProduct,
      updateProduct,
      deleteProduct,
      addCustomer,
      updateCustomer,
      recordSale,
      addUser,
      deleteUser,
      isCloudEnabled,
      firebaseConfig,
      saveFirebaseConfig,
      syncLocalToCloud
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};