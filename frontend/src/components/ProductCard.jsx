import { Star, ShoppingCart, Eye, CheckCircle2, XCircle } from 'lucide-react';

export default function ProductCard({ product, onViewDetails, onAddToCart }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="relative aspect-[4/5] w-full bg-slate-50 flex items-center justify-center overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={(e) => { e.target.src = '/images/placeholder.svg'; }}
        />
        {product.prime && (
          <span className="absolute top-2 left-2 bg-[#131921] text-[#FF9900] text-[10px] font-bold px-2 py-0.5 rounded">
            PRIME
          </span>
        )}
        {product.discount > 0 && (
          <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            -{product.discount}%
          </span>
        )}
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-[11px] text-slate-500 font-medium">{product.brand}</p>
          <h4 className="text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
            {product.title}
          </h4>

          <div className="flex items-center gap-1 mt-1">
            <Star className="w-3.5 h-3.5 fill-[#FF9900] text-[#FF9900]" />
            <span className="text-xs font-medium text-slate-700">{product.rating}</span>
            <span className="text-[11px] text-slate-400">({product.reviewCount})</span>
          </div>

          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-sm font-bold text-slate-900">₹{product.price}</span>
            {product.originalPrice > product.price && (
              <span className="text-[11px] text-slate-400 line-through">₹{product.originalPrice}</span>
            )}
          </div>

          <div className="flex items-center gap-1 mt-1 text-[11px]">
            {product.inStock ? (
              <span className="text-emerald-600 flex items-center gap-0.5 font-medium">
                <CheckCircle2 className="w-3 h-3" /> In Stock
              </span>
            ) : (
              <span className="text-red-600 flex items-center gap-0.5 font-medium">
                <XCircle className="w-3 h-3" /> Out of Stock
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-1.5 pt-1">
          <button
            onClick={() => onViewDetails(product)}
            className="flex-1 flex items-center justify-center gap-1 text-[11px] font-medium border border-slate-300 rounded py-1.5 hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <Eye className="w-3 h-3" /> Details
          </button>
          <button
            disabled={!product.inStock}
            onClick={() => onAddToCart(product)}
            className="flex-1 flex items-center justify-center gap-1 text-[11px] font-semibold bg-[#FF9900] hover:bg-[#e88b00] disabled:bg-slate-200 disabled:text-slate-400 text-[#131921] rounded py-1.5 cursor-pointer"
          >
            <ShoppingCart className="w-3 h-3" /> Add
          </button>
        </div>
      </div>
    </div>
  );
}
