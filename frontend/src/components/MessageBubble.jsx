import ProductCard from './ProductCard';
import SizeChartTable from './SizeChartTable';
import ColorSwatches from './ColorSwatches';
import CompareTable from './CompareTable';
import CartPanel from './CartPanel';
import QuickReplies from './QuickReplies';

export default function MessageBubble({ msg, onQuickReply, onViewDetails, onAddToCart }) {
  const isUser = msg.sender === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isUser
              ? 'bg-[#131921] text-white rounded-br-none'
              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
          }`}
        >
          <p>{msg.text}</p>
        </div>

        {!isUser && msg.payload?.type === 'products' && msg.payload.data?.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2 w-full">
            {msg.payload.data.slice(0, 6).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onViewDetails={onViewDetails}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}

        {!isUser && msg.payload?.type === 'sizeChart' && (
          <div className="w-full">
            <SizeChartTable data={msg.payload.data} />
          </div>
        )}

        {!isUser && msg.payload?.type === 'colors' && (
          <div className="w-full">
            <ColorSwatches data={msg.payload.data} onSelectColor={onQuickReply} />
          </div>
        )}

        {!isUser && msg.payload?.type === 'compare' && (
          <div className="w-full">
            <CompareTable products={msg.payload.data} />
          </div>
        )}

        {!isUser && msg.payload?.type === 'cart' && (
          <div className="w-full">
            <CartPanel cart={msg.payload.data} onRemoveItem={onQuickReply} />
          </div>
        )}

        {!isUser && msg.quickReplies?.length > 0 && (
          <QuickReplies replies={msg.quickReplies} onSelect={onQuickReply} />
        )}
      </div>
    </div>
  );
}
