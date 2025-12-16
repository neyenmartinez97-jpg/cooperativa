import React from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';

const History: React.FC = () => {
    const { sales, customers } = useApp();

    // Sort by newest
    const sortedSales = [...sales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="max-w-6xl mx-auto">
             <h2 className="text-2xl font-bold text-gray-800 mb-6">Historial de Transacciones</h2>
             <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
                 <table className="w-full text-left min-w-[900px]">
                     <thead className="bg-gray-100 text-gray-600 font-medium">
                         <tr>
                             <th className="p-4">Fecha</th>
                             <th className="p-4">Cliente</th>
                             <th className="p-4">Productos (Llenos)</th>
                             <th className="p-4 bg-purple-50">Envases (Vacíos)</th>
                             <th className="p-4">Total</th>
                             <th className="p-4">Pagado</th>
                             <th className="p-4">Deuda Generada</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                         {sortedSales.map(sale => {
                             const customerName = customers.find(c => c.id === sale.customerId)?.name || 'Cliente Eliminado';
                             return (
                                 <tr key={sale.id} className="hover:bg-gray-50">
                                     <td className="p-4 whitespace-nowrap text-sm">{new Date(sale.date).toLocaleString()}</td>
                                     <td className="p-4 font-medium text-purple-900">{customerName}</td>
                                     <td className="p-4 text-sm">
                                         {sale.items.map(i => (
                                             <div key={i.product.id}>{i.quantity}x {i.product.name}</div>
                                         ))}
                                     </td>
                                     <td className="p-4 text-sm bg-purple-50">
                                         {sale.emptiesReturned && sale.emptiesReturned.length > 0 ? (
                                             sale.emptiesReturned.map(e => (
                                                 <div key={e.label} className="font-medium text-purple-700">
                                                     {e.quantity}x Bidón {e.label}
                                                 </div>
                                             ))
                                         ) : (
                                             <span className="text-gray-400">-</span>
                                         )}
                                     </td>
                                     <td className="p-4 font-bold">${sale.total}</td>
                                     <td className="p-4 text-green-600">${sale.amountPaid}</td>
                                     <td className="p-4 text-red-500">${sale.debtGenerated}</td>
                                 </tr>
                             );
                         })}
                     </tbody>
                 </table>
             </div>
        </div>
    )
}
export default History;