import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { FirebaseConfig } from '../types';
import { Save, Cloud, CloudOff, UploadCloud, AlertTriangle } from 'lucide-react';

const Settings: React.FC = () => {
  const { isCloudEnabled, firebaseConfig, saveFirebaseConfig, syncLocalToCloud } = useApp();
  const [config, setConfig] = useState<FirebaseConfig>({
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
  });

  useEffect(() => {
    if (firebaseConfig) {
      setConfig(firebaseConfig);
    }
  }, [firebaseConfig]);

  const handleChange = (field: keyof FirebaseConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    saveFirebaseConfig(config);
    alert('Configuración guardada. La página se recargará.');
    window.location.reload();
  };

  const handleDisconnect = () => {
      if(confirm("¿Desea desconectar la nube? Volverá al modo local.")) {
          localStorage.removeItem('app_firebase_config');
          window.location.reload();
      }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Configuración de Sincronización</h2>
        {isCloudEnabled ? (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2">
            <Cloud size={16} /> Conectado a la Nube
          </span>
        ) : (
          <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2">
            <CloudOff size={16} /> Modo Local (Sin Sincronización)
          </span>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
        <h3 className="text-lg font-bold mb-4 text-purple-900">Credenciales de Firebase</h3>
        <p className="text-sm text-gray-500 mb-4">
          Para sincronizar múltiples dispositivos, crea un proyecto en <a href="https://console.firebase.google.com/" target="_blank" className="text-blue-600 underline">Firebase Console</a>, crea una base de datos <strong>Firestore</strong> (en modo prueba) y pega aquí la configuración de la Web App.
        </p>

        <div className="grid gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase">API Key</label>
            <input type="text" className="w-full border rounded p-2 font-mono text-sm" value={config.apiKey} onChange={e => handleChange('apiKey', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase">Auth Domain</label>
                <input type="text" className="w-full border rounded p-2 font-mono text-sm" value={config.authDomain} onChange={e => handleChange('authDomain', e.target.value)} />
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase">Project ID</label>
                <input type="text" className="w-full border rounded p-2 font-mono text-sm" value={config.projectId} onChange={e => handleChange('projectId', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase">Storage Bucket</label>
                <input type="text" className="w-full border rounded p-2 font-mono text-sm" value={config.storageBucket} onChange={e => handleChange('storageBucket', e.target.value)} />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase">Messaging Sender ID</label>
                <input type="text" className="w-full border rounded p-2 font-mono text-sm" value={config.messagingSenderId} onChange={e => handleChange('messagingSenderId', e.target.value)} />
             </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase">App ID</label>
            <input type="text" className="w-full border rounded p-2 font-mono text-sm" value={config.appId} onChange={e => handleChange('appId', e.target.value)} />
          </div>
        </div>

        <div className="mt-6 flex gap-4">
          <button onClick={handleSave} className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-purple-700 flex items-center gap-2">
            <Save size={18} /> Guardar y Conectar
          </button>
          {isCloudEnabled && (
               <button onClick={handleDisconnect} className="bg-red-100 text-red-600 px-6 py-2 rounded-lg font-bold hover:bg-red-200">
                  Desconectar
               </button>
          )}
        </div>
      </div>

      {isCloudEnabled && (
          <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
              <h3 className="text-lg font-bold text-blue-900 mb-2 flex items-center gap-2"><UploadCloud /> Migración de Datos</h3>
              <p className="text-sm text-blue-800 mb-4">
                  Si tienes datos (clientes, productos, ventas) guardados en este dispositivo y quieres subirlos a la nube para que aparezcan en los otros celulares, presiona el botón.
              </p>
              <div className="flex items-center gap-2 text-amber-600 text-xs font-bold mb-4 bg-amber-50 p-2 rounded border border-amber-200">
                  <AlertTriangle size={14} />
                  <span>Precaución: Haz esto solo desde el dispositivo que tiene los datos más actualizados.</span>
              </div>
              <button onClick={syncLocalToCloud} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 font-bold text-sm">
                  Subir mis datos locales a la Nube
              </button>
          </div>
      )}
    </div>
  );
};

export default Settings;