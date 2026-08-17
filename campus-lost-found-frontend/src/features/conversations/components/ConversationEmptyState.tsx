import { MessageCircle, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/button";

export function ConversationEmptyState() {
  return (
    <EmptyState
      action={
        <Button asChild variant="outline">
          <Link to="/search">
            <Search aria-hidden="true" className="h-4 w-4" />
            Tìm đồ
          </Link>
        </Button>
      }
      description="Khi bạn tìm thấy một bài đăng có thể liên quan, hãy nhắn tin cho người đăng để trao đổi."
      icon={MessageCircle}
      title="Chưa có cuộc trò chuyện nào"
    />
  );
}
