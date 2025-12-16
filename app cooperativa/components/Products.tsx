import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';

const Products: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct.name || !currentProduct.price) return;

    if (currentProduct.id) {
        updateProduct(currentProduct as Product);
    } else {
        addProduct({
            ...currentProduct,
            id: Date.now().toString(),
            requiresBottle: currentProduct.requiresBottle || false,
            capacityLabel: currentProduct.capacityLabel || 'N/A'
        } as Product);
    }
    closeModal();
  };

  const openModal = (product?: Product) => {
    if (product) {
        setCurrentProduct(product);
    } else {
        setCurrentProduct({ name: '', price: 0, requiresBottle: true, capacityLabel: '20L' });
    }
    setIsEditing(true);
  };

  const closeModal = () => {
    setIsEditing(false);
    setCurrentProduct({});
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Productos</h2>
        <button onClick={() => openModal()} className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-purple-700">
            <Plus size={20} /> Nuevo Producto
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
            <thead className="bg-purple-50 text-purple-900">
                <tr>
                    <th className="p-4">Producto</th>
                    <th className="p-4">Precio</th>
                    <th className="p-4">Retornable</th>
                    <th className="p-4">Capacidad</th>
                    <th className="p-4 text-right">Acciones</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {products.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50">
                        <td className="p-4 font-medium">{p.name}</td>
                        <td className="p-4">${p.price}</td>
                        <td className="p-4">
                            {p.requiresBottle ? 
                                <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Sí</span> : 
                                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">No</span>
                            }
                        </td>
                        <td className="p-4 text-sm text-gray-500">{p.capacityLabel}</td>
                        <td className="p-4 text-right space-x-2">
                            <button onClick={() => openModal(p)} className="text-blue-600 hover:bg-blue-50 p-2 rounded"><Edit2 size={18}/></button>
                            <button onClick={() => deleteProduct(p.id)} className="text-red-600 hover:bg-red-50 p-2 rounded"><Trash2 size={18}/></button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">{currentProduct.id ? 'Editar' : 'Crear'} Producto</h3>
                    <button onClick={closeModal}><X className="text-gray-400" /></button>
                </div>
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Nombre</label>
                        <input 
                            required 
                            type="text" 
                            className="w-full border rounded-lg p-2" 
                            value={currentProduct.name} 
                            onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Precio</label>
                        <input 
                            required 
                            type="number" 
                            className="w-full border rounded-lg p-2" 
                            value={currentProduct.price} 
                            onChange={e => setCurrentProduct({...currentProduct, price: Number(e.target.value)})}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input 
                            type="checkbox" 
                            id="returnable"
                            checked={currentProduct.requiresBottle} 
                            onChange={e => setCurrentProduct({...currentProduct, requiresBottle: e.target.checked})}
                        />
                        <label htmlFor="returnable" className="text-sm font-medium">¿Es envase retornable?</label>
                    </div>
                    {currentProduct.requiresBottle && (
                        <div>
                            <label className="block text-sm font-medium mb-1">Etiqueta Capacidad (Ej: 20L, 12L)</label>
                            <input 
                                required 
                                type="text" 
                                className="w-full border rounded-lg p-2" 
                                value={currentProduct.capacityLabel} 
                                onChange={e => setCurrentProduct({...currentProduct, capacityLabel: e.target.value})}
                            />
                        </div>
                    )}
                    <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded-lg font-bold hover:bg-purple-700 flex justify-center items-center gap-2">
                        <Save size={18} /> Guardar
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default Products;
