import { XIcon } from './icons';

export default function ImagePreview({ src, onRemove, disabled }) {
  if (!src) return null;
  return (
    <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <img src={src} alt="Selected" className="max-h-80 w-full object-contain" />
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        className="absolute top-2 right-2 rounded-full bg-slate-900/70 p-1.5 text-white transition hover:bg-slate-900"
        aria-label="Remove image"
      >
        <XIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
