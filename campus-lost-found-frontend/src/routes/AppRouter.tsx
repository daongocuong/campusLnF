import { createBrowserRouter } from "react-router-dom";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { MainLayout } from "@/layouts/MainLayout";
import { StaffLayout } from "@/layouts/StaffLayout";
import { AdminAuditLogsPage } from "@/pages/admin/AdminAuditLogsPage";
import { AdminCategoriesPage } from "@/pages/admin/AdminCategoriesPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminUniversitiesPage } from "@/pages/admin/AdminUniversitiesPage";
import { AdminUsersPage } from "@/pages/admin/AdminUsersPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { ForbiddenPage } from "@/pages/ForbiddenPage";
import { HomePage } from "@/pages/HomePage";
import { MatchesPage } from "@/pages/MatchesPage";
import { ConversationDetailPage } from "@/pages/messages/ConversationDetailPage";
import { MessagesPage } from "@/pages/messages/MessagesPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { NotificationsPage } from "@/pages/NotificationsPage";
import { MyReportsPage } from "@/pages/reports/MyReportsPage";
import { CreateItemPage } from "@/pages/items/CreateItemPage";
import { EditItemPage } from "@/pages/items/EditItemPage";
import { ItemDetailPage } from "@/pages/items/ItemDetailPage";
import { MyPostsPage } from "@/pages/items/MyPostsPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { SearchPage } from "@/pages/SearchPage";
import { StaffDashboardPage } from "@/pages/staff/StaffDashboardPage";
import { StaffModerationPage } from "@/pages/staff/StaffModerationPage";
import { StaffReportsPage } from "@/pages/staff/StaffReportsPage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { PublicOnlyRoute } from "@/routes/PublicOnlyRoute";
import { RoleGuard } from "@/routes/RoleGuard";

export const appRouter = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: "/login",
            element: <LoginPage />,
          },
          {
            path: "/register",
            element: <RegisterPage />,
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <MainLayout />,
        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: "search",
            element: <SearchPage />,
          },
          {
            path: "items/new",
            element: <CreateItemPage />,
          },
          {
            path: "items/:id/edit",
            element: <EditItemPage />,
          },
          {
            path: "items/:id",
            element: <ItemDetailPage />,
          },
          {
            path: "my-posts",
            element: <MyPostsPage />,
          },
          {
            path: "matches",
            element: <MatchesPage />,
          },
          {
            path: "messages",
            element: <MessagesPage />,
          },
          {
            path: "messages/:conversationId",
            element: <ConversationDetailPage />,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
          },
          {
            path: "reports",
            element: <MyReportsPage />,
          },
          {
            path: "profile",
            element: <ProfilePage />,
          },
        ],
      },
    ],
  },
  {
    element: <RoleGuard allowedRoles={["STAFF", "ADMIN"]} />,
    children: [
      {
        path: "/staff",
        element: <StaffLayout />,
        children: [
          {
            index: true,
            element: <StaffDashboardPage />,
          },
          {
            path: "moderation",
            element: <StaffModerationPage />,
          },
          {
            path: "reports",
            element: <StaffReportsPage />,
          },
        ],
      },
    ],
  },
  {
    element: <RoleGuard allowedRoles={["ADMIN"]} />,
    children: [
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <AdminDashboardPage />,
          },
          {
            path: "users",
            element: <AdminUsersPage />,
          },
          {
            path: "categories",
            element: <AdminCategoriesPage />,
          },
          {
            path: "universities",
            element: <AdminUniversitiesPage />,
          },
          {
            path: "moderation",
            element: <StaffModerationPage scope="admin" />,
          },
          {
            path: "audit-logs",
            element: <AdminAuditLogsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "/403",
    element: (
      <ProtectedRoute>
        <ForbiddenPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
