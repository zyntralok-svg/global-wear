import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingBag,
  X,
  Search,
  Copy,
  Check,
  ArrowUpRight,
  MessageCircle,
  Phone,
  Ruler,
  Share2,
  Menu,
  ArrowUp,
} from 'lucide-react';
import {
  CATEGORIES,
  CartItem,
  PRODUCTS,
  Product,
  ProductCategory,
  ProductSize,
  STORE_INFO,
  STORE_LOCATIONS,
  STORE_POLICIES,
  buildWhatsAppUrl,
  formatInr,
} from './data/catalog';
import { BrandMark } from './components/BrandMark';
import { SafeImage } from './components/SafeImage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { BagDrawer } from './components/BagDrawer';
import { SizeGuideModal } from './components/SizeGuideModal';
import { ShareContactModal } from './components/ShareContactModal';
import { ScrollReveal } from './components/ScrollReveal';

const CART_STORAGE_KEY = 'globalwear_bag_v1';

function loadStoredBag(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

function TiltCard({ children, className = '' }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translate3d(0,-4px,0)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

export default function App() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [bagItems, setBagItems] = useState<CartItem[]>(loadStoredBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [heroScrollOffset, setHeroScrollOffset] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // ignore storage quota errors
    }
  }, [bagItems]);

  // Smooth rAF scroll choreography for progress hairline, hero parallax & back-to-top
  useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));
      setHeroScrollOffset(Math.min(y, 900));
      setShowBackToTop(y > 460);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.fabricLabel.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleAddToBag = (
    product: Product,
    size: ProductSize,
    color: string
  ) => {
    const key = `${product.id}__${size}__${color}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          priceInr: product.priceInr,
          image: product.image,
          category: product.category,
          size,
          color,
          quantity: 1,
        },
      ];
    });
    showToast(`Added ${product.name} (${size}) to bag`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearBag = () => {
    setBagItems([]);
  };

  const handleCopyAddress = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast('Address copied to clipboard');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      showToast('Unable to copy automatically');
    }
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const heroImageScale = 1 + heroScrollOffset * 0.00018;
  const heroImageTranslate = heroScrollOffset * 0.22;
  const heroContentOpacity = Math.max(0.15, 1 - heroScrollOffset / 560);
  const heroContentTranslate = heroScrollOffset * -0.14;

  const marqueeItems = [
    'Globalwear Chennai',
    'Pure Cotton & Linen',
    'Palavakkam & Velachery',
    'Direct WhatsApp Ordering',
    'Online Prepayment Only',
    'Curated Everyday Silhouettes',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F3] text-[#17261C]">
      {/* Slim Dismissible Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-[#24563A] text-[#F4F7F3] px-4 py-2 text-xs">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
            <p className="truncate tracking-wide">
              Online prepayment only · No COD · No refund · Palavakkam &amp; Velachery, Chennai
            </p>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              aria-label="Dismiss announcement"
              className="p-0.5 text-[#CFE0D0] hover:text-[#FFFFFF] transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Bar — Strict 3-Zone Contract + Scroll Progress Hairline */}
      <header className="sticky top-0 z-40 h-16 bg-[#F4F7F3]/95 backdrop-blur-sm border-b border-[#CBD8CA]">
        <div className="max-w-[1280px] h-full mx-auto px-5 md:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 text-[#17261C] whitespace-nowrap shrink-0"
          >
            <BrandMark size={30} />
            <span className="font-display text-2xl font-semibold tracking-tight leading-none">
              Globalwear
            </span>
          </a>

          {/* Zone 2: Single-line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#465C4B]"
          >
            <a
              href="#collection"
              className="hover:text-[#17261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Collection
            </a>
            <a
              href="#about"
              className="hover:text-[#17261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#policies"
              className="hover:text-[#17261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Policies
            </a>
            <a
              href="#stores"
              className="hover:text-[#17261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Stores
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="min-h-[40px] px-4 py-2 bg-[#24563A] text-[#F4F7F3] text-xs font-medium tracking-wide hover:bg-[#1C442E] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({totalBagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 flex items-center justify-center text-[#17261C] border border-[#CBD8CA]"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Continuous Scroll Progress Hairline */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24563A] origin-left pointer-events-none"
          style={{ transform: `scaleX(${scrollProgress})` }}
          aria-hidden="true"
        />

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-[#F4F7F3] border-b border-[#CBD8CA] px-5 py-4 flex flex-col gap-1"
          >
            {[
              { label: 'Collection', id: 'collection' },
              { label: 'About', id: 'about' },
              { label: 'Policies', id: 'policies' },
              { label: 'Stores', id: 'stores' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="min-h-[44px] text-left text-sm font-medium text-[#17261C] border-b border-[#CBD8CA] last:border-b-0"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Section 1: Parallax Campaign Hero */}
        <section className="relative w-full h-[78vh] min-h-[540px] max-h-[860px] bg-[#18291E] overflow-hidden">
          <div
            className="w-full h-full will-change-transform"
            style={{
              transform: `translate3d(0, ${heroImageTranslate}px, 0) scale(${heroImageScale})`,
            }}
          >
            <SafeImage
              src={STORE_INFO.heroImage}
              alt="Globalwear contemporary apparel campaign in sunlit architectural concrete courtyard"
              loading="eager"
              fallbackLabel="Globalwear Campaign"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#132419]/88 via-[#172C1E]/38 to-[#172C1E]/12"
            aria-hidden="true"
          />

          <div
            className="absolute inset-0 flex items-end will-change-transform"
            style={{
              opacity: heroContentOpacity,
              transform: `translate3d(0, ${heroContentTranslate}px, 0)`,
            }}
          >
            <div className="w-full max-w-[1280px] mx-auto px-5 md:px-8 pb-14 md:pb-16 flex items-end justify-between gap-8">
              <div className="max-w-2xl text-[#F4F7F3]">
                <p className="text-xs tracking-wide text-[#C4DFC6] mb-3">
                  Apparel &amp; clothing · Palavakkam &amp; Velachery, Chennai
                </p>
                <h1 className="font-display text-[clamp(2.65rem,5.4vw,4.5rem)] font-normal leading-[1.04] tracking-tight text-balance">
                  Contemporary apparel, curated in Chennai.
                </h1>
                <p className="mt-4 text-sm md:text-base text-[#E2ECE2] max-w-xl leading-relaxed">
                  Clean everyday silhouettes selected for warm coastal living. Browse our core collection and confirm orders directly on WhatsApp.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('collection')}
                    className="min-h-[46px] px-7 py-3 bg-[#E4F0E4] text-[#17261C] text-sm font-semibold tracking-wide hover:bg-[#FFFFFF] transition-colors whitespace-nowrap"
                  >
                    Explore Collection
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('stores')}
                    className="min-h-[46px] px-6 py-3 border border-[#E4F0E4]/65 text-[#F4F7F3] text-sm font-medium hover:bg-[#E4F0E4]/15 transition-colors whitespace-nowrap"
                  >
                    Store Locations
                  </button>
                </div>
              </div>

              {/* Quiet Editorial Vertical Scroll Cue */}
              <button
                type="button"
                onClick={() => scrollToSection('collection')}
                aria-label="Scroll to Collection"
                className="hidden md:flex flex-col items-center gap-2.5 text-[#CFE0D0] hover:text-[#FFFFFF] transition-colors shrink-0 pb-1"
              >
                <span className="text-[11px] tracking-[0.2em] uppercase [writing-mode:vertical-rl]">
                  Scroll
                </span>
                <span className="w-px h-14 bg-[#F4F7F3]/25 overflow-hidden relative block">
                  <span className="scroll-cue-line absolute inset-0 bg-[#9FD0A6] block" />
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Continuous Editorial Light-Green Marquee Ribbon */}
        <div
          className="marquee-container bg-[#DCEADB] text-[#1C3825] border-t border-b border-[#C0D6BF] py-3.5 overflow-hidden select-none"
          aria-hidden="true"
        >
          <div className="marquee-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-6 px-6 text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="text-[#24563A]">◆</span>
              </span>
            ))}
          </div>
        </div>

        {/* Section 2: Featured Collection with Bidirectional Scroll Reveal & Tilt Cards */}
        <section
          id="collection"
          className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-24 scroll-mt-16"
        >
          <ScrollReveal variant="rise">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#CBD8CA]">
              <div>
                <p className="text-xs text-[#465C4B] tracking-wide mb-2">
                  Featured Catalogue
                </p>
                <h2 className="font-display text-3xl md:text-5xl font-normal text-[#17261C] leading-tight">
                  Signature Essentials
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#465C4B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pieces or fabric"
                    aria-label="Search collection"
                    className="w-full sm:w-[220px] min-h-[40px] pl-9 pr-3 bg-[#FFFFFF] border border-[#B9CBB8] text-xs text-[#17261C] placeholder:text-[#788D7C] focus:border-[#24563A] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-[#24563A] hover:text-[#17261C] transition-colors whitespace-nowrap"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Interactive Category Filter Bar */}
          <ScrollReveal variant="fade" delayMs={80}>
            <div
              className="mt-6 flex items-center gap-1 overflow-x-auto pb-2"
              role="tablist"
              aria-label="Filter collection by category"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-[#24563A] text-[#F4F7F3] border-[#24563A]'
                        : 'bg-transparent text-[#465C4B] border-transparent hover:text-[#17261C] hover:bg-[#E4EDE3]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center border-t border-b border-[#CBD8CA] mt-6">
              <p className="font-display text-2xl text-[#17261C]">
                No matching pieces found
              </p>
              <p className="text-sm text-[#465C4B] mt-2">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 bg-[#24563A] text-[#F4F7F3] text-xs font-medium hover:bg-[#1C442E] transition-colors"
              >
                Show All Pieces
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
              {filteredProducts.map((product, idx) => (
                <ScrollReveal
                  key={product.id}
                  variant="curtain"
                  delayMs={idx * 85}
                >
                  <TiltCard className="h-full">
                    <article className="group flex flex-col h-full">
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="w-full text-left flex flex-col flex-1 focus-visible:outline-2"
                        aria-label={`View details for ${product.name}`}
                      >
                        <div className="w-full aspect-[3/4] bg-[#E4EDE3] overflow-hidden relative border border-[#D4E0D3]">
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            fallbackLabel={product.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.045]"
                          />
                        </div>

                        <div className="pt-4 flex flex-col flex-1">
                          <p className="text-xs text-[#465C4B] truncate">
                            {product.category} · {product.availability}
                          </p>
                          <h3 className="mt-1 font-sans text-base font-medium text-[#17261C] leading-snug">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-sm font-semibold text-[#24563A] tabular-nums">
                            {formatInr(product.priceInr)}
                          </p>
                        </div>
                      </button>

                      <div className="mt-3 pt-3 border-t border-[#CBD8CA] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="text-xs font-medium text-[#465C4B] hover:text-[#17261C] transition-colors whitespace-nowrap"
                        >
                          Select Size
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToBag(
                              product,
                              'M',
                              product.colors[0]?.name ?? 'Default'
                            )
                          }
                          className="text-xs font-medium text-[#24563A] underline underline-offset-4 hover:text-[#17261C] transition-colors whitespace-nowrap"
                        >
                          Quick Add (M)
                        </button>
                      </div>
                    </article>
                  </TiltCard>
                </ScrollReveal>
              ))}
            </div>
          )}

          <ScrollReveal variant="fade" delayMs={120}>
            <p className="mt-10 text-xs text-[#465C4B] max-w-2xl">
              Looking for live rack photos or additional sizes? Message our WhatsApp Business desk directly on{' '}
              <a
                href={buildWhatsAppUrl(
                  'Hello Globalwear, please share your latest catalogue and available sizes.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#24563A] font-medium underline underline-offset-4 hover:text-[#17261C]"
              >
                {STORE_INFO.phoneDisplay}
              </a>
              .
            </p>
          </ScrollReveal>
        </section>

        {/* Section 3: About & Ordering Terms on Serene Light Sage Surface */}
        <section id="about" className="bg-[#E3EDE3] border-t border-b border-[#CBD8CA]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left: Brand Story */}
            <ScrollReveal variant="left" className="lg:col-span-5">
              <p className="text-xs text-[#3C5C43] tracking-wide mb-3">
                About Globalwear
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#17261C] leading-[1.1] text-balance">
                Straightforward style, direct from our racks.
              </h2>
              <p className="mt-5 text-sm md:text-base text-[#324637] leading-relaxed">
                Serving shoppers across Velachery and Palavakkam in Chennai, Globalwear focuses on clean, dependable clothing built for daily wear. Every piece is priced transparently and fulfilled directly through our store team without third-party markups.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="min-h-[44px] px-5 py-2.5 bg-[#24563A] text-[#F4F7F3] text-xs font-medium tracking-wide hover:bg-[#1C442E] transition-colors inline-flex items-center gap-2"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>View Size Guide</span>
                </button>
                <button
                  type="button"
                  onClick={() => setContactModalOpen(true)}
                  className="min-h-[44px] px-5 py-2.5 border border-[#24563A] text-[#24563A] text-xs font-medium tracking-wide hover:bg-[#D5E4D4] transition-colors inline-flex items-center gap-2"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Save Store Contact</span>
                </button>
              </div>
            </ScrollReveal>

            {/* Right: Explicit Store Terms */}
            <div id="policies" className="lg:col-span-7 scroll-mt-24">
              <ScrollReveal variant="fade">
                <p className="text-xs text-[#3C5C43] tracking-wide mb-6">
                  Ordering &amp; Payment Terms
                </p>
              </ScrollReveal>
              <div className="divide-y divide-[#BDCEBC] border-t border-b border-[#BDCEBC]">
                {STORE_POLICIES.map((policy, idx) => (
                  <ScrollReveal
                    key={policy.index}
                    variant="right"
                    delayMs={idx * 90}
                  >
                    <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
                      <p className="sm:col-span-1 text-xs font-semibold text-[#24563A] tabular-nums">
                        {policy.index}.
                      </p>
                      <h3 className="sm:col-span-4 font-display text-2xl font-medium text-[#17261C] leading-snug">
                        {policy.title}
                      </h3>
                      <p className="sm:col-span-7 text-sm text-[#324637] leading-relaxed">
                        {policy.body}
                      </p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Store Locations */}
        <section
          id="stores"
          className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-24 scroll-mt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Boutique Photo */}
            <ScrollReveal
              variant="curtain"
              className="lg:col-span-6 bg-[#E4EDE3] overflow-hidden border border-[#CBD8CA]"
            >
              <div className="aspect-[4/3] lg:aspect-auto lg:h-full w-full">
                <SafeImage
                  src={STORE_INFO.boutiqueImage}
                  alt="Globalwear minimalist boutique interior in Chennai with sunlit linen garments"
                  fallbackLabel="Globalwear Chennai Store"
                  className="w-full h-full object-cover"
                />
              </div>
            </ScrollReveal>

            {/* Store Details */}
            <ScrollReveal
              variant="right"
              delayMs={100}
              className="lg:col-span-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-[#465C4B] tracking-wide mb-2">
                  Visit In Person
                </p>
                <h2 className="font-display text-3xl md:text-5xl font-normal text-[#17261C] leading-tight">
                  Velachery &amp; Palavakkam
                </h2>
                <p className="mt-4 text-sm text-[#324637] leading-relaxed max-w-lg">
                  Drop by our Chennai stores to explore fabrics in person, verify sizing, or collect confirmed prepaid orders.
                </p>

                <div className="mt-8 divide-y divide-[#CBD8CA] border-t border-b border-[#CBD8CA]">
                  {STORE_LOCATIONS.map((loc) => (
                    <div key={loc.id} className="py-6">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-2xl font-medium text-[#17261C]">
                          {loc.name}
                        </h3>
                        <span className="text-xs text-[#465C4B]">
                          {loc.role}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#17261C]">
                        {loc.address}, {loc.city}
                      </p>
                      <p className="mt-1 text-xs text-[#465C4B] leading-relaxed">
                        {loc.note}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-5 text-xs font-medium">
                        <a
                          href={loc.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#24563A] underline underline-offset-4 hover:text-[#17261C]"
                        >
                          <span>Directions</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyAddress(loc.id, loc.copyableAddress)
                          }
                          className="inline-flex items-center gap-1.5 text-[#465C4B] hover:text-[#17261C] transition-colors"
                        >
                          {copiedId === loc.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#24563A]" />
                              <span className="text-[#24563A]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Address</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Contact Desk */}
              <div className="mt-8 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#465C4B]">
                    Direct Phone &amp; WhatsApp Business
                  </p>
                  <a
                    href={STORE_INFO.phoneHref}
                    className="text-xl font-medium text-[#17261C] tabular-nums hover:text-[#24563A] transition-colors"
                  >
                    {STORE_INFO.phoneDisplay}
                  </a>
                </div>

                <div className="flex items-center gap-2.5">
                  <a
                    href={STORE_INFO.phoneHref}
                    className="min-h-[42px] px-4 py-2 border border-[#24563A] text-[#24563A] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#E4EDE3] transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      'Hello Globalwear, I would like to inquire about your collection and store timings.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 py-2 bg-[#24563A] text-[#F4F7F3] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#1C442E] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#CBD8CA] bg-[#EAF1E9]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark size={28} />
              <span className="font-display text-2xl font-semibold text-[#17261C]">
                Globalwear
              </span>
            </div>
            <p className="text-xs text-[#465C4B] leading-relaxed max-w-sm">
              {STORE_INFO.primaryAddress}
              <br />
              Store Locations: {STORE_INFO.locationsSummary}
            </p>
            <p className="text-xs text-[#465C4B] tabular-nums">
              {STORE_INFO.phoneDisplay}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <p className="font-semibold text-[#17261C] mb-3">Navigate</p>
            <ul className="space-y-2 text-[#465C4B]">
              <li>
                <a href="#collection" className="hover:text-[#17261C]">
                  Collection
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#17261C]">
                  About
                </a>
              </li>
              <li>
                <a href="#policies" className="hover:text-[#17261C]">
                  Policies
                </a>
              </li>
              <li>
                <a href="#stores" className="hover:text-[#17261C]">
                  Store Locations
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs">
            <p className="font-semibold text-[#17261C] mb-3">Store Policy</p>
            <p className="text-[#465C4B] leading-relaxed">
              Only online prepayment accepted. No cash on delivery (COD) and no refunds on completed orders.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="text-[#24563A] font-medium underline underline-offset-4 hover:text-[#17261C]"
              >
                Size Guide
              </button>
              <button
                type="button"
                onClick={() => setContactModalOpen(true)}
                className="text-[#24563A] font-medium underline underline-offset-4 hover:text-[#17261C]"
              >
                Share &amp; Save Contact
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-[#CBD8CA]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#465C4B]">
            <p>© {new Date().getFullYear()} Globalwear Chennai. All rights reserved.</p>
            <p>Only Online Prepayment · No COD · No Refund</p>
          </div>
        </div>
      </footer>

      {/* Smooth Back-to-Top Floating Button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll back to top"
        className={`fixed bottom-6 right-5 z-30 w-11 h-11 bg-[#24563A] text-[#F4F7F3] border border-[#1C442E] flex items-center justify-center hover:bg-[#1C442E] transition-all duration-300 ${
          showBackToTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-4 h-4" />
      </button>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToBag}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
      />

      <BagDrawer
        isOpen={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
      />

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      <ShareContactModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
      />

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 bg-[#24563A] text-[#F4F7F3] text-xs font-medium tracking-wide whitespace-nowrap shadow-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
