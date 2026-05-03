import {Fragment, Suspense, useId} from 'react';
import {Await, NavLink, useAsyncValue} from 'react-router';
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Popover,
  PopoverButton,
  PopoverGroup,
  PopoverPanel,
} from '@headlessui/react';
import {
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

/**
 * 顶栏 + 手机「Shop」顺序：自上而下写即可。
 * - `mega`：`columns` 数组决定大图菜单有几列（2、3 …），每列 `title` + 布局：
 *   - **`paired`**：内部左右两栏链接列表（大图下 sm+ 会按行对齐）
 *   - **`links`**：单列链接列表
 */
const megaNavigation = [
  {type: 'link', name: 'iPhone', href: '/collections/iphone'} as const,
  {type: 'link', name: 'Samsung', href: '/collections/samsung'} as const,
  {
    type: 'link',
    name: 'Tablet and Laptop',
    href: '/collections/smartphones',
  } as const,
  {
    type: 'mega',
    name: 'E-Bike & Electric Scooters',
    columns: [
      {
        variant: 'links',
        title: 'E-Bikes & Scooters',
        links: [
          {
            name: 'E-Bike & Electric Scooters',
            href: 'collections/ebike-and-scooter',
          },
          {name: 'E Bike Accessories', href: 'collections/e-bike-accessories'},
          {
            name: 'E-BIKES AND SCOOTERS Accessories',
            href: 'collections/frontpage',
          },
        ],
      },
    ],
  } as const,
  {type: 'link', name: 'Services', href: '/collections/laptops'} as const,
  {type: 'link', name: 'Others', href: '/collections/laptops'} as const,
] as const;

type MegaNavEntry = (typeof megaNavigation)[number];

type MegaNavLinkItem = {
  readonly name: string;
  readonly href: string;
};

/** 配置里的一张大图菜单列（整栏标题 + 区内布局） */
type MegaNavColumn =
  | {
      readonly variant: 'paired';
      readonly title: string;
      readonly left: readonly MegaNavLinkItem[];
      readonly right: readonly MegaNavLinkItem[];
    }
  | {
      readonly variant: 'links';
      readonly title: string;
      readonly links: readonly MegaNavLinkItem[];
    };

type MegaCategory = {
  readonly name: string;
  readonly columns: readonly MegaNavColumn[];
};

function megaCategoryFromEntry(
  entry: Extract<MegaNavEntry, {type: 'mega'}>,
): MegaCategory {
  return {name: entry.name, columns: entry.columns};
}

export function Header({header, isLoggedIn, cart}: HeaderProps) {
  const {shop} = header;
  return (
    <div className="bg-white">
      <header className="sticky top-0 z-40 bg-white">
        <nav
          aria-label="Top"
          className="mx-auto max-w-7xl border-b border-gray-200 px-4 sm:px-6 lg:px-8"
        >
          <div className="relative pb-14 sm:pb-0">
            <div className="flex h-16 items-center justify-between">
              {/* Logo & mobile menu */}
              <div className="flex flex-1">
                <NavLink
                  prefetch="intent"
                  to="/"
                  className="font-semibold no-underline hover:no-underline"
                >
                  <span className="sr-only">{shop.name}</span>
                  <span aria-hidden>{shop.name}</span>
                </NavLink>
              </div>

              <MegaMenuPopoverGroup nav={megaNavigation} />

              <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
            </div>
          </div>
        </nav>
      </header>
    </div>
  );
}

function megaNavHref(to: string) {
  if (
    to.startsWith('#') ||
    to.startsWith('/') ||
    /^[a-z][a-z\d+.-]*:/i.test(to)
  )
    return to;
  return `/${to}`;
}

function MegaMenuPopoverGroup({nav}: {nav: readonly MegaNavEntry[]}) {
  return (
    <PopoverGroup className="absolute inset-x-0 bottom-0 sm:static sm:flex-1 sm:self-stretch">
      <div className="flex h-14 space-x-8 overflow-x-auto border-t border-gray-200 px-4 pb-px sm:h-full sm:justify-center sm:overflow-visible sm:border-t-0 sm:pb-0">
        {nav.map((segment) => {
          if (segment.type === 'mega') {
            const category = megaCategoryFromEntry(segment);
            return <MegaMenuCategory key={category.name} category={category} />;
          }
          return (
            <NavLink
              key={`${segment.name}-${megaNavHref(segment.href)}`}
              prefetch="intent"
              to={megaNavHref(segment.href)}
              className="flex shrink-0 items-center text-sm font-medium text-gray-700 no-underline hover:text-gray-800 hover:no-underline"
            >
              {segment.name}
            </NavLink>
          );
        })}
      </div>
    </PopoverGroup>
  );
}

function MegaMenuCategory({category}: {category: MegaCategory}) {
  const colCount = category.columns.length;

  return (
    <Popover className="flex">
      <div className="relative flex shrink-0">
        <PopoverButton className="group relative flex items-center justify-center text-sm font-medium whitespace-nowrap text-gray-700 transition-colors duration-200 ease-out hover:text-gray-800 data-open:text-indigo-600">
          {category.name}
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-px z-30 h-0.5 transition duration-200 ease-out [[data-headlessui-state~=open]_&]:bg-indigo-600"
          />
        </PopoverButton>
      </div>
      <PopoverPanel
        anchor="bottom"
        transition
        className="w-screen max-h-[calc(100dvh-6rem)] border-t border-gray-100 bg-white text-gray-500 shadow-lg transition [--anchor-gap:0px] data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-in sm:text-sm"
      >
        {({close}) => (
          <>
            <div
              aria-hidden
              className="absolute inset-0 top-1/2 bg-white shadow-sm"
            />
            <div className="relative bg-white">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-10 pb-12 pt-10 lg:hidden">
                  {category.columns.map((col, index) => {
                    const hid = megaColumnHeadingId(category.name, index);
                    return (
                      <section key={hid}>
                        <p id={hid} className="font-medium text-gray-900">
                          {col.title}
                        </p>
                        <div className="mt-4 border-t border-gray-200 pt-6">
                          <MegaMenuPanel
                            column={col}
                            labelledBy={hid}
                            onNavigate={close}
                          />
                        </div>
                      </section>
                    );
                  })}
                </div>

                <div
                  className="hidden lg:grid lg:gap-x-8 lg:gap-y-6 lg:pb-12 lg:pt-10"
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(colCount, 1)}, minmax(0, 1fr))`,
                    gridTemplateRows: 'auto minmax(0, min-content)',
                  }}
                >
                  {category.columns.map((col, index) => {
                    const hid = megaColumnHeadingId(category.name, index);
                    const colNum = index + 1;
                    return (
                      <Fragment key={hid}>
                        <p
                          id={hid}
                          className="font-medium text-gray-900"
                          style={{gridColumnStart: colNum, gridRowStart: 1}}
                        >
                          {col.title}
                        </p>
                        <div
                          className="mt-4 border-t border-gray-200 pt-6 lg:mt-0 lg:h-full lg:min-h-0"
                          style={{
                            gridColumnStart: colNum,
                            gridRowStart: 2,
                          }}
                        >
                          <MegaMenuPanel
                            column={col}
                            labelledBy={hid}
                            onNavigate={close}
                          />
                        </div>
                      </Fragment>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </PopoverPanel>
    </Popover>
  );
}

function megaColumnHeadingId(megaName: string, columnIndex: number) {
  return `${megaName}-mega-col-${columnIndex}`;
}

function megaColumnFlattenLinks(column: MegaNavColumn): MegaNavLinkItem[] {
  if (column.variant === 'paired') {
    return [...column.left, ...column.right];
  }
  return [...column.links];
}

function MegaMenuPanel({
  column,
  labelledBy,
  onNavigate,
}: {
  column: MegaNavColumn;
  labelledBy: string;
  onNavigate?: () => void;
}) {
  if (column.variant === 'paired') {
    return (
      <MegaMenuPairedGrid
        labelledBy={labelledBy}
        moreListLabel={`More ${column.title}`}
        left={column.left}
        right={column.right}
        onNavigate={onNavigate}
      />
    );
  }
  return (
    <ul
      aria-labelledby={labelledBy}
      className="list-none flex flex-col gap-y-1 p-0"
    >
      {column.links.map((item) => (
        <MegaMenuLink
          key={item.name}
          name={item.name}
          href={item.href}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  );
}

/** One row per menu item (same rhythm as Dress Shirts, across columns) */
const MEGA_MENU_LINK_CLASS =
  'no-underline flex min-h-10 w-full items-center text-sm leading-5 hover:text-gray-800 hover:no-underline focus-visible:outline-offset-[-2px]';

function MegaMenuPairedGrid({
  left,
  right,
  labelledBy,
  moreListLabel,
  onNavigate,
}: {
  left: readonly MegaNavLinkItem[];
  right: readonly MegaNavLinkItem[];
  labelledBy: string;
  moreListLabel: string;
  onNavigate?: () => void;
}) {
  const colA = left;
  const colB = right;
  const rows = Math.max(colA.length, colB.length);

  const linkListClasses = 'list-none flex flex-col gap-y-1 p-0';

  return (
    <>
      {/* Narrow: same order as Tailwind commerce (whole left list, then right) */}
      <div className="sm:hidden">
        <ul aria-labelledby={labelledBy} className={linkListClasses}>
          {colA.map((item) => (
            <MegaMenuLink
              key={item.name}
              name={item.name}
              href={item.href}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
        <ul
          aria-label={moreListLabel}
          className={`${linkListClasses} mt-6 border-t border-gray-200 pt-6`}
        >
          {colB.map((item) => (
            <MegaMenuLink
              key={item.name}
              name={item.name}
              href={item.href}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </div>
      {/* sm+: pairwise rows so heights line up horizontally */}
      <ul
        aria-labelledby={labelledBy}
        className={`${linkListClasses} hidden sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-1`}
      >
        {Array.from({length: rows}, (_, i) => (
          <Fragment key={`mega-clothing-row-${labelledBy}-${i}`}>
            {colA[i] ? (
              <MegaMenuLink
                name={colA[i].name}
                href={colA[i].href}
                onNavigate={onNavigate}
              />
            ) : (
              <li className="min-h-10 select-none" aria-hidden="true">
                <span className="invisible">.</span>
              </li>
            )}
            {colB[i] ? (
              <MegaMenuLink
                name={colB[i].name}
                href={colB[i].href}
                onNavigate={onNavigate}
              />
            ) : (
              <li className="min-h-10 select-none" aria-hidden="true">
                <span className="invisible">.</span>
              </li>
            )}
          </Fragment>
        ))}
      </ul>
    </>
  );
}

function MegaMenuLink({
  name,
  href,
  onNavigate,
}: {
  name: string;
  href: string;
  onNavigate?: () => void;
}) {
  return (
    <li>
      <NavLink
        prefetch="intent"
        to={megaNavHref(href)}
        className={MEGA_MENU_LINK_CLASS}
        onClick={() => {
          onNavigate?.();
        }}
      >
        {name}
      </NavLink>
    </li>
  );
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: {
  menu: HeaderProps['header']['menu'];
  viewport: 'desktop' | 'mobile';
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}) {
  const {close} = useAside();

  if (viewport === 'desktop') {
    return null;
  }

  return (
    <nav className="flex flex-col gap-2 pb-8" role="navigation">
      <NavLink
        end
        onClick={close}
        prefetch="intent"
        to="/"
        className="rounded-md px-2 py-2 text-sm font-medium text-gray-900 no-underline hover:bg-gray-50 hover:no-underline"
      >
        Home
      </NavLink>
      <div className="border-t border-gray-100 pt-2">
        <p className="px-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
          Shop
        </p>
        {megaNavigation.map((segment) => {
          if (segment.type === 'mega') {
            const category = megaCategoryFromEntry(segment);
            return (
              <MobileMegaCategorySections
                key={category.name}
                category={category}
                onNavigate={close}
              />
            );
          }
          return (
            <NavLink
              key={`${segment.name}-${megaNavHref(segment.href)}`}
              prefetch="intent"
              to={megaNavHref(segment.href)}
              onClick={close}
              className="block rounded-md px-2 py-2 text-sm font-medium text-gray-700 no-underline hover:bg-gray-50 hover:text-gray-900 hover:no-underline"
            >
              {segment.name}
            </NavLink>
          );
        })}
      </div>
      {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
        if (!item.url) return null;
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        return (
          <NavLink
            key={item.id}
            end
            onClick={close}
            prefetch="intent"
            to={url}
            className="block rounded-md px-2 py-2 text-sm font-medium text-gray-700 no-underline hover:bg-gray-50 hover:text-gray-900 hover:no-underline"
          >
            {item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}

function MobileMegaCategorySections({
  category,
  onNavigate,
}: {
  category: MegaCategory;
  onNavigate: () => void;
}) {
  const baseId = useId();
  const panelId = `${baseId}-panel`;

  return (
    <Disclosure as="div" className="mt-1 rounded-md hover:bg-gray-50">
      <DisclosureButton className="flex w-full cursor-pointer items-center justify-between px-2 py-2 text-left text-sm font-medium text-gray-900 hover:text-gray-800">
        {category.name}
        <span aria-hidden className="text-gray-400">
          +
        </span>
      </DisclosureButton>
      <DisclosurePanel id={panelId} className="space-y-4 px-2 pb-2">
        {category.columns.map((col, columnIndex) => (
          <div key={megaColumnHeadingId(category.name, columnIndex)}>
            <p className="text-xs font-medium text-gray-500">{col.title}</p>
            <ul className="mt-2 space-y-1">
              {megaColumnFlattenLinks(col).map((item) => (
                <li
                  key={`${category.name}-${col.title}-${item.name}-${megaNavHref(item.href)}`}
                >
                  <NavLink
                    prefetch="intent"
                    to={megaNavHref(item.href)}
                    onClick={onNavigate}
                    className="block rounded py-1 text-sm text-gray-600 no-underline hover:text-gray-900 hover:no-underline"
                  >
                    {item.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </DisclosurePanel>
    </Disclosure>
  );
}

/** Shared hit-area + alignment for icon actions in the header rail */
const HEADER_ICON_BTN =
  'no-underline inline-flex size-10 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-50 hover:text-gray-700 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900/20';

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
      <HeaderMenuMobileToggle />
      <SearchToggle />
      <AccountToggle isLoggedIn={isLoggedIn} />
      <CartToggle cart={cart} />
    </div>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      type="button"
      aria-label="Open menu"
      className={`header-menu-mobile-toggle reset ${HEADER_ICON_BTN} text-gray-600`}
      onClick={() => open('mobile')}
    >
      <span className="text-lg leading-none">☰</span>
    </button>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button
      type="button"
      className={HEADER_ICON_BTN}
      aria-label="Search"
      onClick={() => open('search')}
    >
      <MagnifyingGlassIcon aria-hidden className="size-6" />
    </button>
  );
}

function AccountToggle({isLoggedIn}: Pick<HeaderProps, 'isLoggedIn'>) {
  return (
    <NavLink
      prefetch="intent"
      to="https://shopify.com/87090987282/account/"
      className={HEADER_ICON_BTN}
    >
      <UserIcon aria-hidden className="size-6" />
      <Suspense fallback={<span className="sr-only">Account</span>}>
        <Await
          resolve={isLoggedIn}
          errorElement={<span className="sr-only">Account</span>}
        >
          {(loggedIn) => (
            <span className="sr-only">{loggedIn ? 'Account' : 'Sign in'}</span>
          )}
        </Await>
      </Suspense>
    </NavLink>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      className="group inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-md px-2.5 text-gray-500 no-underline hover:bg-gray-50 hover:text-gray-700 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900/20"
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: typeof window !== 'undefined' ? window.location.href || '' : '',
        } as CartViewPayload);
      }}
    >
      <ShoppingBagIcon aria-hidden className="size-6 shrink-0" />
      <span className="min-w-[1ch] text-center text-sm font-medium tabular-nums leading-none">
        {count}
      </span>
      <span className="sr-only">{`Items in cart: ${count}, view bag`}</span>
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/199655587896',
  items: [
    {
      id: 'gid://shopify/MenuItem/461609500728',
      resourceId: null,
      tags: [],
      title: 'Collections',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609533496',
      resourceId: null,
      tags: [],
      title: 'Blog',
      type: 'HTTP',
      url: '/blogs/journal',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609566264',
      resourceId: null,
      tags: [],
      title: 'Policies',
      type: 'HTTP',
      url: '/policies',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609599032',
      resourceId: 'gid://shopify/Page/92591030328',
      tags: [],
      title: 'About',
      type: 'PAGE',
      url: '/pages/about',
      items: [],
    },
  ],
};
