import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem, type CartLine} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
};

export type LineItemChildrenMap = {[parentId: string]: CartLine[]};
/** Returns a map of all line items and their children. */
function getLineItemChildrenMap(lines: CartLine[]): LineItemChildrenMap {
  const children: LineItemChildrenMap = {};
  for (const line of lines) {
    if ('parentRelationship' in line && line.parentRelationship?.parent) {
      const parentId = line.parentRelationship.parent.id;
      if (!children[parentId]) children[parentId] = [];
      children[parentId].push(line);
    }
    if ('lineComponents' in line) {
      const nested = getLineItemChildrenMap(line.lineComponents);
      for (const [parentId, childIds] of Object.entries(nested)) {
        if (!children[parentId]) children[parentId] = [];
        children[parentId].push(...childIds);
      }
    }
  }
  return children;
}
/**
 * The main cart component that displays the cart items and summary.
 * It is used by the /cart route (full page layout).
 */
export function CartMain({layout, cart: originalCart}: CartMainProps) {
  // The useOptimisticCart hook applies pending actions to the cart
  // so the user immediately sees feedback when they modify the cart.
  const cart = useOptimisticCart(originalCart);

  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const withDiscount =
    cart &&
    Boolean(cart?.discountCodes?.filter((code) => code.applicable)?.length);
  const className =
    layout === 'page'
      ? `cart-main cart-main--page ${withDiscount ? 'with-discount' : ''}`
      : `cart-main ${withDiscount ? 'with-discount' : ''}`;
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  const childrenMap = getLineItemChildrenMap(cart?.lines?.nodes ?? []);

  const lineList = (
    <ul
      role={layout === 'page' ? 'list' : undefined}
      className={
        layout === 'page'
          ? 'divide-y divide-gray-200 border-t border-b border-gray-200'
          : ''
      }
    >
      {(cart?.lines?.nodes ?? []).map((line) => {
        // we do not render non-parent lines at the root of the cart
        if (
          'parentRelationship' in line &&
          line.parentRelationship?.parent
        ) {
          return null;
        }
        return (
          <CartLineItem
            key={line.id}
            line={line}
            layout={layout}
            childrenMap={childrenMap}
          />
        );
      })}
    </ul>
  );

  return (
    <section
      className={className}
      aria-label={layout === 'page' ? 'Cart page' : 'Cart drawer'}
    >
      <CartEmpty hidden={linesCount} layout={layout} />
      {layout === 'page' && cartHasItems ? (
        <div className="mt-12 grid min-h-0 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-x-12 lg:gap-y-0 xl:gap-x-16">
          <section
            aria-labelledby="cart-heading"
            className="min-h-0 min-w-0"
          >
            <h2 id="cart-heading" className="sr-only">
              Items in your shopping cart
            </h2>
            <p id="cart-lines" className="sr-only">
              Line items
            </p>
            {lineList}
          </section>
          {cart ? <CartSummary cart={cart} layout={layout} /> : null}
        </div>
      ) : (
        <div className="cart-details">
          <p id="cart-lines" className="sr-only">
            Line items
          </p>
          <div>{lineList}</div>
          {cartHasItems && cart ? <CartSummary cart={cart} layout={layout} /> : null}
        </div>
      )}
    </section>
  );
}

function CartEmpty({
  hidden = false,
}: {
  hidden: boolean;
  layout?: CartMainProps['layout'];
}) {
  const {close} = useAside();
  return (
    <div hidden={hidden} className="py-10 text-center sm:py-14">
      <p className="text-base text-gray-600">
        Looks like you haven&rsquo;t added anything yet, let&rsquo;s get you
        started!
      </p>
      <Link
        to="/collections"
        onClick={close}
        prefetch="viewport"
        className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500"
      >
        Continue shopping &rarr;
      </Link>
    </div>
  );
}
