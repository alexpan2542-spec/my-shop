import {Link, useNavigate} from 'react-router';
import {type MappedProductOptions} from '@shopify/hydrogen';
import {AddToCartButton} from './AddToCartButton';
import type {ProductFragment} from 'storefrontapi.generated';

function cls(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

function optionUsesSwatchGrid(option: MappedProductOptions) {
  return option.optionValues.every(
    (v) => Boolean(v.swatch?.color || v.swatch?.image?.previewImage?.url),
  );
}

const addToCartClassName =
  'mt-8 flex w-full items-center justify-center rounded-md border border-transparent bg-indigo-600 px-8 py-3 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40';

export function ProductForm({
  productOptions,
  selectedVariant,
}: {
  productOptions: MappedProductOptions[];
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
}) {
  const navigate = useNavigate();

  return (
    <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
      {productOptions.map((option) => {
        if (option.optionValues.length === 1) return null;

        const swatchGrid = optionUsesSwatchGrid(option);

        return (
          <div key={option.name}>
            <h2 className="text-sm font-medium text-gray-900">{option.name}</h2>
            {swatchGrid ? (
              <fieldset
                aria-label={`Choose ${option.name}`}
                className="mt-2"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {option.optionValues.map((value) => {
                    const {
                      name,
                      handle,
                      variantUriQuery,
                      selected,
                      available,
                      exists,
                      isDifferentProduct,
                      swatch,
                    } = value;
                    const color = swatch?.color;
                    const previewUrl = swatch?.image?.previewImage?.url;

                    const controlClass = cls(
                      'relative flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition',
                      selected
                        ? 'border-indigo-600 ring-2 ring-indigo-600 ring-offset-2'
                        : 'border-transparent hover:border-gray-300',
                      !exists && 'cursor-not-allowed opacity-30',
                    );

                    const inner = (
                      <span
                        className="flex size-8 items-center justify-center overflow-hidden rounded-full ring-1 ring-black/10"
                        style={{
                          backgroundColor: color || 'transparent',
                        }}
                      >
                        {previewUrl ? (
                          <img
                            src={previewUrl}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : null}
                      </span>
                    );

                    if (isDifferentProduct) {
                      return (
                        <Link
                          key={option.name + name}
                          aria-label={name}
                          className={controlClass}
                          prefetch="intent"
                          preventScrollReset
                          replace
                          to={`/products/${handle}?${variantUriQuery}`}
                          style={{opacity: available ? 1 : 0.35}}
                        >
                          {inner}
                        </Link>
                      );
                    }

                    return (
                      <button
                        key={option.name + name}
                        type="button"
                        aria-label={name}
                        className={controlClass}
                        disabled={!exists}
                        onClick={() => {
                          if (!selected) {
                            void navigate(`?${variantUriQuery}`, {
                              replace: true,
                              preventScrollReset: true,
                            });
                          }
                        }}
                      >
                        {inner}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : (
              <fieldset
                aria-label={`Choose ${option.name}`}
                className="mt-2"
              >
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {option.optionValues.map((value) => {
                    const {
                      name,
                      handle,
                      variantUriQuery,
                      selected,
                      available,
                      exists,
                      isDifferentProduct,
                    } = value;

                    const tileClass = cls(
                      'group relative flex items-center justify-center rounded-md border p-3 text-sm font-medium uppercase transition',
                      selected
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-gray-300 bg-white text-gray-900',
                      !exists && 'cursor-not-allowed border-gray-200 bg-gray-100 opacity-25',
                      exists &&
                        !selected &&
                        'hover:border-gray-400 hover:bg-gray-50',
                    );

                    const label = (
                      <span
                        className={cls(
                          selected ? 'text-white' : 'text-gray-900',
                        )}
                      >
                        {name}
                      </span>
                    );

                    if (isDifferentProduct) {
                      return (
                        <Link
                          key={option.name + name}
                          aria-label={name}
                          className={tileClass}
                          prefetch="intent"
                          preventScrollReset
                          replace
                          to={`/products/${handle}?${variantUriQuery}`}
                          style={{
                            pointerEvents: exists ? undefined : 'none',
                          }}
                        >
                          {label}
                        </Link>
                      );
                    }

                    return (
                      <button
                        key={option.name + name}
                        type="button"
                        aria-label={name}
                        className={tileClass}
                        disabled={!exists}
                        onClick={() => {
                          if (!selected) {
                            void navigate(`?${variantUriQuery}`, {
                              replace: true,
                              preventScrollReset: true,
                            });
                          }
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>
        );
      })}

      <AddToCartButton
        className={addToCartClassName}
        disabled={!selectedVariant || !selectedVariant.availableForSale}
        lines={
          selectedVariant
            ? [
                {
                  merchandiseId: selectedVariant.id,
                  quantity: 1,
                  selectedVariant,
                },
              ]
            : []
        }
      >
        {selectedVariant?.availableForSale ? 'Add to cart' : 'Sold out'}
      </AddToCartButton>
    </form>
  );
}
