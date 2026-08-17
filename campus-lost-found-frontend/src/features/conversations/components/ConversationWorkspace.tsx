import { RefreshCw } from "lucide-react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { ConversationList } from "@/features/conversations/components/ConversationList";
import { ConversationThread } from "@/features/conversations/components/ConversationThread";
import { useConversations } from "@/features/conversations/hooks/useConversations";
import type { ConversationResponse } from "@/features/conversations/types/conversation.types";
import { cn } from "@/utils/cn";
import { getApiErrorMessage } from "@/utils/apiError";

interface ConversationWorkspaceProps {
  selectedConversationId?: number;
}

function flattenConversations(pages: Array<{ content: ConversationResponse[] }>) {
  const seen = new Set<number>();
  return pages
    .flatMap((page) => page.content)
    .filter((conversation) => {
      if (seen.has(conversation.id)) {
        return false;
      }

      seen.add(conversation.id);
      return true;
    });
}

export function ConversationWorkspace({
  selectedConversationId,
}: ConversationWorkspaceProps) {
  const conversationsQuery = useConversations();
  const conversations = flattenConversations(conversationsQuery.data?.pages ?? []);
  const selectedConversation =
    conversations.find((conversation) => conversation.id === selectedConversationId)
    ?? null;
  const hasSelectedConversation = Boolean(selectedConversationId);

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        description="Tin nhắn được cập nhật định kỳ; tính năng thời gian thực sẽ được bổ sung sau."
        title="Tin nhắn"
      />

      <div className="grid gap-4 md:h-[calc(100vh-9.5rem)] md:min-h-[560px] md:grid-cols-[320px_minmax(0,1fr)]">
        <div
          className={cn(
            "min-h-0",
            hasSelectedConversation ? "hidden md:block" : "block",
          )}
        >
          {conversationsQuery.isError ? (
            <ErrorState
              action={
                <Button
                  onClick={() => void conversationsQuery.refetch()}
                  type="button"
                  variant="outline"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  Thử lại
                </Button>
              }
              message={getApiErrorMessage(conversationsQuery.error)}
              title="Không thể tải hội thoại"
            />
          ) : (
            <ConversationList
              conversations={conversations}
              hasNextPage={Boolean(conversationsQuery.hasNextPage)}
              isFetchingNextPage={conversationsQuery.isFetchingNextPage}
              isLoading={conversationsQuery.isPending}
              onFetchNextPage={() => void conversationsQuery.fetchNextPage()}
              selectedConversationId={selectedConversationId}
            />
          )}
        </div>

        <div
          className={cn(
            "min-w-0",
            hasSelectedConversation ? "block" : "hidden md:block",
          )}
        >
          <ConversationThread
            conversation={selectedConversation}
            selectedConversationId={selectedConversationId}
          />
        </div>
      </div>
    </PageContainer>
  );
}
