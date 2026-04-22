import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const formatCurrency = (val) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(val);

const formatDate = (isoString) =>
  new Date(isoString).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

const CustomTooltip = ({ active, payload, label, currency }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1c2128] border border-[#30363d] rounded-lg px-3 py-2 text-xs shadow-xl">
        <p className="text-[#8b949e] mb-1">{label}</p>
        <p className="text-[#1db954] font-bold">
          {currency ? formatCurrency(payload[0].value) : payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const AdminView = ({ onNotification }) => {
  const [activeTab, setActiveTab] = useState('history');
  const [sales, setSales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [salesTrend, setSalesTrend] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', price: '' });
  const [productSearch, setProductSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [editingSale, setEditingSale] = useState(null);
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [saleFormData, setSaleFormData] = useState({ total: '', payment_method: '' });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    if (!window.electronAPI) return;
    setIsLoading(true);
    try {
      if (activeTab === 'history') {
        const data = await window.electronAPI.getSales();
        setSales(data);
      } else if (activeTab === 'charts') {
        const [top, trend] = await Promise.all([
          window.electronAPI.getTopProducts(),
          window.electronAPI.getSalesTrend()
        ]);
        setTopProducts(top);
        setSalesTrend(trend);
      } else if (activeTab === 'products') {
        const data = await window.electronAPI.getProducts();
        setProducts(data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;
    const productData = { ...formData, price: parseFloat(formData.price) };

    if (editingProduct) {
      await window.electronAPI.updateProduct({ ...productData, id: editingProduct.id });
      onNotification?.('✓ Producto actualizado');
    } else {
      await window.electronAPI.addProduct(productData);
      onNotification?.('✓ Producto agregado');
    }

    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({ name: '', price: '' });
    loadData();
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({ name: product.name, price: product.price });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar este producto?')) {
      const result = await window.electronAPI.deleteProduct(id);
      if (result.success) {
        onNotification?.('Producto eliminado');
        loadData();
      } else {
        onNotification?.(result.message, 'error');
      }
    }
  };

  const handleClearHistory = async () => {
    if (confirm('⚠️ ¿Borrar TODO el historial de ventas?\n\nEsta acción no se puede deshacer.')) {
      const result = await window.electronAPI.clearSales();
      if (result.success) {
        onNotification?.('✓ Historial limpiado');
        loadData();
      } else {
        onNotification?.('Error: ' + result.error, 'error');
      }
    }
  };

  const handleEditSale = (sale) => {
    setEditingSale(sale);
    setSaleFormData({ total: sale.total, payment_method: sale.payment_method });
    setIsSaleModalOpen(true);
  };

  const handleSaveSale = async (e) => {
    e.preventDefault();
    const result = await window.electronAPI.updateSale({
      id: editingSale.id,
      total: parseFloat(saleFormData.total),
      payment_method: saleFormData.payment_method
    });
    if (result.success) {
      setIsSaleModalOpen(false);
      setEditingSale(null);
      onNotification?.('✓ Venta actualizada');
      loadData();
    } else {
      onNotification?.('Error: ' + result.error, 'error');
    }
  };

  const totalVentas = sales.reduce((a, b) => a + b.total, 0);
  const ventasEfectivo = sales.filter(s => s.payment_method === 'Efectivo').reduce((a, b) => a + b.total, 0);
  const ventasTransferencia = sales.filter(s => s.payment_method === 'Transferencia').reduce((a, b) => a + b.total, 0);

  const filteredProducts = products.filter(p =>
    !productSearch || p.name?.toLowerCase().includes(productSearch.toLowerCase())
  );

  const tabs = [
    { id: 'history', label: 'Ventas', icon: '📋' },
    { id: 'charts', label: 'Análisis', icon: '📊' },
    { id: 'products', label: 'Productos', icon: '📦' },
  ];

  const inputClass = "w-full bg-[#0f1117] border border-[#30363d] text-white placeholder-[#8b949e] px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-[#1db954] transition-colors";
  const labelClass = "block text-xs font-semibold text-[#8b949e] uppercase tracking-wider mb-1.5";

  return (
    <div className="h-full flex flex-col bg-[#0f1117] overflow-hidden">
      {/* Tab Bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#30363d] bg-[#161b22]">
        <div className="flex gap-1 bg-[#0f1117] rounded-lg p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-[#1db954] text-[#0f1117]'
                  : 'text-[#8b949e] hover:text-white'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'history' && (
            <button
              onClick={handleClearHistory}
              className="text-xs text-red-400 hover:text-red-300 border border-red-400/30 hover:border-red-400/60 px-3 py-1.5 rounded-lg transition-all font-medium"
            >
              🗑️ Limpiar historial
            </button>
          )}
          <button
            onClick={loadData}
            className={`text-xs text-[#8b949e] hover:text-white border border-[#30363d] hover:border-[#484f58] px-3 py-1.5 rounded-lg transition-all font-medium ${isLoading ? 'opacity-50' : ''}`}
          >
            {isLoading ? '⏳' : '🔄'} Actualizar
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-5">

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div>
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { label: 'Total Facturado', value: formatCurrency(totalVentas), color: 'text-[#1db954]' },
                { label: 'Efectivo', value: formatCurrency(ventasEfectivo), color: 'text-emerald-400' },
                { label: 'Transferencia', value: formatCurrency(ventasTransferencia), color: 'text-blue-400' },
              ].map(stat => (
                <div key={stat.label} className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
                  <p className="text-xs text-[#8b949e] mb-1">{stat.label}</p>
                  <p className={`text-xl font-black ${stat.color}`}>{stat.value}</p>
                  <p className="text-xs text-[#8b949e] mt-1">{sales.length} ventas</p>
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#30363d]">
                    {['#', 'Fecha', 'Productos', 'Pago', 'Total', ''].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-bold text-[#8b949e] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale, i) => (
                    <tr key={sale.id} className={`border-b border-[#30363d]/50 hover:bg-[#1c2128] transition-colors ${i % 2 === 0 ? '' : 'bg-[#0f1117]/30'}`}>
                      <td className="px-4 py-3 text-xs text-[#8b949e] font-mono">#{sale.id}</td>
                      <td className="px-4 py-3 text-xs text-[#8b949e] whitespace-nowrap">{formatDate(sale.date)}</td>
                      <td className="px-4 py-3 text-xs text-[#c9d1d9] max-w-xs truncate">{sale.products_summary}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          sale.payment_method === 'Efectivo'
                            ? 'bg-[#1a2e1a] text-[#1db954]'
                            : 'bg-[#1a2535] text-[#58a6ff]'
                        }`}>
                          {sale.payment_method}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-black text-white text-right">{formatCurrency(sale.total)}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleEditSale(sale)}
                          className="text-[#8b949e] hover:text-[#1db954] text-sm transition-colors"
                          title="Editar"
                        >✏️</button>
                      </td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-4 py-12 text-center text-[#8b949e] text-sm">
                        No hay ventas registradas aún
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CHARTS TAB */}
        {activeTab === 'charts' && (
          <div className="space-y-5">
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
              <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">🏆 Top 5 Productos</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProducts} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                    <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#8b949e', fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="total_sold" fill="#1db954" radius={[4, 4, 0, 0]} name="Unidades" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
              <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">📈 Tendencia de Ventas (30 días)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesTrend} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                    <XAxis dataKey="sale_date" tick={{ fill: '#8b949e', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip currency />} />
                    <Line type="monotone" dataKey="daily_total" stroke="#1db954" strokeWidth={2} dot={{ fill: '#1db954', r: 3 }} name="Total Diario" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="relative flex-1 max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b949e] text-xs">🔍</span>
                <input
                  type="text"
                  placeholder="Buscar producto..."
                  className={`${inputClass} pl-8`}
                  value={productSearch}
                  onChange={e => setProductSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#8b949e]">{filteredProducts.length} productos</span>
                <button
                  onClick={() => { setEditingProduct(null); setFormData({ name: '', price: '' }); setIsModalOpen(true); }}
                  className="bg-[#1db954] hover:bg-[#1ed760] text-[#0f1117] px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                >
                  + Nuevo
                </button>
              </div>
            </div>

            <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#30363d]">
                    {['#', 'Producto', 'Precio', 'Acciones'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-bold text-[#8b949e] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product, i) => (
                    <tr key={product.id} className={`border-b border-[#30363d]/50 hover:bg-[#1c2128] transition-colors ${i % 2 === 0 ? '' : 'bg-[#0f1117]/30'}`}>
                      <td className="px-4 py-3 text-xs text-[#8b949e] font-mono w-12">#{product.id}</td>
                      <td className="px-4 py-3 text-sm text-white font-medium">{product.name}</td>
                      <td className="px-4 py-3 text-sm font-black text-[#1db954]">{formatCurrency(product.price)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="text-xs bg-[#1a2535] text-[#58a6ff] hover:bg-[#1e6fba] hover:text-white px-3 py-1 rounded-lg transition-colors font-medium"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="text-xs bg-[#2a1a1a] text-red-400 hover:bg-red-600 hover:text-white px-3 py-1 rounded-lg transition-colors font-medium"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Add/Edit Product */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
            <h3 className="text-lg font-bold mb-5">
              {editingProduct ? '✏️ Editar Producto' : '+ Nuevo Producto'}
            </h3>
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className={labelClass}>Nombre</label>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Ej: Fernet Litro"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className={labelClass}>Precio (ARS)</label>
                <input
                  type="number"
                  step="1"
                  className={inputClass}
                  placeholder="Ej: 18500"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 text-[#8b949e] hover:text-white border border-[#30363d] hover:border-[#484f58] rounded-lg text-sm font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#1db954] hover:bg-[#1ed760] text-[#0f1117] rounded-lg text-sm font-bold transition-colors"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Sale */}
      {isSaleModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
            <h3 className="text-lg font-bold mb-5">✏️ Editar Venta #{editingSale?.id}</h3>
            <form onSubmit={handleSaveSale} className="space-y-4">
              <div>
                <label className={labelClass}>Total ($)</label>
                <input
                  type="number"
                  step="1"
                  className={inputClass}
                  value={saleFormData.total}
                  onChange={e => setSaleFormData({ ...saleFormData, total: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Método de Pago</label>
                <select
                  className={inputClass}
                  value={saleFormData.payment_method}
                  onChange={e => setSaleFormData({ ...saleFormData, payment_method: e.target.value })}
                >
                  <option value="Efectivo">Efectivo</option>
                  <option value="Transferencia">Transferencia</option>
                  <option value="Tarjeta">Tarjeta</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSaleModalOpen(false)}
                  className="flex-1 py-2.5 text-[#8b949e] hover:text-white border border-[#30363d] hover:border-[#484f58] rounded-lg text-sm font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#1db954] hover:bg-[#1ed760] text-[#0f1117] rounded-lg text-sm font-bold transition-colors"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;