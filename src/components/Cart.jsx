import React from 'react';

const Cart = ({ items, onUpdateQuantity, onRemove, onCheckout, total }) => {
  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(price);

  const totalItems = items.reduce((a, b) => a + b.quantity, 0);

  return (
    <div className="flex flex-col h-full bg-[#0f1117]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#30363d]">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Carrito</h2>
          {items.length > 0 && (
            <span className="text-xs bg-[#1db954] text-[#0f1117] font-bold px-2 py-0.5 rounded-full">
              {totalItems}
            </span>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto py-2">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full pb-8 text-center px-4">
            <div className="w-14 h-14 rounded-full bg-[#161b22] border border-[#30363d] flex items-center justify-center text-2xl mb-3">
              🛒
            </div>
            <p className="text-[#8b949e] text-sm font-medium">Carrito vacío</p>
            <p className="text-[#8b949e] text-xs mt-1">Seleccioná productos del catálogo</p>
          </div>
        ) : (
          <div className="px-3 space-y-1.5">
            {items.map((item) => (
              <div key={item.id} className="bg-[#161b22] border border-[#30363d] rounded-lg p-3 group">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="text-xs font-semibold text-white leading-tight flex-1 line-clamp-2">
                    {item.name}
                  </h4>
                  <button
                    onClick={() => onRemove(item.id)}
                    className="text-[#8b949e] hover:text-red-400 text-xs transition-colors shrink-0 opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      className="w-6 h-6 rounded-md bg-[#30363d] hover:bg-[#484f58] text-white text-sm flex items-center justify-center transition-colors font-bold"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-sm font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      className="w-6 h-6 rounded-md bg-[#1db954]/20 hover:bg-[#1db954] text-[#1db954] hover:text-[#0f1117] text-sm flex items-center justify-center transition-colors font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm font-black text-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>

                {item.quantity > 1 && (
                  <p className="text-[10px] text-[#8b949e] mt-1 text-right">
                    {formatPrice(item.price)} c/u
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[#30363d] p-4 bg-[#161b22]">
        {items.length > 0 && (
          <div className="mb-3 space-y-1">
            <div className="flex justify-between text-xs text-[#8b949e]">
              <span>{totalItems} artículo{totalItems !== 1 ? 's' : ''}</span>
              <span>{items.length} producto{items.length !== 1 ? 's' : ''} distintos</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-[#8b949e] font-medium">Total</span>
              <span className="text-2xl font-black text-white">{formatPrice(total)}</span>
            </div>
          </div>
        )}

        <button
          onClick={onCheckout}
          disabled={items.length === 0}
          className={`w-full py-3.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all duration-200 ${
            items.length === 0
              ? 'bg-[#30363d] text-[#8b949e] cursor-not-allowed'
              : 'bg-[#1db954] hover:bg-[#1ed760] text-[#0f1117] shadow-[0_4px_20px_rgba(29,185,84,0.3)] hover:shadow-[0_4px_28px_rgba(29,185,84,0.5)] active:scale-[0.98]'
          }`}
        >
          {items.length === 0 ? 'Carrito vacío' : '💳 Cobrar'}
        </button>
      </div>
    </div>
  );
};

export default Cart;