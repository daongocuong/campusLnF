import {
  CalendarClock,
  Eye,
  Loader2,
  MapPin,
  MessageCircle,
  Palette,
  Sparkles,
  Tag,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useOpenItemConversation } from "@/features/conversations/hooks/useOpenItemConversation";
import { canMessageItem } from "@/features/conversations/utils/chatRules";
import { ItemImageFrame } from "@/features/items/components/ItemImageFrame";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import { MatchScoreBadge } from "@/features/matching/components/MatchScoreBadge";
import type {
  ItemMatchResponse,
  MatchScoreBreakdown,
} from "@/features/matching/types/matching.types";
import {
  getMatchScoreClassName,
  normalizeMatchScore,
} from "@/features/matching/utils/matchScore";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/format";

interface MatchCardProps {
  match: ItemMatchResponse;
}

const breakdownLabels: Array<{
  key: keyof MatchScoreBreakdown;
  label: string;
}> = [
  { key: "categoryScore", label: "Danh mục" },
  { key: "colorScore", label: "Màu sắc" },
  { key: "locationScore", label: "Địa điểm" },
  { key: "timeScore", label: "Thời gian" },
  { key: "textScore", label: "Mô tả" },
];

export function MatchCard({ match }: MatchCardProps) {
  const { user } = useAuth();
  const openConversationMutation = useOpenItemConversation();
  const [messageError, setMessageError] = useState("");
  const score = normalizeMatchScore(match.matchScore);
  const authorName = match.author?.fullName ?? "Người dùng Campus";
  const isOwnItem = match.author?.id === user?.id;
  const canStartConversation = canMessageItem({
    authorId: match.author?.id,
    currentUserId: user?.id,
    moderationStatus: match.moderationStatus,
    status: match.status,
  });

  async function openConversation() {
    setMessageError("");

    try {
      await openConversationMutation.mutateAsync(match.itemId);
    } catch (error) {
      setMessageError(getApiErrorMessage(error));
    }
  }

  return (
    <article aria-labelledby={`match-${match.itemId}-title`}>
      <Card className="overflow-hidden">
        <CardHeader className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-semibold text-primary">
                <Sparkles aria-hidden="true" className="h-5 w-5" />
                <span>Điểm phù hợp</span>
              </div>
              <MatchScoreBadge score={score} />
              <PostTypeBadge type={match.postType} />
            </div>
            <div
              aria-label={`Mức độ phù hợp ${score} phần trăm`}
              className="h-2 overflow-hidden rounded-full bg-secondary"
              role="img"
            >
              <div
                className={cn("h-full rounded-full", getMatchScoreClassName(score))}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          <div className="flex items-start gap-3">
            <UserAvatar
              imageUrl={match.author?.avatarUrl ?? undefined}
              name={authorName}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground">
                {authorName}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDateTime(match.eventTime)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2
              className="text-lg font-semibold leading-6 text-foreground"
              id={`match-${match.itemId}-title`}
            >
              {match.title}
            </h2>
            <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
              {match.publicDescription}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <ItemImageFrame alt={match.title} imageUrl={match.primaryImageUrl} />

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex gap-2">
              <Tag aria-hidden="true" className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <dt className="font-medium text-foreground">Danh mục</dt>
                <dd className="text-muted-foreground">
                  {match.category?.name ?? "Chưa có thông tin"}
                </dd>
              </div>
            </div>
            <div className="flex gap-2">
              <Palette aria-hidden="true" className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <dt className="font-medium text-foreground">Màu sắc</dt>
                <dd className="text-muted-foreground">
                  {match.color ?? "Chưa có thông tin"}
                </dd>
              </div>
            </div>
            <div className="flex gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <dt className="font-medium text-foreground">Địa điểm</dt>
                <dd className="break-words text-muted-foreground">
                  {match.location || "Chưa có thông tin"}
                </dd>
              </div>
            </div>
            <div className="flex gap-2">
              <CalendarClock
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 text-primary"
              />
              <div>
                <dt className="font-medium text-foreground">Thời gian</dt>
                <dd className="text-muted-foreground">
                  {formatDateTime(match.eventTime)}
                </dd>
              </div>
            </div>
          </dl>

          {match.scoreBreakdown ? (
          <details className="rounded-lg border bg-secondary/50 p-3">
            <summary className="cursor-pointer text-sm font-semibold text-foreground">
              Vì sao phù hợp?
            </summary>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Hệ thống so sánh các đặc điểm công khai như danh mục, màu sắc,
              địa điểm, thời gian và mô tả.
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              {breakdownLabels.map((item) => (
                <div className="flex items-center justify-between gap-3" key={item.key}>
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="font-semibold text-foreground">
                    +{match.scoreBreakdown[item.key]}
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 border-t pt-2">
                <dt className="font-semibold text-foreground">Tổng</dt>
                <dd className="font-semibold text-primary">{score}%</dd>
              </div>
            </dl>
          </details>
          ) : null}
        </CardContent>

        <CardFooter className="border-t bg-card p-2">
          <div className="w-full space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button asChild size="sm" variant="ghost">
                <Link to={`/items/${match.itemId}`}>
                  <Eye aria-hidden="true" className="h-4 w-4" />
                  Xem bài
                </Link>
              </Button>
              {!isOwnItem ? (
                <Button
                  disabled={
                    !canStartConversation || openConversationMutation.isPending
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
                  Nhắn tin
                </Button>
              ) : null}
            </div>
            {messageError ? (
              <p className="px-2 text-sm text-destructive" role="alert">
                {messageError}
              </p>
            ) : null}
          </div>
        </CardFooter>
      </Card>
    </article>
  );
}
