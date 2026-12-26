import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SIZE_GUIDE_TOPS_IN, SIZE_GUIDE_BOTTOMS_IN } from '../data/catalog';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function toCm(val: string): string {
  if (val.includes('–')) {
    const [a, b] = val.split('–').map(Number);
    return `${Math.round(a * 2.54)}–${Math.round(b * 2.54)}`;
  }
  return String(Math.round(Number(val) * 2.54));
}

export function SizeGuideModal({ isOpen, onClose }: SizeGuideModalProps) {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const format = (val: string) => (unit === 'in' ? val : toCm(val));

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
    >
      <div
        className="backdrop-enter absolute inset-0 bg-[#17261C]/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[600px] bg-[#F4F7F3] border border-[#CBD8CA] p-6 md:p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#CBD8CA]">
          <div>
            <h2
              id="size-guide-title"
              className="font-display text-3xl font-medium text-[#17261C]"
            >
              Garment Size Guide
            </h2>
            <p className="text-xs text-[#465C4B] mt-1">
              Since all orders are final (no refund), please verify measurements before ordering.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="w-10 h-10 flex items-center justify-center text-[#17261C] hover:bg-[#E4EDE3] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-xs text-[#465C4B]">Display unit</span>
          <div className="inline-flex border border-[#B9CBB8] bg-[#FFFFFF]">
            <button
              type="button"
              onClick={() => setUnit('in')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                unit === 'in'
                  ? 'bg-[#24563A] text-[#F4F7F3]'
                  : 'text-[#465C4B] hover:text-[#17261C]'
              }`}
            >
              Inches
            </button>
            <button
              type="button"
              onClick={() => setUnit('cm')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                unit === 'cm'
                  ? 'bg-[#24563A] text-[#F4F7F3]'
                  : 'text-[#465C4B] hover:text-[#17261C]'
              }`}
            >
              Centimetres
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-8">
          <div>
            <h3 className="font-sans text-xs font-semibold text-[#17261C] mb-3">
              Shirts, T-Shirts &amp; Outerwear ({unit})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-[#24563A] text-xs text-[#465C4B]">
                    <th className="py-2.5 pr-4 font-medium">Size</th>
                    <th className="py-2.5 px-4 font-medium">Chest</th>
                    <th className="py-2.5 px-4 font-medium">Shoulder</th>
                    <th className="py-2.5 pl-4 font-medium text-right">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD8CA]">
                  {SIZE_GUIDE_TOPS_IN.map((row) => (
                    <tr key={row.size}>
                      <td className="py-3 pr-4 font-medium text-[#17261C]">
                        {row.size}
                      </td>
                      <td className="py-3 px-4 text-[#324637]">
                        {format(row.chest)}
                      </td>
                      <td className="py-3 px-4 text-[#324637]">
                        {format(row.shoulder)}
                      </td>
                      <td className="py-3 pl-4 text-[#324637] text-right">
                        {format(row.length)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold text-[#17261C] mb-3">
              Trousers &amp; Bottoms ({unit})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-[#24563A] text-xs text-[#465C4B]">
                    <th className="py-2.5 pr-4 font-medium">Size</th>
                    <th className="py-2.5 px-4 font-medium">Waist</th>
                    <th className="py-2.5 px-4 font-medium">Hip</th>
                    <th className="py-2.5 pl-4 font-medium text-right">Outseam</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD8CA]">
                  {SIZE_GUIDE_BOTTOMS_IN.map((row) => (
                    <tr key={row.size}>
                      <td className="py-3 pr-4 font-medium text-[#17261C]">
                        {row.size}
                      </td>
                      <td className="py-3 px-4 text-[#324637]">
                        {format(row.waist)}
                      </td>
                      <td className="py-3 px-4 text-[#324637]">
                        {format(row.hip)}
                      </td>
                      <td className="py-3 pl-4 text-[#324637] text-right">
                        {format(row.length)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
