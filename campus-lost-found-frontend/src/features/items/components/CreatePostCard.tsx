import { HandHeart, SearchX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function CreatePostCard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <UserAvatar name={user?.fullName} />
          <button
            className="min-h-11 flex-1 rounded-full bg-secondary px-4 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => navigate("/items/new")}
            type="button"
          >
            Bạn bị mất đồ hay vừa nhặt được đồ?
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t pt-3">
          <Button
            onClick={() => navigate("/items/new?type=LOST")}
            type="button"
            variant="lost"
          >
            <SearchX aria-hidden="true" className="h-4 w-4" />
            Tôi bị mất đồ
          </Button>
          <Button
            onClick={() => navigate("/items/new?type=FOUND")}
            type="button"
            variant="found"
          >
            <HandHeart aria-hidden="true" className="h-4 w-4" />
            Tôi nhặt được đồ
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
