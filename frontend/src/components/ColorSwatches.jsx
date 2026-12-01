const COLOR_HEX = {
  red: '#dc2626',
  blue: '#2563eb',
  black: '#171717',
  white: '#ffffff',
  grey: '#6b7280',
  green: '#16a34a',
  yellow: '#eab308',
  pink: '#ec4899',
  mustard: '#ca8a04',
  navy: '#1e3a8a',
  olive: '#4d7c0f',
  maroon: '#7f1d1d',
  gold: '#d97706',
  brown: '#78350f',
  silver: '#cbd5e1',
  beige: '#d6d3d1'
};

export default function ColorSwatches({ data, onSelectColor }) {
  if (!data || !data.colors) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 mt-2">
      <p className="text-xs font-semibold text-slate-800 mb-2">Available Colors:</p>
      <div className="flex flex-wrap gap-2">
        {data.colors.map((color) => (
          <button
            key={color}
            onClick={() => onSelectColor(`Is ${color.toLowerCase()} available in M?`)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 hover:border-[#FF9900] text-xs font-medium text-slate-700 bg-slate-50 cursor-pointer"
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-slate-300"
              style={{ backgroundColor: COLOR_HEX[color.toLowerCase()] || '#94a3b8' }}
            />
            {color}
          </button>
        ))}
      </div>
    </div>
  );
}
