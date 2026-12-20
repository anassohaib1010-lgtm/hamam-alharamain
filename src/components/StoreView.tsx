import { useState } from 'react';
import { Check, Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { formatIqd } from '../data/appData';
import type { CartItem, StoreProduct } from '../types';
import { buildStoreWhatsappUrl } from '../utils/whatsapp';
import { ResilientImage, StoreProductIllustration, WhatsAppIcon } from './Ornaments';

interface StoreViewProps {
  products: StoreProduct[];
  cart: CartItem[];
  whatsappNumber: string;
  officeName: string;
  onUpdateQty: (productId: string, delta: number) => void;
  onOpenCart: () => void;
  onNotify: (msg: string) => void;
}

export function StoreView({
  products,
  cart,
  whatsappNumber,
  officeName,
  onUpdateQty,
  onOpenCart,
  onNotify,
}: StoreViewProps) {
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

  const whatsappUrl = buildStoreWhatsappUrl({
    whatsappNumber,
    officeName,
    cart,
    products,
  });

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getQty = (productId: string) => cart.find((item) => item.productId === productId)?.quantity ?? 0;

  return (
    <div className="space-y-4 pb-20 animate-fade-soft">
      {/* Page Title Matching Mockup */}
      <div className="pt-1 flex items-end justify-between">
        <h1 className="text-[28px] leading-tight font-bold text-[#f7f3e8] tracking-tight">
          المتجر
        </h1>
        <span className="text-[12px] text-[#e5cb89]/85 mb-1">مستلزمات العمرة والحج</span>
      </div>

      {/* 2-Column Product Grid Matching Mockup */}
      <div className="grid grid-cols-2 gap-3">
        {products.map((product) => {
          const qty = getQty(product.id);

          return (
            <div
              key={product.id}
              className="group relative aspect-[1/1.03] rounded-2xl overflow-hidden border border-[#cfb066]/45 bg-[#08261d] shadow-[0_10px_22px_rgba(0,0,0,0.4)] hover:border-[#e5cb89]/80 transition-all"
            >
              {/* Clickable Card Body */}
              <button
                type="button"
                onClick={() => setSelectedProduct(product)}
                className="relative w-full h-full block text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5cb89]"
                aria-label={`عرض تفاصيل ${product.name}`}
              >
                {product.image ? (
                  <ResilientImage
                    src={product.image}
                    alt={product.name}
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="relative w-full h-full">
                    {product.backdropImage && (
                      <ResilientImage
                        src={product.backdropImage}
                        alt={product.name}
                        className="object-center brightness-[0.82] saturate-[0.92]"
                      />
                    )}
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(6, 28, 21, 0.25) 0%, rgba(6, 28, 21, 0.65) 100%)',
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center pb-6">
                      {product.illustrationType && <StoreProductIllustration type={product.illustrationType} />}
                    </div>
                  </div>
                )}

                {/* Deep emerald bottom scrim matching mockup */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(4, 22, 16, 0.05) 38%, rgba(6, 32, 23, 0.88) 78%, rgba(4, 24, 17, 0.96) 100%)',
                  }}
                />

                {/* Bottom Product Name & Price */}
                <div className="absolute bottom-0 inset-x-0 p-2.5 flex flex-col items-start">
                  <span className="text-[14px] font-bold text-[#f7f3e8] leading-tight">
                    {product.name}
                  </span>
                  <span className="text-[11px] font-semibold text-[#e5cb89] tabular-nums mt-0.5">
                    {formatIqd(product.priceIqd)}
                  </span>
                </div>
              </button>

              {/* Top-left Quick Add / Quantity Button */}
              <button
                type="button"
                onClick={() => {
                  onUpdateQty(product.id, 1);
                  onNotify(`تمت إضافة «${product.name}» إلى السلة`);
                }}
                aria-label={`إضافة ${product.name} إلى السلة`}
                className={`absolute top-2 left-2 h-8 rounded-full flex items-center justify-center transition-all shadow-md active:scale-95 ${
                  qty > 0
                    ? 'px-2.5 gap-1 gold-btn-gradient text-[#062119] font-extrabold text-[12px] tabular-nums'
                    : 'w-8 bg-[#062119]/80 border border-[#cfb066]/55 text-[#e5cb89] hover:bg-[#cfb066] hover:text-[#062119]'
                }`}
              >
                {qty > 0 ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{qty}</span>
                  </>
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Floating Action Bar Above Bottom Nav (Matching Store Screenshot Exactly) */}
      <div className="fixed left-1/2 -translate-x-1/2 bottom-[calc(76px+env(safe-area-inset-bottom))] sm:bottom-[76px] w-[calc(100%-28px)] max-w-[356px] z-20 flex items-center gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (cart.length === 0) {
              e.preventDefault();
              onNotify('السلة فارغة — أضف منتجاً أولاً');
            }
          }}
          className="flex-1 bg-[#22b859] hover:bg-[#1fa450] text-white font-bold text-[13px] py-2.5 px-3 rounded-full flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(34,184,89,0.35)] active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          <span>إرسال الطلب عبر واتساب</span>
        </a>

        <button
          type="button"
          onClick={onOpenCart}
          className="shrink-0 bg-[#08291f]/95 hover:bg-[#0e392c] border border-[#cfb066]/65 text-[#f7f3e8] font-bold text-[13px] py-2.5 px-3.5 rounded-full flex items-center gap-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.45)] active:scale-[0.98] transition-all whitespace-nowrap tabular-nums"
        >
          <ShoppingCart className="w-4 h-4 text-[#e5cb89]" />
          <span>السلة ({totalCount})</span>
        </button>
      </div>

      {/* Product Detail Quick Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="إغلاق تفاصيل المنتج"
            onClick={() => setSelectedProduct(null)}
          />
          <div className="relative w-full max-w-[400px] rounded-t-3xl border-t border-x border-[#cfb066]/50 bg-[#07261c] p-5 space-y-4 animate-sheet-up shadow-[0_-12px_40px_rgba(0,0,0,0.65)]">
            <div className="w-10 h-1 rounded-full bg-[#cfb066]/35 mx-auto -mt-1" />

            <div className="flex items-start gap-3.5">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border border-[#cfb066]/45 shrink-0 bg-[#0a3024]">
                {selectedProduct.image ? (
                  <ResilientImage src={selectedProduct.image} alt={selectedProduct.name} />
                ) : (
                  <div className="relative w-full h-full">
                    {selectedProduct.backdropImage && (
                      <ResilientImage src={selectedProduct.backdropImage} alt={selectedProduct.name} />
                    )}
                    <div className="absolute inset-0 bg-[#062119]/45 flex items-center justify-center p-1">
                      {selectedProduct.illustrationType && (
                        <StoreProductIllustration type={selectedProduct.illustrationType} />
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[18px] font-bold text-[#f7f3e8]">{selectedProduct.name}</h3>
                    <p className="text-[12px] text-[#b9c5bd]">{selectedProduct.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="w-8 h-8 rounded-full bg-[#0d362a] text-[#b9c5bd] hover:text-white flex items-center justify-center shrink-0"
                    aria-label="إغلاق"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="mt-2 text-[17px] font-extrabold text-[#e5cb89] tabular-nums">
                  {formatIqd(selectedProduct.priceIqd)}
                </p>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[#e6e1d4]">
              {selectedProduct.description}
            </p>

            {/* Qty Controls + CTA */}
            <div className="flex items-center gap-3 pt-1">
              {getQty(selectedProduct.id) > 0 ? (
                <div className="flex items-center gap-3 bg-[#0c3327] border border-[#cfb066]/45 rounded-xl px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(selectedProduct.id, 1)}
                    className="w-8 h-8 rounded-lg gold-btn-gradient text-[#062119] flex items-center justify-center"
                    aria-label="زيادة الكمية"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <span className="text-[15px] font-bold text-[#f7f3e8] min-w-[20px] text-center tabular-nums">
                    {getQty(selectedProduct.id)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(selectedProduct.id, -1)}
                    className="w-8 h-8 rounded-lg bg-[#08251c] border border-[#cfb066]/35 text-[#e5cb89] flex items-center justify-center"
                    aria-label="إنقاص الكمية"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  onUpdateQty(selectedProduct.id, 1);
                  onNotify(`تمت إضافة «${selectedProduct.name}» إلى السلة`);
                  setSelectedProduct(null);
                }}
                className="flex-1 gold-btn-gradient text-[#062119] font-bold text-[14px] py-3 px-4 rounded-xl active:scale-[0.99]"
              >
                {getQty(selectedProduct.id) > 0 ? 'إضافة قطعة أخرى' : 'إضافة إلى السلة'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
