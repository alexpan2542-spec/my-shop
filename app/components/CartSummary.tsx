import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {CartForm, Money, type OptimisticCart} from '@shopify/hydrogen';
import {useEffect, useId, useRef, useState} from 'react';
import {useFetcher} from 'react-router';
import {QuestionMarkCircleIcon} from '@heroicons/react/20/solid';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
};

const inputClass =
  'min-h-10 flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20';
const secondaryBtnClass =
  'inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50';

export function CartSummary({cart, layout}: CartSummaryProps) {
  const asideSummaryId = useId();
  const discountsHeadingId = useId();
  const discountCodeInputId = useId();
  const giftCardHeadingId = useId();
  const giftCardInputId = useId();

  if (layout === 'page') {
    const tax = cart?.cost?.totalTaxAmount;
    const duty = cart?.cost?.totalDutyAmount;
    const hasTax = Boolean(tax?.amount && Number(tax.amount) > 0);
    const hasDuty = Boolean(duty?.amount && Number(duty.amount) > 0);

    return (
      <section
        aria-labelledby="summary-heading"
        className="mt-16 min-w-0 rounded-lg bg-gray-50 px-4 py-6 sm:p-6 lg:mt-0 lg:self-start lg:p-8"
      >
        <h2 id="summary-heading" className="text-lg font-medium text-gray-900">
          Order summary
        </h2>

        <dl className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-sm text-gray-600">Subtotal</dt>
            <dd className="text-sm font-medium text-gray-900 tabular-nums">
              {cart?.cost?.subtotalAmount?.amount ? (
                <Money data={cart.cost.subtotalAmount} />
              ) : (
                '—'
              )}
            </dd>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <CartDiscounts
              discountCodes={cart?.discountCodes}
              discountsHeadingId={discountsHeadingId}
              discountCodeInputId={discountCodeInputId}
              layout={layout}
            />
          </div>

          <div className="border-t border-gray-200 pt-4">
            <CartGiftCard
              giftCardCodes={cart?.appliedGiftCards}
              giftCardHeadingId={giftCardHeadingId}
              giftCardInputId={giftCardInputId}
              layout={layout}
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-4">
            <dt className="flex items-center text-sm text-gray-600">
              <span>Shipping estimate</span>
              <button
                type="button"
                className="ml-2 shrink-0 text-gray-400 hover:text-gray-500"
                title="Shipping is calculated at checkout."
                aria-label="Learn more about how shipping is calculated"
              >
                <QuestionMarkCircleIcon aria-hidden className="size-5" />
              </button>
            </dt>
            <dd className="text-sm font-medium text-gray-500 tabular-nums">
              At checkout
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-4">
            <dt className="flex items-center text-sm text-gray-600">
              <span>Tax estimate</span>
              <button
                type="button"
                className="ml-2 shrink-0 text-gray-400 hover:text-gray-500"
                title="Tax is based on your shipping address and calculated at checkout."
                aria-label="Learn more about how tax is calculated"
              >
                <QuestionMarkCircleIcon aria-hidden className="size-5" />
              </button>
            </dt>
            <dd className="text-sm font-medium text-gray-900 tabular-nums">
              {hasTax && tax ? (
                <Money data={tax} />
              ) : (
                <span className="text-gray-500">At checkout</span>
              )}
            </dd>
          </div>

          {hasDuty ? (
            <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-4">
              <dt className="text-sm text-gray-600">Duties</dt>
              <dd className="text-sm font-medium text-gray-900 tabular-nums">
                <Money data={duty!} />
              </dd>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-4">
            <dt className="text-base font-medium text-gray-900">Order total</dt>
            <dd className="text-base font-medium text-gray-900 tabular-nums">
              {cart?.cost?.totalAmount?.amount ? (
                <Money data={cart.cost.totalAmount} />
              ) : (
                '—'
              )}
            </dd>
          </div>
        </dl>

        <CartCheckoutActions checkoutUrl={cart?.checkoutUrl} layout={layout} />
      </section>
    );
  }

  return (
    <div aria-labelledby={asideSummaryId} className="cart-summary-aside">
      <h4 id={asideSummaryId} className="text-sm font-semibold text-gray-900">
        Totals
      </h4>
      <dl role="group" className="cart-subtotal mt-2">
        <dt className="text-xs text-gray-600">Subtotal</dt>
        <dd className="text-sm font-medium">
          {cart?.cost?.subtotalAmount?.amount ? (
            <Money data={cart?.cost?.subtotalAmount} />
          ) : (
            '-'
          )}
        </dd>
      </dl>
      <CartDiscounts
        discountCodes={cart?.discountCodes}
        discountsHeadingId={discountsHeadingId}
        discountCodeInputId={discountCodeInputId}
        layout={layout}
      />
      <CartGiftCard
        giftCardCodes={cart?.appliedGiftCards}
        giftCardHeadingId={giftCardHeadingId}
        giftCardInputId={giftCardInputId}
        layout={layout}
      />
      <CartCheckoutActions checkoutUrl={cart?.checkoutUrl} layout={layout} />
    </div>
  );
}

function CartCheckoutActions({
  checkoutUrl,
  layout,
}: {
  checkoutUrl?: string;
  layout: CartLayout;
}) {
  if (!checkoutUrl) return null;

  if (layout === 'page') {
    return (
      <div className="mt-6 w-full">
        <a
          href={checkoutUrl}
          target="_self"
          className="flex w-full items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-3 text-base font-medium text-white shadow-xs hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-50 focus:outline-hidden"
        >
          Checkout
        </a>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <a
        href={checkoutUrl}
        target="_self"
        className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
      >
        Continue to checkout &rarr;
      </a>
    </div>
  );
}

function CartDiscounts({
  discountCodes,
  discountsHeadingId,
  discountCodeInputId,
  layout,
}: {
  discountCodes?: CartApiQueryFragment['discountCodes'];
  discountsHeadingId: string;
  discountCodeInputId: string;
  layout: CartLayout;
}) {
  const codes: string[] =
    discountCodes
      ?.filter((discount) => discount.applicable)
      ?.map(({code}) => code) || [];

  const isPage = layout === 'page';

  return (
    <section aria-label="Discounts" className={isPage ? 'space-y-3' : 'mt-2'}>
      <dl hidden={!codes.length}>
        <div>
          <dt id={discountsHeadingId} className="text-xs font-medium text-gray-500">
            Discounts
          </dt>
          <UpdateDiscountForm>
            <div
              className={
                isPage
                  ? 'mt-1 flex flex-wrap items-center gap-2'
                  : 'cart-discount'
              }
              role="group"
              aria-labelledby={discountsHeadingId}
            >
              <code className="rounded bg-white px-2 py-1 text-sm text-gray-800 ring-1 ring-gray-200">
                {codes?.join(', ')}
              </code>
              <button
                type="submit"
                aria-label="Remove discount"
                className={secondaryBtnClass}
              >
                Remove
              </button>
            </div>
          </UpdateDiscountForm>
        </div>
      </dl>

      <UpdateDiscountForm discountCodes={codes}>
        <div className={isPage ? 'flex flex-col gap-2 sm:flex-row sm:items-center' : ''}>
          <label htmlFor={discountCodeInputId} className="sr-only">
            Discount code
          </label>
          <input
            id={discountCodeInputId}
            type="text"
            name="discountCode"
            placeholder="Discount code"
            className={isPage ? inputClass : ''}
          />
          <button
            type="submit"
            aria-label="Apply discount code"
            className={isPage ? secondaryBtnClass : ''}
          >
            Apply
          </button>
        </div>
      </UpdateDiscountForm>
    </section>
  );
}

function UpdateDiscountForm({
  discountCodes,
  children,
}: {
  discountCodes?: string[];
  children: React.ReactNode;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.DiscountCodesUpdate}
      inputs={{
        discountCodes: discountCodes || [],
      }}
    >
      {children}
    </CartForm>
  );
}

function CartGiftCard({
  giftCardCodes,
  giftCardHeadingId,
  giftCardInputId,
  layout,
}: {
  giftCardCodes: CartApiQueryFragment['appliedGiftCards'] | undefined;
  giftCardHeadingId: string;
  giftCardInputId: string;
  layout: CartLayout;
}) {
  const giftCardCodeInput = useRef<HTMLInputElement>(null);
  const removeButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const previousCardIdsRef = useRef<string[]>([]);
  const giftCardAddFetcher = useFetcher({key: 'gift-card-add'});
  const [removedCardIndex, setRemovedCardIndex] = useState<number | null>(null);
  const isPage = layout === 'page';

  useEffect(() => {
    if (giftCardAddFetcher.data) {
      if (giftCardCodeInput.current !== null) {
        giftCardCodeInput.current.value = '';
      }
    }
  }, [giftCardAddFetcher.data]);

  useEffect(() => {
    const currentCardIds = giftCardCodes?.map((card) => card.id) || [];

    if (removedCardIndex !== null && giftCardCodes) {
      const focusTargetIndex = Math.min(
        removedCardIndex,
        giftCardCodes.length - 1,
      );
      const focusTargetCard = giftCardCodes[focusTargetIndex];
      const focusButton = focusTargetCard
        ? removeButtonRefs.current.get(focusTargetCard.id)
        : null;

      if (focusButton) {
        focusButton.focus();
      } else if (giftCardCodeInput.current) {
        giftCardCodeInput.current.focus();
      }

      setRemovedCardIndex(null);
    }

    previousCardIdsRef.current = currentCardIds;
  }, [giftCardCodes, removedCardIndex]);

  const handleRemoveClick = (cardId: string) => {
    const index = previousCardIdsRef.current.indexOf(cardId);
    if (index !== -1) {
      setRemovedCardIndex(index);
    }
  };

  return (
    <section aria-label="Gift cards" className={isPage ? 'space-y-3' : 'mt-2'}>
      {giftCardCodes && giftCardCodes.length > 0 && (
        <dl>
          <dt
            id={giftCardHeadingId}
            className="text-xs font-medium text-gray-500"
          >
            Gift cards
          </dt>
          {giftCardCodes.map((giftCard) => (
            <dd
              key={giftCard.id}
              className={
                isPage
                  ? 'mt-1 flex flex-wrap items-center gap-2'
                  : 'cart-discount'
              }
            >
              <RemoveGiftCardForm
                giftCardId={giftCard.id}
                lastCharacters={giftCard.lastCharacters}
                onRemoveClick={() => handleRemoveClick(giftCard.id)}
                buttonRef={(el: HTMLButtonElement | null) => {
                  if (el) {
                    removeButtonRefs.current.set(giftCard.id, el);
                  } else {
                    removeButtonRefs.current.delete(giftCard.id);
                  }
                }}
              >
                <code className="rounded bg-white px-2 py-1 text-sm text-gray-800 ring-1 ring-gray-200">
                  ***{giftCard.lastCharacters}
                </code>
                <span className="text-sm font-medium text-gray-900">
                  <Money data={giftCard.amountUsed} />
                </span>
              </RemoveGiftCardForm>
            </dd>
          ))}
        </dl>
      )}

      <AddGiftCardForm fetcherKey="gift-card-add">
        <div
          className={
            isPage ? 'flex flex-col gap-2 sm:flex-row sm:items-center' : ''
          }
        >
          <label htmlFor={giftCardInputId} className="sr-only">
            Gift card code
          </label>
          <input
            id={giftCardInputId}
            type="text"
            name="giftCardCode"
            placeholder="Gift card code"
            ref={giftCardCodeInput}
            className={isPage ? inputClass : ''}
          />
          <button
            type="submit"
            disabled={giftCardAddFetcher.state !== 'idle'}
            aria-label="Apply gift card code"
            className={isPage ? secondaryBtnClass : ''}
          >
            Apply
          </button>
        </div>
      </AddGiftCardForm>
    </section>
  );
}

function AddGiftCardForm({
  fetcherKey,
  children,
}: {
  fetcherKey?: string;
  children: React.ReactNode;
}) {
  return (
    <CartForm
      fetcherKey={fetcherKey}
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesAdd}
    >
      {children}
    </CartForm>
  );
}

function RemoveGiftCardForm({
  giftCardId,
  lastCharacters,
  children,
  onRemoveClick,
  buttonRef,
}: {
  giftCardId: string;
  lastCharacters: string;
  children: React.ReactNode;
  onRemoveClick?: () => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesRemove}
      inputs={{
        giftCardCodes: [giftCardId],
      }}
    >
      <span className="inline-flex flex-wrap items-center gap-2">{children}</span>
      <button
        type="submit"
        aria-label={`Remove gift card ending in ${lastCharacters}`}
        onClick={onRemoveClick}
        ref={buttonRef}
        className={secondaryBtnClass}
      >
        Remove
      </button>
    </CartForm>
  );
}
