import { useParams } from "react-router-dom";
import { ConversationWorkspace } from "@/features/conversations/components/ConversationWorkspace";

function parseConversationId(value: string | undefined) {
  if (!value || !/^\d+$/.test(value)) {
    return undefined;
  }

  return Number(value);
}

export function ConversationDetailPage() {
  const { conversationId } = useParams();

  return (
    <ConversationWorkspace
      selectedConversationId={parseConversationId(conversationId)}
    />
  );
}
