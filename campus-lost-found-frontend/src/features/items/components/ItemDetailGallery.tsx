import { useState } from "react";
import { ItemImageFrame } from "@/features/items/components/ItemImageFrame";
import type { ItemImage } from "@/features/items/types/item.types";
import { resolveAssetUrl } from "@/features/items/utils/assetUrl";
import { cn } from "@/utils/cn";

interface ItemDetailGalleryProps {
  images: ItemImage[];
  title: string;
}

export function ItemDetailGallery({ images, title }: ItemDetailGalleryProps) {
  const [selectedImageId, setSelectedImageId] = useState<number | null>(
    images.find((image) => image.primaryImage)?.id ?? images[0]?.id ?? null,
  );
  const selectedImage =
    images.find((image) => image.id === selectedImageId) ?? images[0];

  return (
    <section className="space-y-3">
      <ItemImageFrame
        alt={selectedImage?.originalName ?? title}
        image={selectedImage}
        remainingCount={0}
      />

      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {images.map((image) => {
            const imageUrl = resolveAssetUrl(image.url);

            return (
              <button
                className={cn(
                  "aspect-square overflow-hidden rounded-md border bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  image.id === selectedImage?.id && "border-primary ring-2 ring-ring",
                )}
                key={image.id}
                onClick={() => setSelectedImageId(image.id)}
                type="button"
              >
                {imageUrl ? (
                  <img
                    alt={image.originalName ?? title}
                    className="h-full w-full object-cover"
                    src={imageUrl}
                  />
                ) : (
                  <span className="sr-only">Ảnh không có URL</span>
                )}
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
