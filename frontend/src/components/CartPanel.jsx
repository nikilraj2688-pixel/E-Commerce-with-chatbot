import { ShoppingCart, Trash2 } from 'lucide-react';

export default function CartPanel({ cart, onRemoveItem }) {
  const items = cart?.items || [];
  const total = cart?.total || 0;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 mt-2">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <ShoppingCart className="w-4 h-4 text-[#FF9900]" />
          Shopping Cart ({items.length})
        </span>
        <span className="text-xs font-bold text-slate-900">Total: ₹{total}</span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500 py-2">Your cart is empty.</p>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-2 text-xs bg-slate-50 p-2 rounded">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate">{item.title}</p>
                <p className="text-[11px] text-slate-500">
                  {[item.color, item.size ? `Size ${item.size}` : null, `Qty: ${item.quantity}`]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">₹{item.price * item.quantity}</span>
                {onRemoveItem && (
                  <button
                    onClick={() => onRemoveItem(`Remove ${item.title} from cart`)}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
