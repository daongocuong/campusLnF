import { useState, type ReactNode } from "react";
import {
  CalendarClock,
  Loader2,
  MapPin,
  MessageCircle,
  PackageSearch,
  Tag,
} from "lucide-react";
import { Link } from "react-router-dom";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { MODERATION_STATUS_LABELS } from "@/constants/displayLabels";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useOpenItemConversation } from "@/features/conversations/hooks/useOpenItemConversation";
import { canMessageItem } from "@/features/conversations/utils/chatRules";
import { CategoryBadge } from "@/features/items/components/CategoryBadge";
import { ItemImageFrame } from "@/features/items/components/ItemImageFrame";
import { ItemStatusBadge } from "@/features/items/components/ItemStatusBadge";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import type {
  ItemImage,
  ItemResponse,
  ItemSearchResponse,
} from "@/features/items/types/item.types";
import { ReportItemDialog } from "@/features/reports/components/ReportItemDialog";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime, formatRelativeTime } from "@/utils/format";

type ItemPostCardItem = ItemSearchResponse | ItemResponse;

interface ItemPostCardProps {
  actions?: ReactNode;
  item: ItemPostCardItem;
}

function getPrimaryImage(item: ItemPostCardItem): ItemImage | undefined {
  if (!("images" in item) || item.images.length === 0) {
    return undefined;
  }

  return item.images.find((image) => image.primaryImage) ?? item.images[0];
}

function getImageCount(item: ItemPostCardItem) {
  if ("images" in item) {
    return item.images.length;
  }

  return item.primaryImageUrl ? 1 : 0;
}

export function ItemPostCard({ actions, item }: ItemPostCardProps) {
  const { user } = useAuth();
  const openConversationMutation = useOpenItemConversation();
  const [messageError, setMessageError] = useState("");
  const image = getPrimaryImage(item);
  const imageCount = getImageCount(item);
  const authorName = item.author?.fullName ?? "Người dùng Campus";
  const isOwnItem = item.author?.id === user?.id;
  const canStartConversation = canMessageItem({
    authorId: item.author?.id,
    currentUserId: user?.id,
    moderationStatus: item.moderationStatus,
    status: item.status,
  });

  async function openConversation() {
    setMessageError("");

    try {
      await openConversationMutation.mutateAsync(item.id);
    } catch (error) {
      setMessageError(getApiErrorMessage(error));
    }
  }

  return (
    <article aria-labelledby={`item-${item.id}-title`}>
      <Card className="overflow-hidden">
        <CardHeader className="space-y-3">
          <div className="flex items-start gap-3">
            <UserAvatar imageUrl={item.author?.avatarUrl ?? undefined} name={authorName} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground">
                {authorName}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatRelativeTime(item.createdAt)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <PostTypeBadge type={item.postType} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <ItemStatusBadge status={item.status} />
              <CategoryBadge category={item.category} />
              <span className="text-xs text-muted-foreground">
                {MODERATION_STATUS_LABELS[item.moderationStatus]}
              </span>
            </div>
            <h2
              className="text-lg font-semibold leading-6 text-foreground"
              id={`item-${item.id}-title`}
            >
              {item.title}
            </h2>
            <p className="line-clamp-4 text-sm leading-6 text-muted-foreground">
              {item.publicDescription}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <ItemImageFrame
            alt={image?.originalName ?? item.title}
            image={image}
            imageUrl={image ? undefined : item.primaryImageUrl}
            remainingCount={Math.max(0, imageCount - 1)}
          />

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex min-w-0 gap-2 rounded-lg bg-secondary/50 p-3">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 text-primary"
              />
              <div className="min-w-0">
                <dt className="font-medium text-foreground">Vị trí</dt>
                <dd className="break-words text-muted-foreground">
                  {item.location || "Chưa có thông tin"}
                </dd>
              </div>
            </div>
            <div className="flex min-w-0 gap-2 rounded-lg bg-secondary/50 p-3">
              <CalendarClock
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 text-primary"
              />
              <div className="min-w-0">
                <dt className="font-medium text-foreground">Thời gian</dt>
                <dd className="break-words text-muted-foreground">
                  {formatDateTime(item.eventTime)}
                </dd>
              </div>
            </div>
            <div className="flex min-w-0 gap-2 rounded-lg bg-secondary/50 p-3 sm:col-span-2">
              <Tag
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 text-primary"
              />
              <div className="min-w-0">
                <dt className="font-medium text-foreground">Danh mục</dt>
                <dd className="break-words text-muted-foreground">
                  {item.category?.name ?? "Chưa có thông tin"}
                </dd>
              </div>
            </div>
          </dl>
        </CardContent>

        <CardFooter className="border-t bg-card p-2">
          {actions ?? (
            <div className="w-full space-y-2">
              <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/items/${item.id}`}>
                    <PackageSearch aria-hidden="true" className="h-4 w-4" />
                    <span className="hidden sm:inline">Xem chi tiết</span>
                    <span className="sm:hidden">Chi tiết</span>
                  </Link>
                </Button>
                {!isOwnItem ? (
                  <Button
                    disabled={
                      !canStartConversation ||
                      openConversationMutation.isPending
                    }
                    onClick={() => void openConversation()}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    {openConversationMutation.isPending ? (
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin"
                      />
                    ) : (
                      <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    )}
                    <span>Nhắn tin</span>
                  </Button>
                ) : null}
                {!isOwnItem ? (
                  <ReportItemDialog itemId={item.id} itemTitle={item.title} />
                ) : null}
              </div>
              {messageError ? (
                <p className="px-2 text-sm text-destructive" role="alert">
                  {messageError}
                </p>
              ) : null}
            </div>
          )}
        </CardFooter>
      </Card>
    </article>
  );
}
