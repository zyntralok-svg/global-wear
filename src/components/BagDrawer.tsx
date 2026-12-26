import { useEffect, useState, FormEvent } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  Copy,
  Check,
  ShoppingBag,
} from 'lucide-react';
import {
  CartItem,
  STORE_INFO,
  formatInr,
  buildWhatsAppUrl,
} from '../data/catalog';
import { SafeImage } from './SafeImage';

type FulfillmentOption =
  | 'Courier Delivery'
  | 'Palavakkam Pickup'
  | 'Velachery Pickup';

interface OrderReceipt {
  reference: string;
  customerName: string;
  phone: string;
  fulfillment: FulfillmentOption;
  address: string;
  items: CartItem[];
  subtotal: number;
  message: string;
}

interface BagDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

export function BagDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [fulfillment, setFulfillment] =
    useState<FulfillmentOption>('Courier Delivery');
  const [address, setAddress] = useState('');
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0
  );

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    if (fulfillment === 'Courier Delivery' && !address.trim()) {
      setFormError('Please enter your delivery address and pincode.');
      return;
    }
    if (!policyAccepted) {
      setFormError(
        'Please confirm that you accept the online prepayment only policy (No COD, No Refund).'
      );
      return;
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const reference = `GW-${randomCode}`;
    const itemLines = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} — ${item.color} / Size ${item.size} × ${item.quantity} (${formatInr(
            item.priceInr * item.quantity
          )})`
      )
      .join('\n');

    const fulfillmentLine =
      fulfillment === 'Courier Delivery'
        ? `Courier Delivery\nAddress: ${address.trim()}`
        : `In-Store Pickup: ${fulfillment}`;

    const message = [
      `Hello Globalwear, I would like to confirm my prepaid order.`,
      `Order Ref: ${reference}`,
      ``,
      `Items:`,
      itemLines,
      ``,
      `Subtotal: ${formatInr(subtotal)}`,
      `Payment: Online Prepayment Only (No COD / No Refund)`,
      ``,
      `Customer: ${customerName.trim()}`,
      `Phone: ${phone.trim()}`,
      `Fulfillment: ${fulfillmentLine}`,
      ``,
      `Please share UPI / payment details to complete this order.`,
    ].join('\n');

    setReceipt({
      reference,
      customerName: customerName.trim(),
      phone: phone.trim(),
      fulfillment,
      address: address.trim(),
      items: [...items],
      subtotal,
      message,
    });
    onClearBag();
    setFormError('');
  };

  const handleCopySummary = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.message);
      setCopiedReceipt(true);
      setTimeout(() => setCopiedReceipt(false), 1800);
    } catch {
      setCopiedReceipt(false);
    }
  };

  const handleStartFresh = () => {
    setReceipt(null);
    setCustomerName('');
    setPhone('');
    setAddress('');
    setPolicyAccepted(false);
    setFormError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className="backdrop-enter absolute inset-0 bg-[#17261C]/48"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="drawer-enter relative z-10 w-full max-w-[460px] h-full bg-[#F4F7F3] border-l border-[#CBD8CA] flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#CBD8CA] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#17261C]">
              {receipt ? 'Order Summary' : 'Your Bag'}
            </h2>
            {!receipt && (
              <p className="text-xs text-[#465C4B] mt-0.5 tabular-nums">
                {items.reduce((acc, i) => acc + i.quantity, 0)}{' '}
                {items.reduce((acc, i) => acc + i.quantity, 0) === 1
                  ? 'item'
                  : 'items'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-10 h-10 flex items-center justify-center text-[#17261C] hover:bg-[#E4EDE3] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {receipt ? (
            <div className="space-y-6">
              <div className="bg-[#E4EDE3] p-5 space-y-2 border border-[#CBD8CA]">
                <p className="text-xs text-[#465C4B] tracking-wide">
                  Order Reference
                </p>
                <p className="font-display text-3xl font-medium text-[#17261C] tabular-nums">
                  {receipt.reference}
                </p>
                <p className="text-xs text-[#324637] leading-relaxed">
                  Prepared for {receipt.customerName}. Send this summary to our WhatsApp Business desk ({STORE_INFO.phoneDisplay}) to receive UPI or bank transfer details.
                </p>
              </div>

              <div className="space-y-3 border-b border-[#CBD8CA] pb-5">
                <h3 className="font-sans text-xs font-semibold text-[#17261C]">
                  Items reserved for inquiry
                </h3>
                {receipt.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-start justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#17261C]">{item.name}</p>
                      <p className="text-xs text-[#465C4B]">
                        {item.color} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="tabular-nums font-medium text-[#17261C] whitespace-nowrap">
                      {formatInr(item.priceInr * item.quantity)}
                    </p>
                  </div>
                ))}
                <div className="pt-3 border-t border-[#CBD8CA] flex items-center justify-between text-sm font-semibold">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#24563A]">
                    {formatInr(receipt.subtotal)}
                  </span>
                </div>
              </div>

              <div className="text-xs text-[#465C4B] space-y-1">
                <p>
                  <span className="font-medium text-[#17261C]">Fulfillment:</span>{' '}
                  {receipt.fulfillment}
                </p>
                {receipt.address && (
                  <p>
                    <span className="font-medium text-[#17261C]">Address:</span>{' '}
                    {receipt.address}
                  </p>
                )}
                <p>
                  <span className="font-medium text-[#17261C]">Payment:</span>{' '}
                  Online Prepayment Only · No COD · No Refund
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={buildWhatsAppUrl(receipt.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-6 py-3 bg-[#24563A] text-[#F4F7F3] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#1C442E] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Order on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="w-full min-h-[44px] px-6 py-2.5 border border-[#24563A] text-[#24563A] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#E4EDE3] transition-colors"
                >
                  {copiedReceipt ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Summary Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Order Summary</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleStartFresh}
                  className="w-full py-2.5 text-xs text-[#465C4B] hover:text-[#17261C] underline underline-offset-4 transition-colors"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 stroke-[1.25] text-[#465C4B] mb-4" />
              <p className="font-display text-2xl text-[#17261C]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#465C4B] mt-2 max-w-[260px]">
                Select any piece from our collection to prepare a direct WhatsApp prepaid order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-6 py-2.5 bg-[#24563A] text-[#F4F7F3] text-sm font-medium hover:bg-[#1C442E] transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Itemized Bag List */}
              <div className="divide-y divide-[#CBD8CA]">
                {items.map((item) => (
                  <div key={item.key} className="py-4 first:pt-0 flex gap-4">
                    <div className="w-20 h-24 bg-[#E4EDE3] shrink-0 overflow-hidden">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        fallbackLabel={item.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-sans text-sm font-medium text-[#17261C] truncate">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#465C4B] hover:text-[#17261C] p-1 -mt-1 -mr-1 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#465C4B] mt-0.5">
                          {item.color} · Size {item.size}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#B9CBB8] bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#17261C] hover:bg-[#E4EDE3] transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#17261C] hover:bg-[#E4EDE3] transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-medium text-[#17261C] tabular-nums">
                          {formatInr(item.priceInr * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Prepayment Form */}
              <form
                id="globalwear-checkout-form"
                onSubmit={handleSubmitOrder}
                className="pt-5 border-t border-[#CBD8CA] space-y-4"
                noValidate
              >
                <div>
                  <h3 className="font-sans text-xs font-semibold text-[#17261C]">
                    Prepaid order details
                  </h3>
                  <p className="text-xs text-[#465C4B] mt-0.5">
                    Orders are confirmed upon online prepayment via WhatsApp ({STORE_INFO.phoneDisplay}).
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="gw-name"
                      className="block text-xs text-[#465C4B] mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="gw-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full min-h-[42px] px-3 bg-[#FFFFFF] border border-[#B9CBB8] text-sm text-[#17261C] placeholder:text-[#788D7C] focus:border-[#24563A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="gw-phone"
                      className="block text-xs text-[#465C4B] mb-1"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="gw-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full min-h-[42px] px-3 bg-[#FFFFFF] border border-[#B9CBB8] text-sm text-[#17261C] placeholder:text-[#788D7C] tabular-nums focus:border-[#24563A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#465C4B] mb-1.5">
                      Fulfillment
                    </label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(
                        [
                          'Courier Delivery',
                          'Palavakkam Pickup',
                          'Velachery Pickup',
                        ] as FulfillmentOption[]
                      ).map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setFulfillment(option)}
                          aria-pressed={fulfillment === option}
                          className={`min-h-[40px] px-3 text-left text-xs font-medium border transition-colors ${
                            fulfillment === option
                              ? 'border-[#24563A] bg-[#24563A] text-[#F4F7F3]'
                              : 'border-[#B9CBB8] bg-[#FFFFFF] text-[#17261C] hover:border-[#24563A]'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  {fulfillment === 'Courier Delivery' && (
                    <div>
                      <label
                        htmlFor="gw-address"
                        className="block text-xs text-[#465C4B] mb-1"
                      >
                        Delivery Address &amp; Pincode
                      </label>
                      <textarea
                        id="gw-address"
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Flat / Street, Area, City, Pincode"
                        className="w-full p-3 bg-[#FFFFFF] border border-[#B9CBB8] text-sm text-[#17261C] placeholder:text-[#788D7C] focus:border-[#24563A] focus:outline-none resize-none"
                      />
                    </div>
                  )}

                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={policyAccepted}
                      onChange={(e) => setPolicyAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#24563A] shrink-0"
                    />
                    <span className="text-xs text-[#324637] leading-relaxed">
                      I understand that Globalwear accepts online prepayment only — no COD and no refunds.
                    </span>
                  </label>
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#8C2D19] font-medium">
                    {formError}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Sticky Subtotal Footer */}
        {!receipt && items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#CBD8CA] bg-[#F4F7F3] shrink-0 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#465C4B]">Subtotal</span>
              <span className="font-semibold text-[#17261C] tabular-nums">
                {formatInr(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#465C4B]">
              Shipping (if applicable) confirmed on WhatsApp before payment.
            </p>
            <button
              type="submit"
              form="globalwear-checkout-form"
              className="w-full min-h-[48px] px-6 py-3 bg-[#24563A] text-[#F4F7F3] text-sm font-medium tracking-wide hover:bg-[#1C442E] transition-colors"
            >
              Generate Order Summary — {formatInr(subtotal)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
