import {useMemo} from 'react';
import {Image} from '@shopify/hydrogen';
import type {
  ProductFragment,
  ProductVariantFragment,
} from 'storefrontapi.generated';

type ImageNode = NonNullable<
  NonNullable<ProductFragment['images']>['nodes']
>[number];

function cls(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

function orderedGalleryImages(
  images: ImageNode[],
  variantImage?: ProductVariantFragment['image'] | null,
): Array<ImageNode | NonNullable<typeof variantImage>> {
  const nodes = [...images];
  const v = variantImage;
  if (!v?.id) return nodes;
  const match = nodes.find((n) => n.id === v.id);
  if (match) {
    return [match, ...nodes.filter((n) => n.id !== v.id)];
  }
  return [v, ...nodes];
}

export function ProductGallery({
  images,
  variantImage,
}: {
  images: ImageNode[];
  variantImage?: ProductVariantFragment['image'] | null;
}) {
  const ordered = useMemo(
    () => orderedGalleryImages(images, variantImage),
    [images, variantImage],
  );

  if (!ordered.length) {
    return (
      <div
        className="aspect-square w-full rounded-lg border border-gray-300 bg-gray-200 lg:min-h-[28rem]"
        aria-hidden
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:grid-rows-3 lg:gap-8">
      {ordered.map((img, index) => {
        const primary = index === 0;
        return (
          <div
            key={img.id}
            className={cls(
              primary ? 'lg:col-span-2 lg:row-span-2' : 'hidden lg:block',
              'overflow-hidden rounded-lg border border-gray-300 bg-gray-100',
            )}
          >
            <Image
              alt={img.altText ?? ''}
              className="size-full object-cover"
              data={img}
              sizes={
                primary
                  ? '(min-width: 1024px) 55vw, 100vw'
                  : '(min-width: 1024px) 25vw, 0px'
              }
            />
          </div>
        );
      })}
    </div>
  );
}
