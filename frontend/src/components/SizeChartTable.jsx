export default function SizeChartTable({ data }) {
  if (!data || !data.sizeChart) return null;
  const entries = Object.entries(data.sizeChart);
  if (entries.length === 0) return null;

  const isShoes = data.category === 'shoes';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 mt-2 overflow-x-auto">
      <p className="text-xs font-semibold text-slate-800 mb-2">{data.title} — Size Chart</p>
      <table className="w-full text-xs text-left border-collapse">
        <thead>
          <tr className="bg-slate-100 text-slate-700">
            <th className="p-1.5 border border-slate-200">Size</th>
            {isShoes ? (
              <>
                <th className="p-1.5 border border-slate-200">UK</th>
                <th className="p-1.5 border border-slate-200">US</th>
                <th className="p-1.5 border border-slate-200">EU</th>
                <th className="p-1.5 border border-slate-200">CM</th>
              </>
            ) : (
              <>
                <th className="p-1.5 border border-slate-200">Chest (in / cm)</th>
                <th className="p-1.5 border border-slate-200">Waist (in / cm)</th>
                <th className="p-1.5 border border-slate-200">Length (in / cm)</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {entries.map(([size, dims]) => (
            <tr key={size} className="hover:bg-slate-50">
              <td className="p-1.5 border border-slate-200 font-semibold">{size}</td>
              {isShoes ? (
                <>
                  <td className="p-1.5 border border-slate-200">{dims.uk}</td>
                  <td className="p-1.5 border border-slate-200">{dims.us}</td>
                  <td className="p-1.5 border border-slate-200">{dims.eu}</td>
                  <td className="p-1.5 border border-slate-200">{dims.cm}</td>
                </>
              ) : (
                <>
                  <td className="p-1.5 border border-slate-200">{dims.chest?.in}" / {dims.chest?.cm} cm</td>
                  <td className="p-1.5 border border-slate-200">{dims.waist?.in}" / {dims.waist?.cm} cm</td>
                  <td className="p-1.5 border border-slate-200">{dims.length?.in}" / {dims.length?.cm} cm</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
