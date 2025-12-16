import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, DollarSign, Calendar } from 'lucide-react';

const Reports: React.FC = () => {
  const { sales } = useApp();

  // 1. Calculate Daily Sales
  const salesByDate = sales.reduce((acc, sale) => {
    const date = sale.date.split('T')[0];
    if (!acc[date]) acc[date] = 0;
    acc[date] += sale.total;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(salesByDate)
    .sort()
    .slice(-7) // Last 7 days with data
    .map(date => ({
      date,
      total: salesByDate[date]
    }));

  // 2. Totals
  const totalRevenue = sales.reduce((sum, s) => sum + s.amountPaid, 0);
  const totalDebtPending = sales.reduce((sum, s) => sum + s.debtGenerated, 0); // Note: This is historical debt generated, not current debt balance.
  const salesCount = sales.length;

  return (
    <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800">Reportes y Estadísticas</h2>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-full">
                        <DollarSign className="text-green-600" size={24} />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm">Ingresos Totales (Cobrado)</p>
                        <p className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                <div className="flex items-center gap-4">
                    <div className="bg-purple-100 p-3 rounded-full">
                        <TrendingUp className="text-purple-600" size={24} />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm">Ventas Registradas</p>
                        <p className="text-2xl font-bold text-gray-900">{salesCount}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                <div className="flex items-center gap-4">
                    <div className="bg-red-100 p-3 rounded-full">
                        <Calendar className="text-red-600" size={24} />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm">Fiado Generado (Histórico)</p>
                        <p className="text-2xl font-bold text-gray-900">${totalDebtPending.toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm h-80">
                <h3 className="text-lg font-bold mb-4 text-gray-800">Ventas Diarias (Últimos 7 días activos)</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" tick={{fontSize: 12}} tickFormatter={(val) => val.slice(5)} />
                        <YAxis />
                        <Tooltip formatter={(value) => [`$${value}`, 'Ventas']} />
                        <Bar dataKey="total" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            
             <div className="bg-white p-6 rounded-xl shadow-sm h-80">
                <h3 className="text-lg font-bold mb-4 text-gray-800">Tendencia</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" tick={{fontSize: 12}} tickFormatter={(val) => val.slice(5)} />
                        <YAxis />
                        <Tooltip formatter={(value) => [`$${value}`, 'Ventas']} />
                        <Line type="monotone" dataKey="total" stroke="#0ea5e9" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Suggestion Box for requested features */}
        <div className="bg-gradient-to-r from-purple-800 to-indigo-900 text-white p-6 rounded-xl">
            <h3 className="font-bold text-lg mb-2">Ideas de Optimización</h3>
            <ul className="list-disc ml-5 space-y-1 text-purple-100">
                <li>Agrupar clientes por zonas (barrios) para optimizar la ruta de reparto.</li>
                <li>Módulo de Gastos: Registrar carga de combustible y mantenimiento del vehículo.</li>
                <li>Inventario de Insumos: Controlar stock de tapas, etiquetas y agua cruda.</li>
            </ul>
        </div>
    </div>
  );
};

export default Reports;
