import { ImageIcon, ImageOff } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { ItemImage } from "@/features/items/types/item.types";
import { resolveAssetUrl } from "@/features/items/utils/assetUrl";
import { cn } from "@/utils/cn";

interface ItemImageFrameProps {
  alt: string;
  className?: string;
  image?: ItemImage;
  imageUrl?: string | null;
  remainingCount?: number;
}

export function ItemImageFrame({
  alt,
  className,
  image,
  imageUrl: imageUrlProp,
  remainingCount = 0,
}: ItemImageFrameProps) {
  const [hasError, setHasError] = useState(false);
  const imageUrl = resolveAssetUrl(image?.url ?? imageUrlProp);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl]);

  if (imageUrl && !hasError) {
    return (
      <div className={cn("relative overflow-hidden rounded-lg border bg-secondary", className)}>
        <img
          alt={alt}
          className="aspect-[16/10] w-full object-cover"
          onError={() => setHasError(true)}
          src={imageUrl}
        />
        {remainingCount > 0 ? (
          <Badge className="absolute bottom-3 right-3 shadow-card" variant="secondary">
            +{remainingCount} ảnh
          </Badge>
        ) : null}
      </div>
    );
  }

  return (
    <div
      aria-label={hasError ? "Ảnh không tải được" : "Bài đăng chưa có ảnh"}
      className={cn(
        "grid aspect-[16/10] w-full place-items-center rounded-lg border bg-secondary",
        className,
      )}
      role="img"
    >
      <div className="flex flex-col items-center gap-2 text-muted-foreground">
        {hasError ? (
          <ImageOff aria-hidden="true" className="h-10 w-10" />
        ) : (
          <ImageIcon aria-hidden="true" className="h-10 w-10" />
        )}
        <span className="text-sm font-medium">
          {hasError ? "Không tải được ảnh" : "Chưa có ảnh"}
        </span>
      </div>
    </div>
  );
}
