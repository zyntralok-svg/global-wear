import { useEffect, useState } from 'react';
import { X, Copy, Check, Download, MessageCircle, Phone } from 'lucide-react';
import { STORE_INFO, downloadStoreVCard } from '../data/catalog';
import { BrandMark } from './BrandMark';

interface ShareContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShareContactModal({ isOpen, onClose }: ShareContactModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="backdrop-enter absolute inset-0 bg-[#17261C]/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[440px] bg-[#F4F7F3] border border-[#CBD8CA] p-6 md:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close store contact card"
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-[#17261C] hover:bg-[#E4EDE3]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center pt-2 pb-6 border-b border-[#CBD8CA]">
          <BrandMark size={64} />
          <h2
            id="contact-modal-title"
            className="mt-4 font-display text-3xl font-medium text-[#17261C]"
          >
            {STORE_INFO.brandName}
          </h2>
          <p className="text-xs text-[#465C4B] mt-1">
            {STORE_INFO.tagline} · {STORE_INFO.locationsSummary}
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between gap-3 py-2 border-b border-[#CBD8CA]">
            <div className="min-w-0">
              <p className="text-xs text-[#465C4B]">WhatsApp &amp; Phone</p>
              <p className="text-sm font-medium text-[#17261C] tabular-nums">
                {STORE_INFO.phoneDisplay}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyValue('phone', STORE_INFO.phoneDisplay)}
              className="px-3 py-1.5 text-xs border border-[#B9CBB8] text-[#17261C] hover:border-[#24563A] inline-flex items-center gap-1.5 shrink-0"
            >
              {copiedField === 'phone' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 py-2 border-b border-[#CBD8CA]">
            <div className="min-w-0">
              <p className="text-xs text-[#465C4B]">Palavakkam Flagship</p>
              <p className="text-xs font-medium text-[#17261C] mt-0.5 leading-snug">
                {STORE_INFO.primaryAddress}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyValue('address', STORE_INFO.primaryAddress)}
              className="px-3 py-1.5 text-xs border border-[#B9CBB8] text-[#17261C] hover:border-[#24563A] inline-flex items-center gap-1.5 shrink-0"
            >
              {copiedField === 'address' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <a
            href={STORE_INFO.whatsappBaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] px-4 py-2.5 bg-[#24563A] text-[#F4F7F3] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#1C442E] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open WhatsApp Business</span>
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={STORE_INFO.phoneHref}
              className="min-h-[42px] px-3 py-2 border border-[#24563A] text-[#24563A] text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#E4EDE3] transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Store</span>
            </a>
            <button
              type="button"
              onClick={downloadStoreVCard}
              className="min-h-[42px] px-3 py-2 border border-[#24563A] text-[#24563A] text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#E4EDE3] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save Contact</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => copyValue('link', window.location.href)}
            className="w-full py-2 text-xs text-[#465C4B] hover:text-[#17261C] underline underline-offset-4 transition-colors"
          >
            {copiedField === 'link' ? 'Store link copied' : 'Copy store link'}
          </button>
        </div>
      </div>
    </div>
  );
}
