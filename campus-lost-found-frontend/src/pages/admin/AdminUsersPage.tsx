import { RefreshCw, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminUserRow } from "@/features/admin/components/AdminUserRow";
import { useAdminUsers } from "@/features/admin/hooks/useAdminUsers";
import {
  accountStatusOptions,
  roleOptions,
} from "@/features/admin/utils/adminLabels";
import type { AccountStatus, Role } from "@/features/auth/types/auth.types";
import { getApiErrorMessage } from "@/utils/apiError";

const pageSize = 20;

export function AdminUsersPage() {
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [role, setRole] = useState<Role | "ALL">("ALL");
  const [accountStatus, setAccountStatus] = useState<AccountStatus | "ALL">(
    "ALL",
  );
  const [page, setPage] = useState(0);

  const query = useAdminUsers({
    accountStatus: accountStatus === "ALL" ? undefined : accountStatus,
    keyword: keyword || undefined,
    page,
    role: role === "ALL" ? undefined : role,
    size: pageSize,
  });

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setKeyword(keywordInput.trim());
    setPage(0);
  }

  function resetFilters() {
    setKeywordInput("");
    setKeyword("");
    setRole("ALL");
    setAccountStatus("ALL");
    setPage(0);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-lg border bg-card p-4 shadow-card">
        <form
          className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_220px_auto]"
          onSubmit={submitSearch}
        >
          <label className="space-y-1 text-sm font-medium">
            Tìm người dùng
            <Input
              onChange={(event) => setKeywordInput(event.target.value)}
              placeholder="Email, tên hoặc mã campus"
              value={keywordInput}
            />
          </label>
          <label className="space-y-1 text-sm font-medium">
            Vai trò
            <select
              className="h-10 rounded-md border bg-card px-3 text-sm"
              onChange={(event) => {
                setRole(event.target.value as Role | "ALL");
                setPage(0);
              }}
              value={role}
            >
              <option value="ALL">Tất cả vai trò</option>
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-medium">
            Trạng thái tài khoản
            <select
              className="h-10 rounded-md border bg-card px-3 text-sm"
              onChange={(event) => {
                setAccountStatus(event.target.value as AccountStatus | "ALL");
                setPage(0);
              }}
              value={accountStatus}
            >
              <option value="ALL">Tất cả trạng thái</option>
              {accountStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <Button type="submit">
              <Search aria-hidden="true" className="h-4 w-4" />
              Tìm kiếm
            </Button>
            <Button onClick={resetFilters} type="button" variant="outline">
              Đặt lại
            </Button>
          </div>
        </form>
      </section>

      {query.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="h-20 rounded-md border bg-card" key={index} />
          ))}
        </div>
      ) : null}

      {query.isError ? (
        <ErrorState
          action={
            <Button onClick={() => void query.refetch()} type="button" variant="outline">
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Thử lại
            </Button>
          }
          message={getApiErrorMessage(query.error)}
        />
      ) : null}

      {!query.isLoading &&
      !query.isError &&
      query.data?.content.length === 0 ? (
        <EmptyState
          description="Không có tài khoản nào khớp với bộ lọc đã chọn."
          title="Không có người dùng"
        />
      ) : null}

      {query.data?.content.length ? (
        <section className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            {query.data.totalElements} người dùng - trang {query.data.page + 1} /{" "}
            {Math.max(query.data.totalPages, 1)}
          </p>
          <div className="overflow-x-auto rounded-lg border bg-card shadow-card">
            <table className="w-full min-w-[860px] text-left">
              <thead className="border-b bg-secondary text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Người dùng</th>
                  <th className="p-3">Vai trò</th>
                  <th className="p-3">Trạng thái</th>
                  <th className="p-3">Đăng nhập gần nhất</th>
                  <th className="p-3">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {query.data.content.map((user) => (
                  <AdminUserRow key={user.id} user={user} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center gap-2">
            <Button
              disabled={query.data.first || query.isFetching}
              onClick={() => setPage((current) => Math.max(current - 1, 0))}
              type="button"
              variant="outline"
            >
              Trước
            </Button>
            <Button
              disabled={query.data.last || query.isFetching}
              onClick={() => setPage((current) => current + 1)}
              type="button"
              variant="outline"
            >
              Sau
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
