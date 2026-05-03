import * as React from 'react';
import {Pagination} from '@shopify/hydrogen';

const paginationLinkClassName =
  'inline-flex items-center justify-center gap-1.5 rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-900 no-underline shadow-sm transition-colors hover:border-gray-400 hover:bg-gray-50';

/**
 * <PaginatedResourceSection> encapsulates the previous and next pagination behaviors throughout your application.
 */
export function PaginatedResourceSection<NodesType>({
  connection,
  children,
  ariaLabel,
  resourcesClassName,
}: {
  connection: React.ComponentProps<typeof Pagination<NodesType>>['connection'];
  children: React.FunctionComponent<{node: NodesType; index: number}>;
  ariaLabel?: string;
  resourcesClassName?: string;
}) {
  return (
    <Pagination connection={connection}>
      {({
        nodes,
        isLoading,
        PreviousLink,
        NextLink,
        hasPreviousPage,
        hasNextPage,
      }) => {
        const resourcesMarkup = nodes.map((node, index) =>
          children({node, index}),
        );

        return (
          <div>
            {hasPreviousPage ? (
              <div className="mb-10 flex justify-center">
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
            {resourcesClassName ? (
              <div
                aria-label={ariaLabel}
                className={resourcesClassName}
                role={ariaLabel ? 'region' : undefined}
              >
                {resourcesMarkup}
              </div>
            ) : (
              resourcesMarkup
            )}
            {hasNextPage ? (
              <div className="mt-10 flex justify-center">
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
  );
}
