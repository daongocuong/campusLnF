import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  getMatchScoreClassName,
  normalizeMatchScore,
} from "@/features/matching/utils/matchScore";
import { cn } from "@/utils/cn";

interface MatchScoreBadgeProps {
  score: number;
  className?: string;
}

export function MatchScoreBadge({ className, score }: MatchScoreBadgeProps) {
  const normalizedScore = normalizeMatchScore(score);

  return (
    <Badge
      aria-label={`Điểm phù hợp ${normalizedScore} phần trăm`}
      className={cn(
        "border-transparent px-3 py-1 text-sm",
        getMatchScoreClassName(normalizedScore),
        className,
      )}
    >
      <Sparkles aria-hidden="true" className="h-4 w-4" />
      {normalizedScore}%
    </Badge>
  );
}
