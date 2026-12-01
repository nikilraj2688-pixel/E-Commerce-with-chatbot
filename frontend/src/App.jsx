import { useState, useEffect } from 'react';
import { ShoppingBag, Star, CheckCircle2, XCircle } from 'lucide-react';
import ChatWidget from './components/ChatWidget';

export default function App() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAllCategories, setShowAllCategories] = useState(false);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]));
  }, []);

  const categories = [
    'all',
    'Electronics',
    'Clothing & Accessories',
    'Computers & Accessories',
    'Home & Kitchen',
    'Appliances',
    'Beauty & Personal Care',
    'Books',
    'Shoes & Handbags',
    'Sports, Fitness & Outdoors',
    'Toys & Games',
    'Baby Products',
    'Grocery & Gourmet Foods',
    'Car & Motorbike',
    'Pet Supplies',
    'Office Products',
    'Watches & Jewellery',
    'Garden & Outdoors',
    'Musical Instruments',
    'Video Games',
    'Tools & Home Improvement'
  ];
  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Nav */}
      <header className="bg-[#131921] text-white px-4 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#FF9900]" />
            <span className="text-lg font-bold tracking-tight">
              Shop<span className="text-[#FF9900]">Mate</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4">
        <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-end gap-3 mb-4">
              <div className="flex flex-wrap gap-1.5">
                {(showAllCategories ? categories : categories.slice(0, 7)).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#131921] text-[#FF9900]'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  onClick={() => setShowAllCategories(!showAllCategories)}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                >
                  {showAllCategories ? 'Show less' : `+ ${categories.length - 7} more`}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative aspect-[4/5] w-full bg-slate-50 overflow-hidden">
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = '/images/placeholder.svg'; }}
                    />
                    {p.prime && (
                      <span className="absolute top-2 left-2 bg-[#131921] text-[#FF9900] text-[10px] font-bold px-2 py-0.5 rounded">
                        PRIME
                      </span>
                    )}
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] text-slate-500">{p.brand}</p>
                      <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">{p.title}</h3>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3.5 h-3.5 fill-[#FF9900] text-[#FF9900]" />
                        <span className="text-xs font-medium">{p.rating}</span>
                        <span className="text-[11px] text-slate-400">({p.reviewCount})</span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-base font-bold text-slate-900">₹{p.price}</span>
                      {p.inStock ? (
                        <span className="text-[11px] text-emerald-600 flex items-center gap-0.5 font-medium">
                          <CheckCircle2 className="w-3 h-3" /> In Stock
                        </span>
                      ) : (
                        <span className="text-[11px] text-red-600 flex items-center gap-0.5 font-medium">
                          <XCircle className="w-3 h-3" /> Out of Stock
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <ChatWidget fullPage={false} />
          </div>
      </main>
    </div>
  );
}
