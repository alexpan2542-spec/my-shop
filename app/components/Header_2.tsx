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

type MegaCategory = (typeof megaNavigation.categories)[number];

const megaNavigation = {
  categories: [
    {
      name: 'Women',
      clothing: [
        [
          {name: 'Tops', href: '#'},
          {name: 'Dresses', href: '#'},
          {name: 'Pants', href: '#'},
          {name: 'Denim', href: '#'},
          {name: 'Sweaters', href: '#'},
          {name: 'T-Shirts', href: '#'},
        ],
        [
          {name: 'Jackets', href: '#'},
          {name: 'Activewear', href: '#'},
          {name: 'Shorts', href: '#'},
          {name: 'Swimwear', href: '#'},
          {name: 'Browse All', href: '#'},
        ],
      ],
      accessories: [
        {name: 'Shoes', href: '#'},
        {name: 'Jewelry', href: '#'},
        {name: 'Handbags', href: '#'},
        {name: 'Socks', href: '#'},
        {name: 'Hats', href: '#'},
        {name: 'Browse All', href: '#'},
      ],
      categories: [
        {name: 'New Arrivals', href: '#'},
        {name: 'Sale', href: '#'},
        {name: 'Basic Tees', href: '#'},
        {name: 'Artwork Tees', href: '#'},
      ],
    },
    {
      name: 'Men',
      clothing: [
        [
          {name: 'Dress Shirts', href: '#'},
          {name: 'Pants', href: '#'},
          {name: 'Jackets', href: '#'},
          {name: 'T-Shirts', href: '#'},
          {name: 'Jeans', href: '#'},
          {name: 'Hoodies', href: '#'},
        ],
        [
          {name: 'Vests', href: '#'},
          {name: 'Kilts', href: '#'},
          {name: 'Outdoors', href: '#'},
          {name: 'Capes', href: '#'},
          {name: 'Browse All', href: '#'},
        ],
      ],
      accessories: [
        {name: 'Watches', href: '#'},
        {name: 'Boots', href: '#'},
        {name: 'Fanny Packs', href: '#'},
        {name: 'Sunglasses', href: '#'},
        {name: 'Browse All', href: '#'},
      ],
      categories: [
        {name: 'Just Added', href: '#'},
        {name: 'Clearance', href: '#'},
        {name: 'Graphic Tees', href: '#'},
      ],
    },
  ],
  pages: [
    {name: 'Company', href: '#'},
    {name: 'Stores', href: '#'},
  ],
} as const;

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
                <NavLink prefetch="intent" to="/" className="font-semibold">
                  <span className="sr-only">{shop.name}</span>
                  <span aria-hidden>{shop.name}</span>
                </NavLink>
              </div>

              <MegaMenuPopoverGroup
                categories={megaNavigation.categories}
                pages={megaNavigation.pages}
              />

              <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
            </div>
          </div>
        </nav>
      </header>
    </div>
  );
}

function MegaMenuPopoverGroup({
  categories,
  pages,
}: {
  categories: readonly MegaCategory[];
  pages: readonly {name: string; href: string}[];
}) {
  return (
    <PopoverGroup className="absolute inset-x-0 bottom-0 sm:static sm:flex-1 sm:self-stretch">
      <div className="flex h-14 space-x-8 overflow-x-auto border-t border-gray-200 px-4 pb-px sm:h-full sm:justify-center sm:overflow-visible sm:border-t-0 sm:pb-0">
        {categories.map((category) => (
          <MegaMenuCategory key={category.name} category={category} />
        ))}
        {pages.map((page) => (
          <NavLink
            key={page.name}
            prefetch="intent"
            to={page.href}
            className="flex shrink-0 items-center text-sm font-medium text-gray-700 hover:text-gray-800"
          >
            {page.name}
          </NavLink>
        ))}
      </div>
    </PopoverGroup>
  );
}

function MegaMenuCategory({category}: {category: MegaCategory}) {
  const clothingId = `${category.name}-clothing-heading`;
  const accessoriesId = `${category.name}-accessories-heading`;
  const categoriesHeadingId = `${category.name}-categories-heading`;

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
        <div
          aria-hidden
          className="absolute inset-0 top-1/2 bg-white shadow-sm"
        />
        <div className="relative bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* lg: explicit row 1 = titles, row 2 = panels so divider lines align; panels stretch to equal height */}
            <div className="grid grid-cols-1 pt-10 pb-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-6">
              <p
                id={clothingId}
                className="font-medium text-gray-900 lg:col-span-1 lg:row-start-1"
              >
                Clothing
              </p>
              <div className="mt-4 mb-10 border-t border-gray-200 pt-6 lg:col-start-1 lg:row-start-2 lg:mb-0 lg:mt-0 lg:h-full lg:min-h-0">
                <MegaMenuClothingGrid
                  clothing={category.clothing}
                  labelledBy={clothingId}
                />
              </div>
              <p
                id={accessoriesId}
                className="font-medium text-gray-900 lg:col-start-2 lg:row-start-1"
              >
                Accessories
              </p>
              <ul
                aria-labelledby={accessoriesId}
                className="mt-4 mb-10 flex flex-col gap-y-1 border-t border-gray-200 pt-6 lg:col-start-2 lg:row-start-2 lg:mb-0 lg:mt-0 lg:h-full"
              >
                {category.accessories.map((item) => (
                  <MegaMenuLink key={item.name} {...item} />
                ))}
              </ul>
              <p
                id={categoriesHeadingId}
                className="font-medium text-gray-900 lg:col-start-3 lg:row-start-1"
              >
                Categories
              </p>
              <ul
                aria-labelledby={categoriesHeadingId}
                className="mt-4 flex flex-col gap-y-1 border-t border-gray-200 pt-6 lg:col-start-3 lg:row-start-2 lg:mt-0 lg:h-full"
              >
                {category.categories.map((item) => (
                  <MegaMenuLink key={item.name} {...item} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </PopoverPanel>
    </Popover>
  );
}

/** One row per menu item (same rhythm as Dress Shirts, across columns) */
const MEGA_MENU_LINK_CLASS =
  'flex min-h-10 w-full items-center text-sm leading-5 hover:text-gray-800 focus-visible:outline-offset-[-2px]';

function MegaMenuClothingGrid({
  clothing,
  labelledBy,
}: {
  clothing: MegaCategory['clothing'];
  labelledBy: string;
}) {
  const [colA, colB] = clothing;
  const rows = Math.max(colA.length, colB.length);

  const linkListClasses = 'list-none flex flex-col gap-y-1 p-0';

  return (
    <>
      {/* Narrow: same order as Tailwind commerce (whole left list, then right) */}
      <div className="sm:hidden">
        <ul aria-labelledby={labelledBy} className={linkListClasses}>
          {colA.map((item) => (
            <MegaMenuLink key={item.name} name={item.name} href={item.href} />
          ))}
        </ul>
        <ul
          aria-label="More clothing"
          className={`${linkListClasses} mt-6 border-t border-gray-200 pt-6`}
        >
          {colB.map((item) => (
            <MegaMenuLink key={item.name} name={item.name} href={item.href} />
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
              <MegaMenuLink name={colA[i].name} href={colA[i].href} />
            ) : (
              <li className="min-h-10 select-none" aria-hidden="true">
                <span className="invisible">.</span>
              </li>
            )}
            {colB[i] ? (
              <MegaMenuLink name={colB[i].name} href={colB[i].href} />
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

function MegaMenuLink({name, href}: {name: string; href: string}) {
  return (
    <li>
      <NavLink prefetch="intent" to={href} className={MEGA_MENU_LINK_CLASS}>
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
        className="rounded-md px-2 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
      >
        Home
      </NavLink>
      <div className="border-t border-gray-100 pt-2">
        <p className="px-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
          Shop
        </p>
        {megaNavigation.categories.map((category) => (
          <MobileMegaCategorySections
            key={category.name}
            category={category}
            onNavigate={close}
          />
        ))}
      </div>
      <div className="border-t border-gray-100 pt-2">
        {megaNavigation.pages.map((page) => (
          <NavLink
            key={page.name}
            prefetch="intent"
            to={page.href}
            onClick={close}
            className="block rounded-md px-2 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
          >
            {page.name}
          </NavLink>
        ))}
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
            className="block rounded-md px-2 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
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
        <div>
          <p className="text-xs font-medium text-gray-500">Clothing</p>
          <ul className="mt-2 space-y-1">
            {[...category.clothing[0], ...category.clothing[1]].map((item) => (
              <li key={`${category.name}-c-${item.name}`}>
                <NavLink
                  prefetch="intent"
                  to={item.href}
                  onClick={onNavigate}
                  className="block rounded py-1 text-sm text-gray-600 hover:text-gray-900"
                >
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">Accessories</p>
          <ul className="mt-2 space-y-1">
            {category.accessories.map((item) => (
              <li key={`${category.name}-a-${item.name}`}>
                <NavLink
                  prefetch="intent"
                  to={item.href}
                  onClick={onNavigate}
                  className="block rounded py-1 text-sm text-gray-600 hover:text-gray-900"
                >
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">Categories</p>
          <ul className="mt-2 space-y-1">
            {category.categories.map((item) => (
              <li key={`${category.name}-cat-${item.name}`}>
                <NavLink
                  prefetch="intent"
                  to={item.href}
                  onClick={onNavigate}
                  className="block rounded py-1 text-sm text-gray-600 hover:text-gray-900"
                >
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </DisclosurePanel>
    </Disclosure>
  );
}

/** Shared hit-area + alignment for icon actions in the header rail */
const HEADER_ICON_BTN =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-50 hover:text-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900/20';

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

function AccountToggle({
  isLoggedIn,
}: Pick<HeaderProps, 'isLoggedIn'>) {
  return (
    <NavLink prefetch="intent" to="/account" className={HEADER_ICON_BTN}>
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
      className="group inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-md px-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900/20"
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
