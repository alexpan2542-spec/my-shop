import type {CartLineUpdateInput} from '@shopify/hydrogen/storefront-api-types';
import type {CartLayout, LineItemChildrenMap} from '~/components/CartMain';
import {CartForm, Image, type OptimisticCartLine, Money} from '@shopify/hydrogen';
import {useVariantUrl} from '~/lib/variants';
import {Link, useFetcher} from 'react-router';
import {ChevronDownIcon} from '@heroicons/react/16/solid';
import {CheckIcon, ClockIcon, XMarkIcon} from '@heroicons/react/20/solid';
import {useAside} from './Aside';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

export type CartLine = OptimisticCartLine<CartApiQueryFragment>;

/** Hide Shopify’s dummy option so we don’t show “Default Title” under the product name. */
function selectedOptionsForDisplay(
  options: ReadonlyArray<{name: string; value: string}>,
) {
  return options.filter((opt) => {
    const name = opt.name.trim();
    const value = opt.value.trim();
    if (name !== 'Title') return true;
    if (value === 'Default Title' || value === 'Default') return false;
    if (/^default(\s+title)?$/i.test(value)) return false;
    return true;
  });
}

/**
 * A single line item in the cart. It displays the product image, title, price.
 * It also provides controls to update the quantity or remove the line item.
 * If the line is a parent line that has child components (like warranties or gift wrapping), they are
 * rendered nested below the parent line.
 */
export function CartLineItem({
  layout,
  line,
  childrenMap,
}: {
  layout: CartLayout;
  line: CartLine;
  childrenMap: LineItemChildrenMap;
}) {
  const {id, merchandise} = line;
  const {product, title, image, selectedOptions} = merchandise;
  const lineItemUrl = useVariantUrl(product.handle, selectedOptions);
  const {close} = useAside();
  const lineItemChildren = childrenMap[id];
  const childrenLabelId = `cart-line-children-${id}`;
  const inStock = merchandise.availableForSale;
  const isNested =
    Boolean('parentRelationship' in line && line.parentRelationship?.parent);
  const displayOptions = selectedOptionsForDisplay(selectedOptions);
  const variantSummary =
    displayOptions.length > 0
      ? displayOptions.map((o) => o.value).join(' · ')
      : null;

  const liOuter =
    layout === 'page'
      ? 'flex py-6 sm:py-10'
      : 'cart-line border-b border-gray-100 py-3 last:border-0';
  const rowClass =
    layout === 'page' ? 'flex' : 'cart-line-inner flex flex-wrap gap-3';

  return (
    <li key={id} className={liOuter}>
      <div className={rowClass}>
        <div className="shrink-0">
          {image ? (
            <Image
              alt={title}
              className={
                layout === 'page'
                  ? 'size-24 rounded-md object-cover sm:size-48'
                  : 'size-20 rounded-md object-cover'
              }
              data={image}
              loading="lazy"
              sizes={layout === 'page' ? '(min-width: 640px) 12rem, 6rem' : '5rem'}
            />
          ) : (
            <div
              className={
                layout === 'page'
                  ? 'size-24 rounded-md bg-gray-100 sm:size-48'
                  : 'size-20 rounded-md bg-gray-100'
              }
              aria-hidden
            />
          )}
        </div>

        <div
          className={
            layout === 'page'
              ? 'ml-4 flex min-w-0 flex-1 flex-col sm:ml-6'
              : 'min-w-0 flex-1'
          }
        >
          {layout === 'page' ? (
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-x-6">
              <div className="min-w-0">
                <h3 className="text-sm">
                  <Link
                    prefetch="intent"
                    to={lineItemUrl}
                    className="font-medium text-gray-700 no-underline hover:text-gray-800"
                  >
                    {product.title}
                  </Link>
                </h3>
                {variantSummary ? (
                  <p className="mt-1 text-sm text-gray-500">{variantSummary}</p>
                ) : null}
                <p className="mt-1 text-sm font-medium text-gray-900">
                  {line?.cost?.totalAmount ? (
                    <Money data={line.cost.totalAmount} />
                  ) : null}
                </p>
                {!isNested ? (
                  <p className="mt-3 flex space-x-2 text-sm text-gray-700">
                    {inStock ? (
                      <CheckIcon
                        aria-hidden
                        className="size-5 shrink-0 text-green-500"
                      />
                    ) : (
                      <ClockIcon
                        aria-hidden
                        className="size-5 shrink-0 text-gray-300"
                      />
                    )}
                    <span>{inStock ? 'In stock' : 'Out of stock'}</span>
                  </p>
                ) : null}
              </div>
              <div className="cart-line-actions ml-auto flex w-max flex-col items-end gap-3">
                <CartLineQuantity layout={layout} line={line} />
                <CartLineRemoveButton
                  lineIds={[id]}
                  disabled={!!line.isOptimistic}
                />
              </div>
            </div>
          ) : (
            <div className="cart-line-inner flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <h3>
                    <Link
                      prefetch="intent"
                      to={lineItemUrl}
                      onClick={() => {
                        close();
                      }}
                      className="font-semibold text-gray-900 no-underline hover:text-gray-800"
                    >
                      {product.title}
                    </Link>
                  </h3>
                  {variantSummary ? (
                    <p className="text-sm text-gray-500">{variantSummary}</p>
                  ) : null}
                  <p className="text-sm text-gray-900">
                    {line?.cost?.totalAmount ? (
                      <Money data={line.cost.totalAmount} />
                    ) : null}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <CartLineQuantity layout={layout} line={line} />
                  <CartLineRemoveButton
                    lineIds={[id]}
                    disabled={!!line.isOptimistic}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {lineItemChildren ? (
        <div className={layout === 'page' ? 'mt-4 w-full' : ''}>
          <p id={childrenLabelId} className="sr-only">
            Line items with {product.title}
          </p>
          <ul
            aria-labelledby={childrenLabelId}
            className={
              layout === 'page'
                ? 'cart-line-children space-y-2 border-l-2 border-gray-100 pl-4 sm:pl-6'
                : 'cart-line-children'
            }
          >
            {lineItemChildren.map((childLine) => (
              <CartLineItem
                childrenMap={childrenMap}
                key={childLine.id}
                line={childLine}
                layout={layout}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}

function CartLineQuantity({
  line,
  layout,
}: {
  line: CartLine;
  layout: CartLayout;
}) {
  const lineId = line?.id;
  const fetcher = useFetcher({
    key: lineId ? `cart-line-qty-${lineId}` : 'cart-line-qty',
  });

  if (!line || typeof line?.quantity === 'undefined') return null;

  const {id, quantity, isOptimistic} = line;
  const busy = fetcher.state !== 'idle' || !!isOptimistic;

  const maxQty = Math.min(99, Math.max(10, quantity));
  const options = Array.from({length: maxQty}, (_, i) => i + 1);

  const submitQty = (newQty: number) => {
    if (newQty === quantity || busy) return;
    void fetcher.submit(
      {
        [CartForm.INPUT_NAME]: JSON.stringify({
          action: CartForm.ACTIONS.LinesUpdate,
          inputs: {lines: [{id, quantity: newQty}]},
        }),
      },
      {method: 'post', action: '/cart'},
    );
  };

  if (layout === 'aside') {
    const prevQuantity = Number(Math.max(0, quantity - 1).toFixed(0));
    const nextQuantity = Number((quantity + 1).toFixed(0));
    return (
      <div className="cart-line-quantity flex flex-wrap items-center gap-1 text-sm">
        <span className="text-gray-600">Qty: {quantity}</span>
        <CartLineUpdateButton lines={[{id, quantity: prevQuantity}]}>
          <button
            aria-label="Decrease quantity"
            disabled={quantity <= 1 || !!isOptimistic}
            name="decrease-quantity"
            value={prevQuantity}
            type="submit"
            className="rounded border border-gray-300 px-2 py-0.5 hover:bg-gray-50 disabled:opacity-40"
          >
            −
          </button>
        </CartLineUpdateButton>
        <CartLineUpdateButton lines={[{id, quantity: nextQuantity}]}>
          <button
            aria-label="Increase quantity"
            name="increase-quantity"
            value={nextQuantity}
            type="submit"
            disabled={!!isOptimistic}
            className="rounded border border-gray-300 px-2 py-0.5 hover:bg-gray-50 disabled:opacity-40"
          >
            +
          </button>
        </CartLineUpdateButton>
      </div>
    );
  }

  return (
    <div className="grid w-max max-w-full grid-cols-1">
      <select
        name={`quantity-${id}`}
        aria-label={`Quantity, ${line.merchandise.product.title}`}
        disabled={busy}
        value={quantity}
        onChange={(e) => submitQty(Number(e.target.value))}
        className="col-start-1 row-start-1 appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
      >
        {options.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        aria-hidden
        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4"
      />
    </div>
  );
}

function CartLineRemoveButton({
  lineIds,
  disabled,
}: {
  lineIds: string[];
  disabled: boolean;
}) {
  return (
    <CartForm
      fetcherKey={getUpdateKey(lineIds)}
      route="/cart"
      action={CartForm.ACTIONS.LinesRemove}
      inputs={{lineIds}}
    >
      <button
        disabled={disabled}
        type="submit"
        className="-m-2 inline-flex rounded-md p-2 text-gray-400 hover:text-gray-500 disabled:opacity-40"
      >
        <span className="sr-only">Remove</span>
        <XMarkIcon aria-hidden className="size-5" />
      </button>
    </CartForm>
  );
}

function CartLineUpdateButton({
  children,
  lines,
}: {
  children: React.ReactNode;
  lines: CartLineUpdateInput[];
}) {
  const lineIds = lines.map((l) => l.id);

  return (
    <CartForm
      fetcherKey={getUpdateKey(lineIds)}
      route="/cart"
      action={CartForm.ACTIONS.LinesUpdate}
      inputs={{lines}}
    >
      {children}
    </CartForm>
  );
}

function getUpdateKey(lineIds: string[]) {
  return [CartForm.ACTIONS.LinesUpdate, ...lineIds].join('-');
}
