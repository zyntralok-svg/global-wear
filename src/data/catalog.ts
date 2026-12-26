export type ProductCategory = 'All' | 'Shirts' | 'T-Shirts' | 'Bottoms' | 'Outerwear';

export type ProductSize = 'S' | 'M' | 'L' | 'XL';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  fabricLabel: string;
  priceInr: number;
  image: string;
  colors: { name: string; hex: string }[];
  sizes: ProductSize[];
  availability: string;
  description: string;
  details: string[];
  care: string;
  fitNote: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  priceInr: number;
  image: string;
  category: string;
  size: ProductSize;
  color: string;
  quantity: number;
}

export interface StoreLocation {
  id: string;
  name: string;
  role: string;
  address: string;
  city: string;
  note: string;
  mapsUrl: string;
  copyableAddress: string;
}

export const STORE_INFO = {
  brandName: 'Globalwear',
  tagline: 'Apparel & clothing',
  phoneDisplay: '+91 94444 46031',
  phoneHref: 'tel:+919444446031',
  whatsappNumber: '919444446031',
  whatsappBaseUrl: 'https://wa.me/919444446031',
  primaryAddress: 'D2-243, Periyar Salai, Palavakkam, Chennai 600041',
  locationsSummary: 'Velachery · Palavakkam',
  heroImage: '/src/assets/images/hero_globalwear_campaign_1798256966852.jpg',
  boutiqueImage: '/src/assets/images/store_boutique_interior_1798256967789.jpg',
};

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    id: 'palavakkam',
    name: 'Palavakkam',
    role: 'Flagship Store',
    address: 'D2-243, Periyar Salai, Palavakkam',
    city: 'Chennai 600041',
    note: 'Full apparel rack, prepaid order pickup, and direct walk-in styling assistance.',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=D2-243+Periyar+Salai+Palavakkam+Chennai+600041',
    copyableAddress: 'D2-243, Periyar Salai, Palavakkam, Chennai 600041',
  },
  {
    id: 'velachery',
    name: 'Velachery',
    role: 'Branch Store',
    address: 'Velachery Main Area',
    city: 'Chennai',
    note: 'Message us on WhatsApp for exact directions, stock checks, and pickup confirmation.',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Globalwear+Velachery+Chennai',
    copyableAddress: 'Globalwear, Velachery, Chennai (+91 94444 46031)',
  },
];

export const STORE_POLICIES = [
  {
    index: '01',
    title: 'Only Online Prepayment',
    body: 'Every order is reserved and prepared for dispatch once online payment is verified through our WhatsApp Business desk via UPI or bank transfer.',
  },
  {
    index: '02',
    title: 'No Cash on Delivery',
    body: 'We do not offer COD on local deliveries or outstation courier shipments. Prepaid ordering keeps processing direct and reliable.',
  },
  {
    index: '03',
    title: 'No Refund Policy',
    body: 'All completed purchases are final. Please check our garment measurement guide or ask for live sizing photos on WhatsApp before paying.',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'relaxed-linen-overshirt',
    sku: 'GW-SH-01',
    name: 'Coastal Linen Overshirt',
    category: 'Shirts',
    fabricLabel: '100% Breathable Linen',
    priceInr: 2499,
    image: '/src/assets/images/product_linen_overshirt_1798256965274.jpg',
    colors: [
      { name: 'Warm Ivory', hex: '#EDE8DC' },
      { name: 'Chalk Stone', hex: '#D8D5CD' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    availability: 'In Stock',
    description:
      'Cut in a relaxed straight silhouette designed for humid coastal weather. Woven from airy pure linen with natural horn-tone buttons and clean French-seamed cuffs.',
    details: [
      '165 GSM pure washed linen',
      'Corozo & horn-effect front button placket',
      'Wear buttoned solo or layered over a boxy tee',
      'Pre-washed for soft day-one drape',
    ],
    care: 'Cold gentle wash with mild detergent. Dry flat in shade; warm steam while damp.',
    fitNote: 'Relaxed fit. Choose your true size for an easy drape.',
  },
  {
    id: 'heavyweight-boxy-tee',
    sku: 'GW-TS-02',
    name: 'Heavyweight Boxy Tee',
    category: 'T-Shirts',
    fabricLabel: '260 GSM Combed Cotton',
    priceInr: 1199,
    image: '/src/assets/images/product_heavyweight_tee_1798256967024.jpg',
    colors: [
      { name: 'Washed Obsidian', hex: '#282829' },
      { name: 'Slate Graphite', hex: '#4B4C4F' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    availability: 'In Stock',
    description:
      'Our everyday architectural tee built from dense organic-feel combed cotton jersey. Features a slightly dropped shoulder, wide ribbed collar, and structured matte finish.',
    details: [
      '260 GSM compact combed cotton jersey',
      'High-tension 1.2" ribbed crew neckline',
      'Slightly cropped boxy hem with twin-needle stitch',
      'Fade-balanced garment wash',
    ],
    care: 'Machine wash cold inside out. Line dry in shade to preserve collar shape.',
    fitNote: 'Boxy relaxed fit. Size down if you prefer a closer chest profile.',
  },
  {
    id: 'wide-pleated-trouser',
    sku: 'GW-BT-03',
    name: 'Double-Pleated Wide Trouser',
    category: 'Bottoms',
    fabricLabel: 'Cotton-Viscose Twill',
    priceInr: 2899,
    image: '/src/assets/images/product_pleated_trouser_1798256966843.jpg',
    colors: [
      { name: 'Taupe Stone', hex: '#887E73' },
      { name: 'Deep Charcoal', hex: '#343436' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    availability: 'In Stock',
    description:
      'Tailored full-length trousers finished with crisp front double pleats, extended waist tab, and side adjusters for a clean beltless profile from morning to evening.',
    details: [
      'Mid-weight breathable twill blend',
      'Twin forward pleats with pressed center crease',
      'Adjustable waist side tabs and concealed zip fly',
      'Deep angled side pockets and welt back pockets',
    ],
    care: 'Dry clean recommended, or cold delicate wash and hang straight by the waist.',
    fitNote: 'High-to-mid rise with a generous straight wide leg.',
  },
  {
    id: 'raw-denim-overshirt',
    sku: 'GW-OW-04',
    name: 'Structured Denim Overshirt',
    category: 'Outerwear',
    fabricLabel: '12 oz Selvedge Twill',
    priceInr: 3499,
    image: '/src/assets/images/product_denim_jacket_1798256967743.jpg',
    colors: [
      { name: 'Indigo Charcoal', hex: '#2D3036' },
      { name: 'Raw Ink', hex: '#1B1C20' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    availability: 'Limited Run',
    description:
      'Clean workwear-inspired overshirt constructed from dense indigo-charcoal twill. Built with twin flap chest pockets, tonal hardware, and reinforced side welt seams.',
    details: [
      '12 oz tightly woven cotton denim twill',
      'Dual buttoned flap chest pockets',
      'Tonal matte metal shank buttons',
      'Clean unlined interior with bound seams',
    ],
    care: 'Spot clean or wash separately in cold water. Hang dry away from direct sun.',
    fitNote: 'Structured regular fit engineered to layer smoothly over knitwear or tees.',
  },
];

export const CATEGORIES: ProductCategory[] = [
  'All',
  'Shirts',
  'T-Shirts',
  'Bottoms',
  'Outerwear',
];

export const SIZE_GUIDE_TOPS_IN = [
  { size: 'S', chest: '38–40', shoulder: '17.5', length: '27.0' },
  { size: 'M', chest: '40–42', shoulder: '18.2', length: '28.0' },
  { size: 'L', chest: '42–44', shoulder: '19.0', length: '29.0' },
  { size: 'XL', chest: '44–46', shoulder: '19.8', length: '30.0' },
];

export const SIZE_GUIDE_BOTTOMS_IN = [
  { size: 'S', waist: '29–30', hip: '39.5', length: '40.0' },
  { size: 'M', waist: '31–32', hip: '41.5', length: '40.5' },
  { size: 'L', waist: '33–34', hip: '43.5', length: '41.0' },
  { size: 'XL', waist: '35–36', hip: '45.5', length: '41.5' },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `${STORE_INFO.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function downloadStoreVCard(): void {
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'FN:Globalwear Chennai',
    'ORG:Globalwear',
    'TEL;TYPE=CELL,VOICE:+919444446031',
    'ADR;TYPE=WORK:;;D2-243 Periyar Salai, Palavakkam;Chennai;TN;600041;India',
    'NOTE:Apparel & clothing. Store Locations: Velachery | Palavakkam. Only Online Prepayment. No COD. No Refund.',
    'END:VCARD',
  ].join('\n');

  const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Globalwear-Chennai.vcf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
