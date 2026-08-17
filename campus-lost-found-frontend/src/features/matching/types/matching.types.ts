import type {
  CategorySummary,
  ItemAuthor,
  ItemStatus,
  ModerationStatus,
  PostType,
  UniversitySummary,
} from "@/features/items/types/item.types";

export interface MatchScoreBreakdown {
  categoryScore: number;
  colorScore: number;
  locationScore: number;
  timeScore: number;
  textScore: number;
}

export interface ItemMatchResponse {
  itemId: number;
  title: string;
  postType: PostType;
  status: ItemStatus;
  moderationStatus: ModerationStatus;
  category: CategorySummary | null;
  publicDescription: string;
  color: string | null;
  brand: string | null;
  eventTime: string;
  university: UniversitySummary | null;
  customUniversityName: string | null;
  universityName: string | null;
  locationDetail: string;
  location: string;
  author: ItemAuthor | null;
  primaryImageUrl: string | null;
  matchScore: number;
  scoreBreakdown: MatchScoreBreakdown;
}
