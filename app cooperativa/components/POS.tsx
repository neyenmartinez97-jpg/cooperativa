import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Product, CartItem, PaymentMethod, EmptyReturn, Sale } from '../types';
import { LOGO_URL } from '../constants';
import { Plus, Minus, Trash2, Search, Send, Save, RotateCcw, ShoppingCart, Package, Printer, Share2, X, Download } from 'lucide-react';

const POS: React.FC = () => {
  const { products, customers, currentUser, recordSale } = useApp();
  
  // State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [empties, setEmpties] = useState<EmptyReturn[]>([]);
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  // Derived
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  
  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }, [cart]);

  const currentDebt = selectedCustomer?.debt || 0;
  const grandTotal = cartTotal + currentDebt;
  
  // Handlers
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateEmpties = (label: string, delta: number) => {
    setEmpties(prev => {
      const existing = prev.find(e => e.label === label);
      if (existing) {
        const newQty = Math.max(0, existing.quantity + delta);
        if (newQty === 0) return prev.filter(e => e.label !== label);
        return prev.map(e => e.label === label ? { ...e, quantity: newQty } : e);
      }
      if (delta > 0) return [...prev, { label, quantity: delta }];
      return prev;
    });
  };

  const getEmptyCount = (label: string) => {
    return empties.find(e => e.label === label)?.quantity || 0;
  };

  const availableBottleTypes = Array.from(new Set(
    products.filter(p => p.requiresBottle).map(p => p.capacityLabel)
  )).sort() as string[];

  const handleSale = () => {
    if (!selectedCustomerId) return;
    if (cart.length === 0 && empties.length === 0 && paymentAmount === '' && currentDebt === 0) return;

    const paid = parseFloat(paymentAmount) || 0;
    const debtGenerated = grandTotal - paid;

    const saleData: Sale = {
      id: Date.now().toString(),
      customerId: selectedCustomerId,
      sellerId: currentUser?.id || 'unknown',
      date: new Date().toISOString(),
      items: cart,
      emptiesReturned: empties,
      subtotal: cartTotal,
      total: grandTotal, 
      paymentMethod: debtGenerated > 0 ? PaymentMethod.DEBT : PaymentMethod.CASH,
      amountPaid: paid,
      debtGenerated: debtGenerated
    };

    recordSale(saleData);
    setLastSale(saleData);
    setShowInvoice(true); // Open Invoice Modal instead of just WhatsApp

    // Reset Form
    setCart([]);
    setEmpties([]);
    setPaymentAmount('');
    setShowConfirmation(false);
    // Don't reset selectedCustomerId yet so the user sees who they just sold to in the background
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    if (!lastSale || !selectedCustomer) return;
    
    const invoiceId = lastSale.id.slice(-4);
    const today = new Date(lastSale.date).toLocaleDateString('es-AR');
    
    let itemsText = "Sin productos";
    if (lastSale.items.length > 0) {
      itemsText = lastSale.items.map(i => {
          const totalItem = i.product.price * i.quantity;
          return `• ${i.product.name} (x${i.quantity}) | $${i.product.price} c/u = $${totalItem}`;
      }).join('\n');
    }

    const bottlesText = availableBottleTypes.map(label => {
          const bought = lastSale.items.filter(i => i.product.capacityLabel === label).reduce((a,b) => a + b.quantity, 0);
          const returned = lastSale.emptiesReturned.find(e => e.label === label)?.quantity || 0;
          if (bought === 0 && returned === 0) return null;
          
          // Formula: Stock = Prev + (Returned - Bought)
          const diff = returned - bought; 
          const diffText = diff > 0 ? `(Agregas ${diff} a tu stock)` : diff < 0 ? `(Restas ${Math.abs(diff)} de tu stock)` : `(Mano a mano)`;
          
          return `• Envase ${label}: Llevas ${bought} | Dejas ${returned} ${diffText}`;
    }).filter(Boolean).join('\n');

    const message = `
*FACTURA*
Factura nº: ${invoiceId}
Fecha: ${today}
Cliente: ${selectedCustomer.name}

*DETALLE DE PRODUCTOS*
--------------------------------
${itemsText}
--------------------------------
Subtotal Productos: $${lastSale.subtotal}
*TOTAL A PAGAR: $${lastSale.total}*

*CONTROL DE ENVASES*
(Vacíos - Llenos = Diferencia)
${bottlesText || 'Sin movimiento de envases'}

*INFORMACIÓN DE PAGO*
Abonado: $${lastSale.amountPaid}
${lastSale.debtGenerated > 0 ? `Saldo Pendiente: $${lastSale.debtGenerated}` : 'Estado: PAGADO'}

Cooperativa Púrpura Plan B
`.trim();

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${selectedCustomer.phone}?text=${encodedMessage}`, '_blank');
  };

  const handleNewSale = () => {
      setShowInvoice(false);
      setLastSale(null);
      setSelectedCustomerId('');
  }

  // Filter products
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredCustomers = customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()));

  // ---- INVOICE MODAL ----
  if (showInvoice && lastSale && selectedCustomer) {
      return (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
              {/* Invoice Container - This part will be printed */}
              <div id="printable-invoice" className="bg-white w-full max-w-lg shadow-2xl overflow-hidden print:shadow-none print:w-full print:max-w-none print:absolute print:top-0 print:left-0">
                  
                  {/* Print-only styles helper */}
                  <style>{`
                    @media print {
                      body * { visibility: hidden; }
                      #printable-invoice, #printable-invoice * { visibility: visible; }
                      #printable-invoice { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; }
                      .no-print { display: none !important; }
                    }
                  `}</style>

                  <div className="p-8">
                      {/* Header */}
                      <div className="text-center mb-6 border-b pb-6">
                           <div className="flex justify-center mb-4">
                               <img src={LOGO_URL} alt="Logo" className="h-24 w-auto object-contain" />
                           </div>
                           <h1 className="text-2xl font-bold text-purple-900 uppercase tracking-wider">Cooperativa Púrpura Plan B</h1>
                           <p className="text-sm text-gray-500">Comprobante de Venta</p>
                      </div>

                      {/* Info */}
                      <div className="flex justify-between text-sm mb-6">
                          <div>
                              <p className="font-bold text-gray-700">Cliente:</p>
                              <p>{selectedCustomer.name}</p>
                              <p>{selectedCustomer.address}</p>
                              <p>{selectedCustomer.phone}</p>
                          </div>
                          <div className="text-right">
                              <p className="font-bold text-gray-700">Fecha:</p>
                              <p>{new Date(lastSale.date).toLocaleDateString()}</p>
                              <p className="font-bold text-gray-700 mt-2">Nº Comprobante:</p>
                              <p>#{lastSale.id.slice(-6)}</p>
                          </div>
                      </div>

                      {/* Items */}
                      <table className="w-full text-sm mb-6">
                          <thead className="bg-gray-100 text-gray-700">
                              <tr>
                                  <th className="py-2 px-2 text-left">Cant</th>
                                  <th className="py-2 px-2 text-left">Descripción</th>
                                  <th className="py-2 px-2 text-right">Unitario</th>
                                  <th className="py-2 px-2 text-right">Total</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y">
                              {lastSale.items.length === 0 && (
                                  <tr><td colSpan={4} className="py-4 text-center text-gray-500 italic">Solo movimiento de envases</td></tr>
                              )}
                              {lastSale.items.map((item, idx) => (
                                  <tr key={idx}>
                                      <td className="py-2 px-2">{item.quantity}</td>
                                      <td className="py-2 px-2">{item.product.name}</td>
                                      <td className="py-2 px-2 text-right">${item.product.price}</td>
                                      <td className="py-2 px-2 text-right font-medium">${item.product.price * item.quantity}</td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>

                      {/* Bottle Movement Section */}
                      <div className="bg-blue-50 p-4 rounded-lg mb-6 text-sm">
                          <h4 className="font-bold text-blue-900 mb-2 border-b border-blue-200 pb-1">Control de Envases</h4>
                          <div className="grid grid-cols-5 gap-2 text-xs font-bold text-gray-500 mb-2 border-b pb-1">
                                <div className="col-span-1">Tipo</div>
                                <div className="text-center">Vacíos</div>
                                <div className="text-center">Llenos</div>
                                <div className="text-center">Diferencia</div>
                                <div className="text-right">Actual</div>
                          </div>
                          {availableBottleTypes.map(label => {
                              // Current Stock is already updated in context.
                              // Formula: Current = Prev + (Returned - Bought)
                              // Therefore: Prev = Current - (Returned - Bought)
                              const currentStock = selectedCustomer.bottlesHeld[label] || 0;
                              const bought = lastSale.items.filter(i => i.product.capacityLabel === label).reduce((a,b) => a + b.quantity, 0);
                              const returned = lastSale.emptiesReturned.find(e => e.label === label)?.quantity || 0;
                              
                              if(bought === 0 && returned === 0 && currentStock === 0) return null;

                              // Formula: Vacios - Llenos = Diferencia
                              const diff = returned - bought;
                              // "Prev stock" calculation for display (though not shown in this compacted view)
                              // const prevStock = currentStock - diff; 

                              return (
                                  <div key={label} className="grid grid-cols-5 gap-2 py-1 border-b border-blue-100 last:border-0 items-center">
                                      <div className="col-span-1 font-semibold text-gray-600">{label}</div>
                                      <div className="text-center text-gray-700">{returned}</div>
                                      <div className="text-center text-gray-700">{bought}</div>
                                      <div className={`text-center font-bold ${diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                                          {diff > 0 ? `+${diff}` : diff}
                                      </div>
                                      <div className="text-right font-bold text-blue-900">{currentStock}</div>
                                  </div>
                              )
                          })}
                          <p className="text-[10px] text-center text-blue-500 mt-2 italic">
                              Cálculo: (Vacíos - Llenos) + Stock Anterior = Stock Actual
                          </p>
                      </div>

                      {/* Totals */}
                      <div className="border-t pt-4 space-y-2">
                          <div className="flex justify-between text-gray-600">
                              <span>Subtotal Productos:</span>
                              <span>${lastSale.subtotal}</span>
                          </div>
                          {lastSale.total - lastSale.subtotal > 0 && (
                             <div className="flex justify-between text-red-500">
                                 <span>Deuda Anterior:</span>
                                 <span>${lastSale.total - lastSale.subtotal}</span>
                             </div>
                          )}
                          <div className="flex justify-between text-xl font-bold text-purple-900 border-t border-dashed pt-2 mt-2">
                              <span>TOTAL:</span>
                              <span>${lastSale.total}</span>
                          </div>
                          <div className="flex justify-between text-green-700 font-medium">
                              <span>Abonado:</span>
                              <span>${lastSale.amountPaid}</span>
                          </div>
                          <div className="flex justify-between text-red-600 font-bold bg-red-50 p-2 rounded">
                              <span>Saldo Pendiente (Deuda):</span>
                              <span>${lastSale.debtGenerated}</span>
                          </div>
                      </div>
                      
                      <div className="mt-8 text-center text-xs text-gray-400">
                          <p>Gracias por confiar en Cooperativa Púrpura Plan B</p>
                      </div>
                  </div>

                  {/* Actions Bar (Hidden on Print) */}
                  <div className="bg-gray-50 p-4 flex gap-2 no-print border-t">
                      <button onClick={handleNewSale} className="flex-1 py-2 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium text-sm">
                          Nueva Venta
                      </button>
                      <button onClick={handleShareWhatsApp} className="flex-1 py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium text-sm flex items-center justify-center gap-2">
                          <Share2 size={16}/> WhatsApp
                      </button>
                      <button onClick={handlePrint} className="flex-1 py-2 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium text-sm flex items-center justify-center gap-2">
                          <Printer size={16}/> Imprimir/PDF
                      </button>
                  </div>
              </div>
          </div>
      )
  }

  // ---- CONFIRMATION MODAL ----
  if (showConfirmation) {
     return (
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-purple-800 mb-4">Confirmar Venta / Entrega</h2>
            <div className="mb-6">
                <p className="font-semibold text-lg">{selectedCustomer?.name}</p>
                <div className="mt-4 space-y-2 border-t pt-4">
                    <div className="flex justify-between"><span>Productos:</span> <span>${cartTotal}</span></div>
                    <div className="flex justify-between text-red-600"><span>Deuda Anterior:</span> <span>${currentDebt}</span></div>
                    <div className="flex justify-between font-bold text-xl border-t pt-2"><span>Total Final:</span> <span>${grandTotal}</span></div>
                </div>
                
                <div className="mt-6 bg-purple-50 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-purple-800 flex items-center gap-2"><RotateCcw size={18}/> Envases Retornados (Vacíos)</h3>
                    <div className="space-y-3">
                        {availableBottleTypes.length === 0 && <p className="text-sm text-gray-500">No hay productos con envases configurados.</p>}
                        {availableBottleTypes.map(label => (
                            <div key={label} className="flex justify-between items-center bg-white p-2 rounded shadow-sm">
                                <span className="font-medium">Bidones {label}</span>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => updateEmpties(label, -1)} className="p-1 bg-gray-200 rounded hover:bg-gray-300"><Minus size={16} /></button>
                                    <span className="w-8 text-center font-bold">{getEmptyCount(label)}</span>
                                    <button onClick={() => updateEmpties(label, 1)} className="p-1 bg-purple-200 text-purple-800 rounded hover:bg-purple-300"><Plus size={16} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Monto Abonado (Efectivo/Transferencia)</label>
                    <input 
                        type="number" 
                        value={paymentAmount} 
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        placeholder="0.00"
                    />
                    <p className="text-sm text-gray-500 mt-1">Si abona menos del total, la diferencia se sumará a su deuda.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <button onClick={() => setShowConfirmation(false)} className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-50">Volver</button>
                <button 
                    onClick={handleSale} 
                    className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 flex justify-center items-center gap-2"
                >
                    <Save size={20} /> Finalizar Venta
                </button>
            </div>
        </div>
     )
  }

  // ---- MAIN POS VIEW ----
  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Product List */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input 
                type="text" 
                placeholder="Buscar productos..." 
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-500 focus:ring-0 transition-colors"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 overflow-y-auto pb-20 lg:pb-0">
            {filteredProducts.map(product => (
                <div key={product.id} 
                     onClick={() => addToCart(product)}
                     className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer border border-transparent hover:border-purple-300 transition-all flex flex-col justify-between h-32"
                >
                    <div>
                        <h3 className="font-bold text-gray-800 leading-tight">{product.name}</h3>
                        {product.requiresBottle && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full mt-1 inline-block">{product.capacityLabel}</span>}
                    </div>
                    <p className="text-lg font-bold text-purple-700">${product.price}</p>
                </div>
            ))}
        </div>
      </div>

      {/* Cart / Sidebar */}
      <div className="lg:w-96 bg-white rounded-xl shadow-lg flex flex-col h-[calc(100vh-140px)] lg:h-auto border border-purple-100">
        <div className="p-4 border-b">
            <h2 className="text-xl font-bold text-purple-900 flex items-center gap-2">
                <ShoppingCart className="text-purple-600" /> Carrito
            </h2>
        </div>

        {/* Customer Selector */}
        <div className="p-4 bg-purple-50">
            {selectedCustomer ? (
                 <div className="flex justify-between items-center">
                    <div>
                        <p className="font-bold">{selectedCustomer.name}</p>
                        <p className={`text-sm ${selectedCustomer.debt > 0 ? 'text-red-600 font-bold' : 'text-green-600'}`}>
                            Deuda: ${selectedCustomer.debt}
                        </p>
                    </div>
                    <button onClick={() => setSelectedCustomerId('')} className="text-gray-500 hover:text-red-500"><Trash2 size={18}/></button>
                 </div>
            ) : (
                <div className="relative">
                    <input 
                        type="text" 
                        placeholder="Buscar cliente..." 
                        className="w-full p-2 rounded border focus:ring-2 focus:ring-purple-500 outline-none"
                        value={customerSearch}
                        onChange={e => setCustomerSearch(e.target.value)}
                    />
                    {customerSearch && (
                        <div className="absolute top-full left-0 w-full bg-white border rounded shadow-lg max-h-40 overflow-y-auto z-10">
                            {filteredCustomers.map(c => (
                                <div 
                                    key={c.id} 
                                    className="p-2 hover:bg-purple-50 cursor-pointer border-b last:border-0"
                                    onClick={() => { setSelectedCustomerId(c.id); setCustomerSearch(''); }}
                                >
                                    {c.name}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
                    <Package size={32} />
                    <p className="text-center text-sm">El carrito está vacío.<br/>Selecciona productos o pulsa "Continuar"<br/>para registrar solo devoluciones.</p>
                </div>
            )}
            {cart.map(item => (
                <div key={item.product.id} className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                    <div className="flex-1">
                        <p className="font-medium text-sm leading-tight">{item.product.name}</p>
                        <p className="text-xs text-gray-500">${item.product.price} u.</p>
                    </div>
                    <div className="flex items-center gap-2">
                         <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1 text-gray-500 hover:bg-gray-200 rounded"><Minus size={14} /></button>
                         <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                         <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1 text-purple-600 hover:bg-purple-100 rounded"><Plus size={14} /></button>
                         <button onClick={() => removeFromCart(item.product.id)} className="ml-2 text-red-400 hover:text-red-600"><Trash2 size={14}/></button>
                    </div>
                </div>
            ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50">
             <div className="space-y-1 mb-4 text-sm">
                <div className="flex justify-between"><span>Subtotal:</span> <span>${cartTotal}</span></div>
                {selectedCustomer && selectedCustomer.debt > 0 && (
                     <div className="flex justify-between text-red-600"><span>Deuda (+):</span> <span>${selectedCustomer.debt}</span></div>
                )}
             </div>
             <div className="flex justify-between items-center mb-4 text-xl font-bold text-purple-900">
                <span>Total:</span>
                <span>${grandTotal}</span>
             </div>
             <button 
                onClick={() => setShowConfirmation(true)}
                disabled={!selectedCustomer}
                className={`w-full py-3 rounded-xl font-bold text-white flex justify-center items-center gap-2 transition-all
                    ${!selectedCustomer ? 'bg-gray-300 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 shadow-lg hover:shadow-xl'}
                `}
             >
                <Save size={20} /> Continuar
             </button>
        </div>
      </div>
    </div>
  );
};

export default POS;