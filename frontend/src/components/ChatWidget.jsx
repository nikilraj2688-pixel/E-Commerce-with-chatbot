import { useState, useRef, useEffect } from 'react';
import { Send, Bot, ShoppingCart, MessageSquare, X, Minimize2, Maximize2 } from 'lucide-react';
import MessageBubble from './MessageBubble';

export default function ChatWidget({ fullPage = false }) {
  const [isOpen, setIsOpen] = useState(fullPage);
  const [sessionId] = useState(() => `sess-${Math.random().toString(36).slice(2, 10)}`);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Hello! Welcome to ShopMate Assistant. Ask me to search products, check sizes, colors, or manage your cart!",
      quickReplies: ['Show cotton kurtis', 'Phones under 15000', 'Show black shirts', 'Show my cart']
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  async function sendMessage(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return;

    const userMsg = { id: Date.now(), sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: trimmed })
      });
      const data = await res.json();

      if (data.payload?.type === 'cart' && data.payload.data?.items) {
        const count = data.payload.data.items.reduce((s, i) => s + i.quantity, 0);
        setCartCount(count);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: data.reply || 'Sorry, something went wrong.',
          payload: data.payload,
          quickReplies: data.quickReplies || []
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Unable to reach the server. Please make sure the backend is running.'
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  function handleViewDetails(product) {
    sendMessage(`Tell me about ${product.title}`);
  }

  function handleAddToCart(product) {
    sendMessage(`Add ${product.title} to cart`);
  }

  if (!fullPage && !isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-5 right-5 bg-[#131921] hover:bg-[#232f3e] text-white p-4 rounded-full shadow-lg flex items-center gap-2 cursor-pointer z-50"
      >
        <MessageSquare className="w-6 h-6 text-[#FF9900]" />
        <span className="text-sm font-semibold hidden sm:inline">ShopMate Chat</span>
      </button>
    );
  }

  const containerClass = fullPage
    ? 'flex flex-col h-[calc(100vh-4rem)] max-w-4xl mx-auto bg-slate-50 border border-slate-200 rounded-xl shadow-md overflow-hidden'
    : 'fixed bottom-5 right-5 w-[92vw] sm:w-[420px] h-[600px] bg-slate-50 border border-slate-300 rounded-xl shadow-2xl flex flex-col overflow-hidden z-50';

  return (
    <div className={containerClass}>
      {/* Header */}
      <div className="bg-[#131921] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-[#FF9900] text-[#131921] p-1.5 rounded-lg">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold leading-tight">ShopMate Assistant</h3>
            <p className="text-[11px] text-slate-300">Rule-Based Shopping Bot</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => sendMessage('Show my cart')}
            className="relative p-1.5 hover:bg-[#232f3e] rounded-lg cursor-pointer"
            title="View Cart"
          >
            <ShoppingCart className="w-5 h-5 text-[#FF9900]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF9900] text-[#131921] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          {!fullPage && (
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-[#232f3e] rounded-lg cursor-pointer"
              title="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            onQuickReply={sendMessage}
            onViewDetails={handleViewDetails}
            onAddToCart={handleAddToCart}
          />
        ))}

        {isTyping && (
          <div className="flex justify-start mb-3">
            <div className="bg-white border border-slate-200 px-3.5 py-2 rounded-2xl rounded-bl-none text-xs text-slate-500">
              Typing...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="bg-white border-t border-slate-200 p-3 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about kurtis, phones under 15000, sizes..."
          className="flex-1 text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[#FF9900]"
        />
        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          className="bg-[#FF9900] hover:bg-[#e88b00] disabled:bg-slate-200 text-[#131921] p-2.5 rounded-lg cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
