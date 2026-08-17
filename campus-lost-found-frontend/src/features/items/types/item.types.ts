export type PostType = "LOST" | "FOUND";

export type ItemStatus = "ACTIVE" | "RESOLVED" | "EXPIRED" | "CLOSED" | "DELETED";

export type ModerationStatus = "PENDING" | "VISIBLE" | "HIDDEN";

export interface CategorySummary {
  id: number;
  name: string;
  slug: string;
}

export interface UniversitySummary {
  id: number;
  name: string;
  slug: string;
}

export interface ItemAuthor {
  id: number;
  fullName: string;
  avatarUrl: string | null;
}

export interface ItemImage {
  id: number;
  url: string;
  contentType: string | null;
  fileSize: number | null;
  originalName: string | null;
  sortOrder: number;
  primaryImage: boolean;
  createdAt: string;
}

export interface ItemSearchResponse {
  id: number;
  postType: PostType;
  title: string;
  category: CategorySummary | null;
  color: string | null;
  brand: string | null;
  publicDescription: string;
  eventTime: string;
  university: UniversitySummary | null;
  customUniversityName: string | null;
  universityName: string | null;
  locationDetail: string;
  location: string;
  status: ItemStatus;
  moderationStatus: ModerationStatus;
  author: ItemAuthor | null;
  primaryImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ItemResponse extends ItemSearchResponse {
  privateIdentifyingFeatures: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  images: ItemImage[];
  resolvedAt: string | null;
  closedAt: string | null;
}

export interface FeedItemsParams {
  page?: number;
  size?: number;
  sort?: string;
  postType?: PostType;
  status?: ItemStatus;
}

export interface MyItemsParams extends FeedItemsParams {}

export interface CreateItemRequest {
  postType: PostType;
  title: string;
  categoryId: number;
  color?: string | null;
  brand?: string | null;
  publicDescription: string;
  privateIdentifyingFeatures?: string | null;
  eventTime: string;
  universityId: number | null;
  customUniversityName?: string | null;
  locationDetail: string;
}

export interface UpdateItemRequest {
  title?: string;
  categoryId?: number;
  color?: string | null;
  brand?: string | null;
  publicDescription?: string;
  privateIdentifyingFeatures?: string | null;
  eventTime?: string;
  universityId?: number | null;
  customUniversityName?: string | null;
  locationDetail?: string;
}

export interface CategoryResponse {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  iconUrl: string | null;
  sortOrder: number | null;
  active: boolean;
}

export interface UniversityResponse {
  id: number;
  name: string;
  slug: string;
  active: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}
