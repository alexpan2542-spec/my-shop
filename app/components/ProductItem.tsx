import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {
  ProductItemFragment,
  CollectionItemFragment,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';

type ProductCardProduct =
  | CollectionItemFragment
  | ProductItemFragment
  | RecommendedProductFragment;

export function ProductItem({
  product,
  loading,
}: {
  product: ProductCardProduct;
  loading?: 'eager' | 'lazy';
}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const minPrice = product.priceRange.minVariantPrice;
  const maxPrice = product.priceRange.maxVariantPrice;
  const showPriceRange =
    maxPrice != null &&
    maxPrice.currencyCode === minPrice.currencyCode &&
    Number(minPrice.amount) !== Number(maxPrice.amount);

  return (
    <div className="group relative text-left">
      <div className="h-56 w-full overflow-hidden rounded-md border border-gray-300 bg-gray-200 group-hover:opacity-75 lg:h-72 xl:h-80">
        {image ? (
          <Image
            alt={image.altText || product.title}
            className="size-full object-cover"
            data={image}
            loading={loading}
            sizes="(min-width: 1280px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 50vw, 50vw"
          />
        ) : (
          <div className="size-full bg-gray-200" aria-hidden />
        )}
      </div>
      <h3 className="mt-4 text-base font-medium text-gray-900">
        <Link
          prefetch="intent"
          to={variantUrl}
          className="text-gray-900 no-underline hover:text-gray-900"
        >
          <span aria-hidden className="absolute inset-0" />
          {product.title}
        </Link>
      </h3>
      <p className="relative z-10 mt-1 text-xs font-normal text-gray-900">
        <span className="inline-flex max-w-full flex-row flex-wrap items-baseline gap-x-1 text-xs">
          <Money className="text-xs" data={minPrice} />
          {showPriceRange && maxPrice ? (
            <>
              <span aria-hidden className="shrink-0 text-gray-900">
                —
              </span>
              <Money className="text-xs" data={maxPrice} />
            </>
          ) : null}
        </span>
      </p>
    </div>
  );
}
