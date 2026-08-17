import type {
  ItemStatus,
  ModerationStatus,
} from "@/features/items/types/item.types";
import type { ConversationResponse } from "@/features/conversations/types/conversation.types";

export function isItemOpenForConversation(
  status: ItemStatus,
  moderationStatus: ModerationStatus,
) {
  return status === "ACTIVE" && moderationStatus === "VISIBLE";
}

export function canMessageItem({
  authorId,
  currentUserId,
  moderationStatus,
  status,
}: {
  authorId?: number | null;
  currentUserId?: number | null;
  status: ItemStatus;
  moderationStatus: ModerationStatus;
}) {
  return (
    Boolean(currentUserId) &&
    authorId !== currentUserId &&
    isItemOpenForConversation(status, moderationStatus)
  );
}

export function canSendInConversation(conversation: ConversationResponse | null) {
  if (!conversation) {
    return false;
  }

  return (
    conversation.status === "ACTIVE" &&
    isItemOpenForConversation(
      conversation.item.status,
      conversation.item.moderationStatus,
    )
  );
}
