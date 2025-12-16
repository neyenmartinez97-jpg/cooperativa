import React from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Users, 
  Package, 
  LogOut, 
  Menu,
  X,
  Droplets,
  History,
  Settings
} from 'lucide-react';

interface LayoutProps {
  currentView: string;
  setView: (view: string) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setView, children }) => {
  const { currentUser, logout, isCloudEnabled } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const menuItems = [
    { id: 'pos', label: 'Nueva Venta', icon: ShoppingCart, roles: [UserRole.ADMIN, UserRole.SELLER] },
    { id: 'customers', label: 'Clientes', icon: Users, roles: [UserRole.ADMIN, UserRole.SELLER] },
    { id: 'history', label: 'Historial Ventas', icon: History, roles: [UserRole.ADMIN, UserRole.SELLER] },
    { id: 'products', label: 'Productos', icon: Package, roles: [UserRole.ADMIN] },
    { id: 'reports', label: 'Reportes', icon: LayoutDashboard, roles: [UserRole.ADMIN] },
    { id: 'users', label: 'Usuarios', icon: Users, roles: [UserRole.ADMIN] },
    { id: 'settings', label: 'Configuración', icon: Settings, roles: [UserRole.ADMIN] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(currentUser?.role || UserRole.SELLER));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-purple-800 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
            <Droplets className="h-6 w-6 text-purple-200" />
            <span className="font-bold text-lg">Plan B</span>
            {isCloudEnabled && <div className="h-2 w-2 rounded-full bg-green-400 ml-1 shadow-glow"></div>}
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 transition duration-200 ease-in-out
        w-64 bg-purple-900 text-white flex flex-col z-40 shadow-xl
      `}>
        <div className="p-6 flex flex-col items-center border-b border-purple-700">
           <div className="bg-white p-2 rounded-full mb-3 relative">
             <Droplets className="h-8 w-8 text-purple-700" />
             {isCloudEnabled && (
                <div className="absolute top-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white" title="Sincronización Activada"></div>
             )}
           </div>
           <h1 className="text-xl font-bold text-center">Cooperativa Púrpura Plan B</h1>
           <p className="text-xs text-purple-300 mt-1">Usuario: {currentUser?.name}</p>
        </div>

        <nav className="flex-1 py-4">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center px-6 py-3 hover:bg-purple-800 transition-colors ${currentView === item.id ? 'bg-purple-800 border-l-4 border-purple-300' : ''}`}
            >
              <item.icon className="h-5 w-5 mr-3" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-purple-700">
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center px-4 py-2 bg-purple-800 hover:bg-purple-700 rounded text-sm transition-colors"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-64px)] md:h-screen">
        {children}
      </main>
    </div>
  );
};

export default Layout;