import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Droplets, Lock } from 'lucide-react';

const Login: React.FC = () => {
  const { login, users } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(pin)) {
        setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-purple-900 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-purple-100 p-8 flex flex-col items-center">
                <div className="bg-purple-600 p-4 rounded-full mb-4">
                    <Droplets className="text-white h-10 w-10" />
                </div>
                <h1 className="text-2xl font-bold text-purple-900 text-center">Cooperativa Púrpura Plan B</h1>
                <p className="text-purple-600">Acceso al Sistema</p>
            </div>
            
            <div className="p-8">
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Seleccione Usuario (Info)</label>
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                             {users.map(u => (
                                 <span key={u.id} className="text-xs bg-gray-100 px-2 py-1 rounded whitespace-nowrap">
                                     {u.name}: {u.pin}
                                 </span>
                             ))}
                        </div>
                    
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-gray-400" size={20}/>
                            <input 
                                type="password" 
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all text-center text-xl tracking-widest"
                                placeholder="Ingrese PIN"
                                value={pin}
                                onChange={e => {setPin(e.target.value); setError(false);}}
                                maxLength={4}
                            />
                        </div>
                        {error && <p className="text-red-500 text-sm mt-2 text-center">PIN Incorrecto</p>}
                    </div>

                    <button className="w-full bg-purple-800 text-white font-bold py-3 rounded-xl hover:bg-purple-900 transition-colors shadow-lg">
                        Ingresar
                    </button>
                </form>
            </div>
        </div>
    </div>
  );
};

export default Login;
