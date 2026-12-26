import { useEffect, useState } from 'react';
import { X, Ruler, MessageCircle, Check } from 'lucide-react';
import {
  Product,
  ProductSize,
  formatInr,
  buildWhatsAppUrl,
} from '../data/catalog';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, size: ProductSize, color: string) => void;
  onOpenSizeGuide: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToBag,
  onOpenSizeGuide,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<ProductSize>('M');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
      setSelectedColor(product.colors[0]?.name ?? '');
      setJustAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToBag(product, selectedSize, selectedColor);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const whatsappInquiryUrl = buildWhatsAppUrl(
    `Hello Globalwear, I would like to check availability for:\n• ${product.name} (${product.sku})\n• Color: ${selectedColor}\n• Size: ${selectedSize}\n• Price: ${formatInr(product.priceInr)}`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="backdrop-enter absolute inset-0 bg-[#141413]/55"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[960px] h-full md:h-auto md:max-h-[90vh] bg-[#F4F7F3] md:border md:border-[#CBD8CA] flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-[#F4F7F3]/95 text-[#17261C] border border-[#CBD8CA] hover:bg-[#24563A] hover:text-[#F4F7F3] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Product Gallery */}
        <div className="w-full md:w-[50%] bg-[#E4EDE3] shrink-0">
          <div className="aspect-[3/4] w-full md:h-full md:aspect-auto max-h-[520px] md:max-h-[90vh] overflow-hidden">
            <SafeImage
              src={product.image}
              alt={`${product.name} in ${selectedColor}`}
              loading="eager"
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="w-full md:w-[50%] p-6 md:p-10 flex flex-col justify-between md:overflow-y-auto">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#465C4B] tracking-wide mb-3 pr-10">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span>{product.availability}</span>
            </div>

            <h2
              id="product-modal-title"
              className="font-display text-3xl md:text-4xl font-medium text-[#17261C] leading-tight text-balance"
            >
              {product.name}
            </h2>

            <p className="mt-2 text-lg font-semibold text-[#24563A] tabular-nums">
              {formatInr(product.priceInr)}
            </p>
            <p className="text-xs text-[#465C4B] mt-0.5">
              {product.fabricLabel}
            </p>

            <p className="mt-5 text-sm leading-relaxed text-[#324637]">
              {product.description}
            </p>

            {/* Color Selection */}
            <div className="mt-6 pt-5 border-t border-[#CBD8CA]">
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="text-[#465C4B]">Color</span>
                <span className="font-medium text-[#17261C]">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-3">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      aria-label={`Select color ${color.name}`}
                      aria-pressed={active}
                      className={`flex items-center gap-2.5 px-3 py-2 text-xs border transition-colors min-h-[40px] ${
                        active
                          ? 'border-[#24563A] bg-[#24563A] text-[#F4F7F3]'
                          : 'border-[#B9CBB8] bg-[#FFFFFF] text-[#17261C] hover:border-[#24563A]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span className="whitespace-nowrap">{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="text-[#465C4B]">Select Size</span>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1.5 text-[#24563A] underline underline-offset-4 hover:text-[#17261C] transition-colors"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className={`min-h-[44px] text-sm font-medium border transition-colors ${
                        active
                          ? 'border-[#24563A] bg-[#24563A] text-[#F4F7F3]'
                          : 'border-[#B9CBB8] bg-[#FFFFFF] text-[#17261C] hover:border-[#24563A]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-[#465C4B]">{product.fitNote}</p>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={handleAdd}
                className="w-full min-h-[48px] px-6 py-3 bg-[#24563A] text-[#F4F7F3] text-sm font-medium tracking-wide hover:bg-[#1C442E] transition-colors flex items-center justify-center gap-2"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>Add to Bag — {formatInr(product.priceInr)}</span>
                )}
              </button>

              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-6 py-2.5 border border-[#24563A] text-[#24563A] text-sm font-medium hover:bg-[#E4EDE3] transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>

            <p className="mt-4 text-xs text-[#465C4B] leading-relaxed">
              Online prepayment only · No COD · No refund. Please confirm your size before completing payment.
            </p>

            {/* Garment Notes */}
            <div className="mt-6 pt-5 border-t border-[#CBD8CA] space-y-4">
              <div>
                <h3 className="font-sans text-xs font-semibold text-[#17261C] mb-2">
                  Garment details
                </h3>
                <ul className="space-y-1.5 text-xs text-[#465C4B]">
                  {product.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2">
                      <span aria-hidden="true">–</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-sans text-xs font-semibold text-[#17261C] mb-1">
                  Care
                </h3>
                <p className="text-xs text-[#465C4B] leading-relaxed">
                  {product.care}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
