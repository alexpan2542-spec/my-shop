import {Money} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

export function ProductPrice({
  price,
  compareAtPrice,
  className,
}: {
  price?: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
  className?: string;
}) {
  return (
    <div
      aria-label="Price"
      className={className ?? 'product-price'}
      role="group"
    >
      {compareAtPrice ? (
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          {price ? (
            <span className="text-xl font-medium text-gray-900">
              <Money data={price} />
            </span>
          ) : null}
          <s className="text-base font-normal text-gray-500">
            <Money data={compareAtPrice} />
          </s>
        </div>
      ) : price ? (
        <span className="text-xl font-medium text-gray-900">
          <Money data={price} />
        </span>
      ) : (
        <span>&nbsp;</span>
      )}
    </div>
  );
}
