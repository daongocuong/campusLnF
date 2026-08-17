import type {
  ItemStatus,
  ModerationStatus,
  PostType,
} from "@/features/items/types/item.types";

export type ConversationStatus = "ACTIVE" | "CLOSED" | "BLOCKED";

export interface ConversationItem {
  id: number;
  title: string;
  postType: PostType;
  status: ItemStatus;
  moderationStatus: ModerationStatus;
  thumbnailUrl: string | null;
}

export interface ConversationUser {
  id: number;
  fullName: string;
}

export interface ConversationLastMessage {
  content: string;
  senderId: number;
}

export interface ConversationResponse {
  id: number;
  status: ConversationStatus;
  item: ConversationItem;
  otherUser: ConversationUser | null;
  otherParticipant: ConversationUser | null;
  lastMessage: ConversationLastMessage | null;
  lastMessageAt: string | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MessageResponse {
  id: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  sender: ConversationUser | null;
  content: string;
  createdAt: string;
  readAt: string | null;
  mine: boolean;
}

export interface StartConversationRequest {
  itemId: number;
}

export interface SendMessageRequest {
  content: string;
}

export interface UnreadConversationCountResponse {
  unreadCount: number;
}
