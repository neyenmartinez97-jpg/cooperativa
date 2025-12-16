import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, UserRole } from '../types';
import { Trash2, Plus, Shield } from 'lucide-react';

const Users: React.FC = () => {
    const { users, addUser, deleteUser } = useApp();
    const [newUser, setNewUser] = useState<Partial<User>>({ role: UserRole.SELLER });

    const handleAdd = () => {
        if (!newUser.name || !newUser.pin) return;
        addUser({
            id: Date.now().toString(),
            name: newUser.name,
            pin: newUser.pin,
            role: newUser.role || UserRole.SELLER
        });
        setNewUser({ role: UserRole.SELLER, name: '', pin: '' });
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Gestión de Usuarios</h2>
            
            <div className="bg-white p-6 rounded-xl shadow-sm mb-8">
                <h3 className="font-bold text-lg mb-4">Agregar Usuario</h3>
                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="text-sm font-medium mb-1 block">Nombre</label>
                        <input type="text" className="w-full border p-2 rounded" value={newUser.name || ''} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                    </div>
                    <div className="w-full md:w-32">
                        <label className="text-sm font-medium mb-1 block">PIN (Acceso)</label>
                        <input type="text" maxLength={4} className="w-full border p-2 rounded" value={newUser.pin || ''} onChange={e => setNewUser({...newUser, pin: e.target.value})} />
                    </div>
                    <div className="w-full md:w-48">
                         <label className="text-sm font-medium mb-1 block">Rol</label>
                         <select className="w-full border p-2 rounded" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})}>
                             <option value={UserRole.SELLER}>Vendedor</option>
                             <option value={UserRole.ADMIN}>Administrador</option>
                         </select>
                    </div>
                    <button onClick={handleAdd} className="w-full md:w-auto bg-purple-600 text-white px-6 py-2 rounded flex items-center justify-center gap-2 hover:bg-purple-700">
                        <Plus size={18}/> Agregar
                    </button>
                </div>
            </div>

            <div className="grid gap-4">
                {users.map(u => (
                    <div key={u.id} className="bg-white p-4 rounded-lg shadow-sm flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-full ${u.role === UserRole.ADMIN ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                                <Shield size={20} />
                            </div>
                            <div>
                                <p className="font-bold">{u.name}</p>
                                <p className="text-xs text-gray-500">PIN: {u.pin} | {u.role}</p>
                            </div>
                        </div>
                        {users.length > 1 && (
                            <button onClick={() => deleteUser(u.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={18}/></button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
export default Users;
