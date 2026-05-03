import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

const paginationLinkClassName =
  'inline-flex items-center justify-center gap-1.5 rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-900 no-underline shadow-sm transition-colors hover:border-gray-400 hover:bg-gray-50';

const sectionClass =
  'rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6';
/** Same as section cards, with extra left inset for the product hits block. */
const sectionClassProducts =
  'rounded-xl border border-gray-200 bg-white py-5 pr-5 pl-7 shadow-sm sm:py-6 sm:pr-6 sm:pl-10';
const sectionTitleClass = 'text-base font-semibold text-gray-900';
const linkRowClass =
  'block rounded-lg px-3 py-2.5 text-sm text-gray-700 no-underline transition hover:bg-gray-50 hover:text-indigo-600';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <section className={sectionClass} aria-labelledby="search-articles-heading">
      <h2 id="search-articles-heading" className={sectionTitleClass}>
        Articles
      </h2>
      <ul className="mt-4 divide-y divide-gray-100">
        {articles.nodes.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <li key={article.id}>
              <Link prefetch="intent" to={articleUrl} className={linkRowClass}>
                {article.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <section className={sectionClass} aria-labelledby="search-pages-heading">
      <h2 id="search-pages-heading" className={sectionTitleClass}>
        Pages
      </h2>
      <ul className="mt-4 divide-y divide-gray-100">
        {pages.nodes.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <li key={page.id}>
              <Link prefetch="intent" to={pageUrl} className={linkRowClass}>
                {page.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <section
      className={sectionClassProducts}
      aria-labelledby="search-results-heading"
    >
      <h2 id="search-results-heading" className={sectionTitleClass}>
        Search results
      </h2>
      <Pagination connection={products}>
        {({
          nodes,
          isLoading,
          NextLink,
          PreviousLink,
          hasPreviousPage,
          hasNextPage,
        }) => {
          const itemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const price = product?.selectedOrFirstAvailableVariant?.price;
            const image = product?.selectedOrFirstAvailableVariant?.image;

            return (
              <li key={product.id}>
                <Link
                  prefetch="intent"
                  to={productUrl}
                  className="flex gap-4 rounded-lg border border-gray-100 p-3 no-underline transition hover:border-gray-200 hover:bg-gray-50/80"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-100">
                    {image ? (
                      <Image
                        alt={product.title}
                        className="size-full object-cover"
                        data={image}
                        width={80}
                        height={80}
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900">{product.title}</p>
                    {price ? (
                      <p className="mt-1 text-sm text-gray-600">
                        <Money data={price} />
                      </p>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          });

          return (
            <div className="mt-4">
              {hasPreviousPage ? (
                <div className="mb-6 flex justify-center">
                  <PreviousLink className={paginationLinkClassName}>
                    {isLoading ? (
                      'Loading…'
                    ) : (
                      <span>
                        <span aria-hidden="true">↑</span> Load previous
                      </span>
                    )}
                  </PreviousLink>
                </div>
              ) : null}
              <ul className="space-y-3">{itemsMarkup}</ul>
              {hasNextPage ? (
                <div className="mt-6 flex justify-center">
                  <NextLink className={paginationLinkClassName}>
                    {isLoading ? (
                      'Loading…'
                    ) : (
                      <span>
                        Load more <span aria-hidden="true">↓</span>
                      </span>
                    )}
                  </NextLink>
                </div>
              ) : null}
            </div>
          );
        }}
      </Pagination>
    </section>
  );
}

function SearchResultsEmpty({term}: {term?: string}) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center shadow-sm">
      <p className="text-base text-gray-700">
        No results yet. Try a different keyword or check spelling.
      </p>
      {term?.trim() ? (
        <p className="mt-3 text-sm text-gray-500">
          Searched for{' '}
          <q className="font-medium text-gray-700">{term}</q>
        </p>
      ) : (
        <p className="mt-3 text-sm text-gray-500">
          Enter a search term above to get started.
        </p>
      )}
    </div>
  );
}
