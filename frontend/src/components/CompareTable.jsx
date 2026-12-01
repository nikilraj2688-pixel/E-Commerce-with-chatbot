export default function CompareTable({ products }) {
  if (!products || products.length < 2) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 mt-2 overflow-x-auto">
      <p className="text-xs font-semibold text-slate-800 mb-2">Product Comparison</p>
      <table className="w-full text-xs text-left border-collapse">
        <thead>
          <tr className="bg-slate-100">
            <th className="p-1.5 border border-slate-200">Feature</th>
            {products.map((p) => (
              <th key={p.id} className="p-1.5 border border-slate-200 font-semibold">{p.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="p-1.5 border border-slate-200 font-medium">Price</td>
            {products.map((p) => (
              <td key={p.id} className="p-1.5 border border-slate-200 font-bold">₹{p.price}</td>
            ))}
          </tr>
          <tr>
            <td className="p-1.5 border border-slate-200 font-medium">Rating</td>
            {products.map((p) => (
              <td key={p.id} className="p-1.5 border border-slate-200">{p.rating} ★ ({p.reviewCount})</td>
            ))}
          </tr>
          <tr>
            <td className="p-1.5 border border-slate-200 font-medium">Stock</td>
            {products.map((p) => (
              <td key={p.id} className="p-1.5 border border-slate-200">
                {p.inStock ? 'In Stock' : 'Out of Stock'}
              </td>
            ))}
          </tr>
          <tr>
            <td className="p-1.5 border border-slate-200 font-medium">Colors</td>
            {products.map((p) => (
              <td key={p.id} className="p-1.5 border border-slate-200">
                {p.colors?.length ? p.colors.join(', ') : 'N/A'}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
