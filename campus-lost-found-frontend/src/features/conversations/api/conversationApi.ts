import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type { PageResponse } from "@/types/api";
import type {
  ConversationResponse,
  MessageResponse,
  SendMessageRequest,
  StartConversationRequest,
  UnreadConversationCountResponse,
} from "@/features/conversations/types/conversation.types";

interface PageParams {
  page?: number;
  size?: number;
}

export function startConversation(request: StartConversationRequest) {
  return unwrapApiResponse<ConversationResponse>(
    axiosClient.post(endpoints.conversations.start, request),
  );
}

export function startConversationByItem(itemId: number | string) {
  return unwrapApiResponse<ConversationResponse>(
    axiosClient.post(endpoints.items.startConversation(itemId)),
  );
}

export function getConversations(params: PageParams = {}) {
  return unwrapApiResponse<PageResponse<ConversationResponse>>(
    axiosClient.get(endpoints.conversations.list, {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}

export function getMessages(
  conversationId: number | string,
  params: PageParams = {},
) {
  return unwrapApiResponse<PageResponse<MessageResponse>>(
    axiosClient.get(endpoints.conversations.messages(conversationId), {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}

export function sendMessage(
  conversationId: number | string,
  request: SendMessageRequest,
) {
  return unwrapApiResponse<MessageResponse>(
    axiosClient.post(endpoints.conversations.sendMessage(conversationId), request),
  );
}

export async function markConversationRead(conversationId: number | string) {
  await axiosClient.patch(endpoints.conversations.markRead(conversationId));
}

export function getUnreadCount() {
  return unwrapApiResponse<UnreadConversationCountResponse>(
    axiosClient.get(endpoints.conversations.unreadCount),
  );
}
