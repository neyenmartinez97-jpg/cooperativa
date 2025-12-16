import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Customer } from '../types';
import { Plus, Edit2, Search, MapPin, Phone, Wallet, Milk, Save, X, Package, RotateCcw } from 'lucide-react';

const Customers: React.FC = () => {
  const { customers, products, addCustomer, updateCustomer } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState<Partial<Customer>>({});

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Identify all possible bottle types from products
  const availableBottleTypes = Array.from(new Set(
    products.filter(p => p.requiresBottle).map(p => p.capacityLabel)
  )).sort() as string[];

  const openModal = (customer?: Customer) => {
    if (customer) {
        setCurrentCustomer(JSON.parse(JSON.stringify(customer))); // Deep copy to avoid mutating state directly
    } else {
        // Initialize empty bottlesHeld based on available types
        const initialBottles: Record<string, number> = {};
        availableBottleTypes.forEach(type => initialBottles[type] = 0);
        setCurrentCustomer({ name: '', phone: '', address: '', debt: 0, bottlesHeld: initialBottles });
    }
    setIsEditing(true);
  };

  const handleStockChange = (label: string, value: string) => {
      const qty = parseInt(value) || 0;
      setCurrentCustomer(prev => ({
          ...prev,
          bottlesHeld: {
              ...prev.bottlesHeld,
              [label]: qty
          }
      }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCustomer.name) return;

    if (currentCustomer.id) {
        updateCustomer(currentCustomer as Customer);
    } else {
        addCustomer({
            ...currentCustomer,
            id: Date.now().toString(),
            debt: currentCustomer.debt || 0,
            bottlesHeld: currentCustomer.bottlesHeld || {}
        } as Customer);
    }
    setIsEditing(false);
  };

  return (
    <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-gray-800">Cartera de Clientes</h2>
            <div className="flex gap-2 w-full md:w-auto">
                 <div className="relative flex-1 md:flex-none">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Buscar cliente..." 
                        className="pl-10 pr-4 py-2 border rounded-lg w-full md:w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                 </div>
                 <button onClick={() => openModal()} className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-purple-700">
                    <Plus size={20} /> <span className="hidden sm:inline">Nuevo</span>
                 </button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomers.map(c => (
                <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="font-bold text-lg text-gray-900">{c.name}</h3>
                            <div className="flex items-center text-gray-500 text-sm mt-1">
                                <MapPin size={14} className="mr-1" /> {c.address}
                            </div>
                            <div className="flex items-center text-gray-500 text-sm mt-1">
                                <Phone size={14} className="mr-1" /> {c.phone}
                            </div>
                        </div>
                        <button onClick={() => openModal(c)} className="text-blue-500 hover:bg-blue-50 p-1.5 rounded-lg"><Edit2 size={16}/></button>
                    </div>

                    <div className="mt-auto space-y-3">
                        <div className="bg-red-50 p-3 rounded-lg flex justify-between items-center">
                            <div className="flex items-center gap-2 text-red-800 text-xs font-bold uppercase">
                                <Wallet size={14} /> Deuda
                            </div>
                            <p className={`font-bold text-lg ${c.debt > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                                ${c.debt}
                            </p>
                        </div>
                        
                        <div className="bg-blue-50 p-3 rounded-lg">
                            <div className="flex items-center gap-2 text-blue-800 text-xs font-bold uppercase mb-2 border-b border-blue-200 pb-1">
                                <Milk size={14} /> Stock de Envases (En poder del cliente)
                            </div>
                            
                            {Object.values(c.bottlesHeld).every((q: number) => q === 0) ? (
                                <span className="text-gray-400 italic text-sm text-center block py-1">Sin envases pendientes</span>
                            ) : (
                                <div className="grid grid-cols-3 gap-2">
                                    {Object.entries(c.bottlesHeld).map(([label, qty]: [string, number]) => (
                                        qty !== 0 && (
                                            <div key={label} className="bg-white rounded border border-blue-100 p-2 flex flex-col items-center shadow-sm">
                                                <span className="text-[10px] text-gray-500 uppercase font-bold">{label}</span>
                                                <span className="text-xl font-bold text-blue-600">{qty}</span>
                                            </div>
                                        )
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {isEditing && (
             <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                <div className="bg-white rounded-xl w-full max-w-md p-6 relative">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold">{currentCustomer.id ? 'Editar' : 'Nuevo'} Cliente</h3>
                        <button onClick={() => setIsEditing(false)}><X className="text-gray-400" /></button>
                    </div>
                    <form onSubmit={handleSave} className="space-y-4">
                        <input 
                            required 
                            placeholder="Nombre Completo"
                            type="text" 
                            className="w-full border rounded-lg p-2" 
                            value={currentCustomer.name} 
                            onChange={e => setCurrentCustomer({...currentCustomer, name: e.target.value})}
                        />
                         <input 
                            required 
                            placeholder="Teléfono (ej: 54911...)"
                            type="text" 
                            className="w-full border rounded-lg p-2" 
                            value={currentCustomer.phone} 
                            onChange={e => setCurrentCustomer({...currentCustomer, phone: e.target.value})}
                        />
                         <input 
                            required 
                            placeholder="Dirección"
                            type="text" 
                            className="w-full border rounded-lg p-2" 
                            value={currentCustomer.address} 
                            onChange={e => setCurrentCustomer({...currentCustomer, address: e.target.value})}
                        />
                        
                        <div className="border-t pt-4">
                            <label className="flex items-center gap-2 text-sm font-bold text-blue-800 mb-2">
                                <Milk size={16} /> Ajuste Manual de Stock de Envases
                            </label>
                            <p className="text-xs text-gray-500 mb-3">Indica cuántos envases vacíos tiene el cliente en su poder actualmente.</p>
                            <div className="grid grid-cols-2 gap-3 bg-blue-50 p-3 rounded-lg">
                                {availableBottleTypes.map(label => (
                                    <div key={label}>
                                        <label className="text-xs font-semibold text-gray-600 block mb-1">Bidón {label}</label>
                                        <input 
                                            type="number" 
                                            className="w-full border border-blue-200 rounded p-1 text-center font-bold text-blue-800"
                                            value={currentCustomer.bottlesHeld?.[label] || 0}
                                            onChange={(e) => handleStockChange(label, e.target.value)}
                                        />
                                    </div>
                                ))}
                                {availableBottleTypes.length === 0 && <p className="text-xs text-gray-400 col-span-2">No hay tipos de envases configurados.</p>}
                            </div>
                        </div>

                        <div className="border-t pt-4 mt-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-red-800 mb-2">
                                <Wallet size={16} /> Ajuste Manual de Deuda ($)
                            </label>
                            <input 
                                type="number" 
                                className="w-full border rounded-lg p-2" 
                                value={currentCustomer.debt} 
                                onChange={e => setCurrentCustomer({...currentCustomer, debt: Number(e.target.value)})}
                            />
                        </div>

                        <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded-lg font-bold hover:bg-purple-700 flex justify-center items-center gap-2 mt-4">
                            <Save size={18} /> Guardar Cambios
                        </button>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

export default Customers;