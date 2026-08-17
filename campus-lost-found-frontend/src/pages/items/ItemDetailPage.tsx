import {
  ArrowLeft,
  CalendarClock,
  Clock3,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Palette,
  RefreshCw,
  Tag,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SkeletonCard } from "@/components/feedback/SkeletonCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useOpenItemConversation } from "@/features/conversations/hooks/useOpenItemConversation";
import { canMessageItem } from "@/features/conversations/utils/chatRules";
import { ItemDetailGallery } from "@/features/items/components/ItemDetailGallery";
import { ItemStatusBadge } from "@/features/items/components/ItemStatusBadge";
import { ModerationStatusBadge } from "@/features/items/components/ModerationStatusBadge";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import { useItemDetail } from "@/features/items/hooks/useItemDetail";
import { ReportItemDialog } from "@/features/reports/components/ReportItemDialog";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime, formatRelativeTime } from "@/utils/format";

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Tag;
  label: string;
  value: string | null | undefined;
}) {
  if (!value) {
    return null;
  }

  return (
    <div className="flex gap-3 rounded-md border bg-card p-3">
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 text-primary" />
      <div className="min-w-0">
        <dt className="text-sm font-medium text-foreground">{label}</dt>
        <dd className="break-words text-sm leading-6 text-muted-foreground">
          {value}
        </dd>
      </div>
    </div>
  );
}

export function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const openConversationMutation = useOpenItemConversation();
  const [messageError, setMessageError] = useState("");
  const isValidId = Boolean(id && /^\d+$/.test(id));
  const { data: item, error, isError, isPending, refetch } = useItemDetail(
    isValidId ? id : undefined,
  );
  const isOwnItem = item?.author?.id === user?.id;
  const showMessageAction = Boolean(item && !isOwnItem);
  const canStartConversation = item
    ? canMessageItem({
        authorId: item.author?.id,
        currentUserId: user?.id,
        moderationStatus: item.moderationStatus,
        status: item.status,
      })
    : false;

  function goBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate("/");
  }

  async function openConversation() {
    if (!item) {
      return;
    }

    setMessageError("");

    try {
      await openConversationMutation.mutateAsync(item.id);
    } catch (error) {
      setMessageError(getApiErrorMessage(error));
    }
  }

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-2">
            {showMessageAction ? (
              <Button
                disabled={
                  !canStartConversation || openConversationMutation.isPending
                }
                onClick={() => void openConversation()}
                type="button"
              >
                {openConversationMutation.isPending ? (
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                ) : (
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                )}
                Nhắn cho người đăng
              </Button>
            ) : null}
            {item && !isOwnItem ? (
              <ReportItemDialog itemId={item.id} itemTitle={item.title} />
            ) : null}
            <Button onClick={goBack} type="button" variant="outline">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Quay lại
            </Button>
          </div>
        }
        description="Thông tin chi tiết bài đăng thất lạc."
        title="Chi tiết bài đăng"
      />

      {messageError ? (
        <ErrorState message={messageError} title="Không thể mở tin nhắn" />
      ) : null}

      {!isValidId ? (
        <ErrorState
          message="Mã bài đăng không hợp lệ."
          title="Không thể tải bài đăng"
        />
      ) : null}

      {isPending && isValidId ? (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : null}

      {isError ? (
        <ErrorState
          action={
            <Button onClick={() => void refetch()} type="button" variant="outline">
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Thử lại
            </Button>
          }
          message={getApiErrorMessage(error)}
          title="Không thể tải bài đăng"
        />
      ) : null}

      {item ? (
        <article className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <PostTypeBadge type={item.postType} />
                <ItemStatusBadge status={item.status} />
                {item.moderationStatus !== "VISIBLE" ? (
                  <ModerationStatusBadge status={item.moderationStatus} />
                ) : null}
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-semibold leading-tight">
                  {item.title}
                </h1>
                <div className="flex items-center gap-3">
                  <UserAvatar
                    imageUrl={item.author?.avatarUrl ?? undefined}
                    name={item.author?.fullName ?? "Người dùng Campus"}
                  />
                  <div>
                    <p className="font-semibold text-foreground">
                      {item.author?.fullName ?? "Người dùng Campus"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Đăng {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              <ItemDetailGallery images={item.images} title={item.title} />

              <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                {item.publicDescription}
              </p>
            </CardContent>
          </Card>

          <dl className="grid gap-3 sm:grid-cols-2">
            <DetailRow
              icon={Tag}
              label="Danh mục"
              value={item.category?.name}
            />
            <DetailRow
              icon={MapPin}
              label={item.postType === "LOST" ? "Nơi làm mất" : "Nơi nhặt được"}
              value={item.location}
            />
            <DetailRow
              icon={CalendarClock}
              label="Thời gian xảy ra"
              value={formatDateTime(item.eventTime)}
            />
            <DetailRow
              icon={Clock3}
              label="Ngày đăng"
              value={formatDateTime(item.createdAt)}
            />
            <DetailRow icon={Tag} label="Thương hiệu" value={item.brand} />
            <DetailRow icon={Palette} label="Màu sắc" value={item.color} />
            <DetailRow
              icon={Lock}
              label="Đặc điểm riêng để xác minh"
              value={item.privateIdentifyingFeatures}
            />
          </dl>
        </article>
      ) : null}
    </PageContainer>
  );
}
