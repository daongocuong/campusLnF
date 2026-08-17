import {
  Bell,
  ClipboardCheck,
  FileWarning,
  Home,
  MessageCircle,
  PlusSquare,
  ScrollText,
  Search,
  ShieldCheck,
  School,
  Sparkles,
  Tags,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavigationItem {
  icon: LucideIcon;
  label: string;
  path: string;
  end?: boolean;
}

export const headerNavItems: NavigationItem[] = [
  { icon: Home, label: "Trang chủ", path: "/", end: true },
  { icon: Search, label: "Tìm kiếm", path: "/search" },
  { icon: PlusSquare, label: "Đăng bài", path: "/items/new" },
];

export const mainNavItems: NavigationItem[] = [
  { icon: Home, label: "Trang chủ", path: "/", end: true },
  { icon: Search, label: "Tìm đồ", path: "/search" },
  { icon: ClipboardCheck, label: "Bài đăng của tôi", path: "/my-posts" },
  { icon: Sparkles, label: "Gợi ý phù hợp", path: "/matches" },
  { icon: MessageCircle, label: "Tin nhắn", path: "/messages" },
  { icon: Bell, label: "Thông báo", path: "/notifications" },
  { icon: FileWarning, label: "Báo cáo của tôi", path: "/reports" },
];

export const mobileNavItems: NavigationItem[] = [
  { icon: Home, label: "Trang chủ", path: "/", end: true },
  { icon: Search, label: "Tìm kiếm", path: "/search" },
  { icon: PlusSquare, label: "Đăng bài", path: "/items/new" },
  { icon: MessageCircle, label: "Tin nhắn", path: "/messages" },
  { icon: UserRound, label: "Hồ sơ", path: "/profile" },
];

export const staffNavItems: NavigationItem[] = [
  { icon: ShieldCheck, label: "Tổng quan", path: "/staff", end: true },
  { icon: ClipboardCheck, label: "Kiểm duyệt bài", path: "/staff/moderation" },
  { icon: FileWarning, label: "Báo cáo", path: "/staff/reports" },
];

export const adminNavItems: NavigationItem[] = [
  { icon: ClipboardCheck, label: "Ki\u1ec3m duy\u1ec7t b\u00e0i", path: "/admin/moderation" },
  { icon: ShieldCheck, label: "Tổng quan", path: "/admin", end: true },
  { icon: Users, label: "Người dùng", path: "/admin/users" },
  { icon: Tags, label: "Danh mục", path: "/admin/categories" },
  { icon: School, label: "Trường đại học", path: "/admin/universities" },
  { icon: ScrollText, label: "Nhật ký hệ thống", path: "/admin/audit-logs" },
];
