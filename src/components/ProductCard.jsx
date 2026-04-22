import React from 'react';

const ProductCard = ({ product, onAddToCart, cartItems = [] }) => {
  const inCart = cartItems.find(item => item.id === product.id);
  const isCombo = product.name?.toLowerCase().startsWith('combo');

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(price);

  return (
    <div
      onClick={() => onAddToCart(product)}
      className={`relative group cursor-pointer rounded-xl border transition-all duration-200 overflow-hidden select-none
        ${inCart
          ? 'bg-[#1a2e1a] border-[#1db954]/60 shadow-[0_0_12px_rgba(29,185,84,0.15)]'
          : 'bg-[#161b22] border-[#30363d] hover:border-[#1db954]/50 hover:bg-[#1a1f27]'
        }`}
    >
      {/* Top accent bar */}
      {isCombo && (
        <div className="h-0.5 bg-gradient-to-r from-[#1db954] to-[#0ea5e9]" />
      )}

      <div className="p-3">
        {/* Tags row */}
        <div className="flex items-center gap-1.5 mb-2">
          {isCombo && (
            <span className="text-[9px] font-bold uppercase tracking-wider bg-[#1db954]/20 text-[#1db954] px-1.5 py-0.5 rounded">
              Combo
            </span>
          )}
          {inCart && (
            <span className="text-[9px] font-bold uppercase tracking-wider bg-[#1db954] text-[#0f1117] px-1.5 py-0.5 rounded ml-auto">
              ×{inCart.quantity}
            </span>
          )}
        </div>

        {/* Name */}
        <h3 className={`text-sm font-semibold leading-tight mb-2 line-clamp-2 ${
          inCart ? 'text-[#1db954]' : 'text-white'
        }`}>
          {isCombo ? product.name.replace(/^Combo:\s*/i, '') : product.name}
        </h3>

        {/* Price */}
        <div className="flex items-center justify-between">
          <span className={`text-base font-black ${inCart ? 'text-[#1db954]' : 'text-white'}`}>
            {formatPrice(product.price)}
          </span>
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm transition-all duration-200
            ${inCart
              ? 'bg-[#1db954] text-[#0f1117]'
              : 'bg-[#30363d] text-[#8b949e] group-hover:bg-[#1db954] group-hover:text-[#0f1117]'
            }`}>
            {inCart ? '✓' : '+'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;