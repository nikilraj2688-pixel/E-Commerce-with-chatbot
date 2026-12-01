export default function QuickReplies({ replies, onSelect }) {
  if (!replies || replies.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {replies.map((text, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(text)}
          className="text-xs bg-white border border-slate-300 hover:border-[#FF9900] hover:bg-amber-50 text-slate-700 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
