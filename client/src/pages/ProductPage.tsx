import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Minus, Plus, Ruler, Shirt, WashingMachine } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Page } from '../components/layout/Page';
import { Stars } from '../components/product/Stars';
import { getProduct, sizes } from '../api/queries';
import { useAddToCart } from '../hooks/useCart';
import { fallbackImage, money, sizeLabel } from '../utils/format';
import type { ProductVariant, Size } from '../types';

const productAccordions = [
  { icon: Shirt, title: 'Description', text: '' },
  { icon: Ruler, title: 'Size guide', text: 'XS-3XL sizing with a true-to-size body. Size up for a relaxed streetwear fit.' },
  { icon: WashingMachine, title: 'Care', text: 'Cold wash inside out. Line dry or tumble low. Avoid bleach and direct ironing on prints.' }
];

export const ProductPage = () => {
  const { slug = '' } = useParams();
  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProduct(slug),
    enabled: Boolean(slug)
  });
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>();
  const [selectedSize, setSelectedSize] = useState<Size>('M');
  const [quantity, setQuantity] = useState(1);
  const addToCart = useAddToCart();

  const colors = useMemo(() => {
    if (!product) return [] as ProductVariant[];
    return [...new Map(product.variants.map((variant) => [variant.color, variant])).values()];
  }, [product]);

  const selectedVariant = product?.variants.find(
    (variant) => variant.color === (selectedColor ?? colors[0]?.color) && variant.size === selectedSize
  );

  if (isLoading) {
    return (
      <Page>
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="aspect-square animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </Page>
    );
  }

  if (!product) return null;

  const currentImage = product.images[imageIndex]?.url ?? fallbackImage;

  return (
    <Page>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <div className="grid gap-4 md:grid-cols-[90px_1fr]">
          <div className="order-2 flex gap-3 overflow-x-auto md:order-1 md:flex-col">
            {product.images.map((image, index) => (
              <button
                key={image.id}
                className={`h-20 w-20 flex-none overflow-hidden rounded-md border ${imageIndex === index ? 'ring-2 ring-ink dark:ring-white' : ''}`}
                onClick={() => setImageIndex(index)}
                aria-label={`View ${image.alt}`}
              >
                <img src={image.url} alt={image.alt} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="group order-1 aspect-square overflow-hidden rounded-lg bg-slate-100 md:order-2 dark:bg-slate-900">
            <img src={currentImage} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
          </div>
        </div>

        <div>
          <p className="label">ThreadLab</p>
          <h1 className="mt-2 text-4xl font-black leading-tight">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <p className="text-2xl font-black">{money(product.basePrice)}</p>
            <Stars value={product.averageRating} count={product.reviewCount} />
          </div>
          <p className="mt-5 text-slate-600 dark:text-slate-300">{product.description}</p>

          <div className="mt-8 space-y-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="label">Color</p>
                <p className="text-sm font-semibold text-slate-500">{selectedColor ?? colors[0]?.color}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((variant) => (
                  <button
                    key={variant.color}
                    className={`h-11 w-11 rounded-md border ${variant.color === (selectedColor ?? colors[0]?.color) ? 'ring-2 ring-ink dark:ring-white' : ''}`}
                    style={{ backgroundColor: variant.colorHex }}
                    onClick={() => setSelectedColor(variant.color)}
                    aria-label={variant.color}
                    title={variant.color}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="label mb-3">Size</p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {sizes.map((size) => {
                  const variant = product.variants.find((item) => item.color === (selectedColor ?? colors[0]?.color) && item.size === size);
                  const disabled = !variant || variant.stock === 0;
                  return (
                    <button
                      key={size}
                      disabled={disabled}
                      className={`h-12 rounded-md border text-sm font-black ${
                        selectedSize === size ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'bg-white dark:bg-slate-900'
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {sizeLabel(size)}
                    </button>
                  );
                })}
              </div>
              {selectedVariant && <p className="mt-2 text-sm font-semibold text-slate-500">{selectedVariant.stock} in stock</p>}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="inline-flex h-12 w-36 items-center rounded-md border bg-white dark:bg-slate-900">
                <button className="grid h-12 w-12 place-items-center" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="grid flex-1 place-items-center font-black">{quantity}</span>
                <button className="grid h-12 w-12 place-items-center" onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                className="btn-accent h-12 flex-1"
                disabled={!selectedVariant || selectedVariant.stock < quantity || addToCart.isPending}
                onClick={() => selectedVariant && addToCart.mutate({ variantId: selectedVariant.id, quantity })}
              >
                Add to cart
              </button>
            </div>
          </div>

          <div className="mt-8 divide-y rounded-lg border bg-white dark:bg-slate-900">
            {productAccordions.map(({ icon: Icon, title, text }) => (
              <details key={title} className="group p-4" open={title === 'Description'}>
                <summary className="flex cursor-pointer list-none items-center gap-3 font-black">
                  <Icon className="h-5 w-5" />
                  {title}
                </summary>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{title === 'Description' ? product.description : text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-lg border bg-white p-6 dark:bg-slate-900">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-black">Reviews</h2>
            <Stars value={product.averageRating} count={product.reviewCount} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {product.reviews?.length ? (
              product.reviews.map((review) => (
                <article key={review.id} className="rounded-lg border p-4">
                  <Stars value={review.rating} />
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{review.body}</p>
                  <p className="mt-3 text-sm font-bold">{review.user.name}</p>
                </article>
              ))
            ) : (
              <p className="text-slate-500">No reviews yet.</p>
            )}
          </div>
        </div>
      </section>
    </Page>
  );
};
