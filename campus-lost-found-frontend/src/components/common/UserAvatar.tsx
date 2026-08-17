import { UserRound } from "lucide-react";
import { cn } from "@/utils/cn";

interface UserAvatarProps {
  name?: string;
  imageUrl?: string;
  className?: string;
}

function getInitials(name?: string) {
  if (!name?.trim()) {
    return "";
  }

  const parts = name.trim().split(/\s+/);
  const selectedParts =
    parts.length > 1 ? [parts[0], parts[parts.length - 1]] : [parts[0]];

  return selectedParts
    .map((part) => Array.from(part)[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserAvatar({ name, imageUrl, className }: UserAvatarProps) {
  const initials = getInitials(name);

  if (imageUrl) {
    return (
      <img
        alt={name ? `Ảnh đại diện của ${name}` : "Ảnh đại diện người dùng"}
        className={cn(
          "h-10 w-10 rounded-full border bg-muted object-cover",
          className,
        )}
        src={imageUrl}
      />
    );
  }

  return (
    <span
      aria-label={name ? `Ảnh đại diện của ${name}` : "Ảnh đại diện người dùng"}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-full border bg-accent text-sm font-semibold text-accent-foreground",
        className,
      )}
      role="img"
    >
      {initials || <UserRound aria-hidden="true" className="h-5 w-5" />}
    </span>
  );
}
