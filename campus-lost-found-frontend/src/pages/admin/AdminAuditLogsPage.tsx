import { RefreshCw, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuditLogs } from "@/features/admin/hooks/useAuditLogs";
import type { AuditAction } from "@/features/admin/types/admin.types";
import {
  auditActionOptions,
  getAuditActionOptionLabel,
} from "@/features/admin/utils/adminLabels";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime } from "@/utils/format";

const pageSize = 20;
const entityTypeLabels: Record<string, string> = {
  CATEGORY: "Danh mục",
  CONVERSATION: "Hội thoại",
  ITEM: "Bài đăng",
  REPORT: "Báo cáo",
  USER: "Người dùng",
};

function getEntityTypeLabel(entityType: string | null) {
  return entityType ? entityTypeLabels[entityType] ?? entityType : "Đối tượng";
}

export function AdminAuditLogsPage() {
  const [actorIdInput, setActorIdInput] = useState("");
  const [entityTypeInput, setEntityTypeInput] = useState("");
  const [actorId, setActorId] = useState<number | undefined>();
  const [entityType, setEntityType] = useState("");
  const [action, setAction] = useState<AuditAction | "ALL">("ALL");
  const [page, setPage] = useState(0);

  const query = useAuditLogs({
    action: action === "ALL" ? undefined : action,
    actorId,
    entityType: entityType || undefined,
    page,
    size: pageSize,
  });

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedActorId = Number(actorIdInput);
    setActorId(
      actorIdInput.trim() && Number.isFinite(parsedActorId)
        ? parsedActorId
        : undefined,
    );
    setEntityType(entityTypeInput.trim());
    setPage(0);
  }

  function resetFilters() {
    setActorIdInput("");
    setEntityTypeInput("");
    setActorId(undefined);
    setEntityType("");
    setAction("ALL");
    setPage(0);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-lg border bg-card p-4 shadow-card">
        <form
          className="grid gap-3 lg:grid-cols-[160px_220px_220px_auto]"
          onSubmit={submitFilters}
        >
          <label className="space-y-1 text-sm font-medium">
            ID người thực hiện
            <Input
              inputMode="numeric"
              onChange={(event) => setActorIdInput(event.target.value)}
              value={actorIdInput}
            />
          </label>
          <label className="space-y-1 text-sm font-medium">
            Hành động
            <select
              className="h-10 rounded-md border bg-card px-3 text-sm"
              onChange={(event) => {
                setAction(event.target.value as AuditAction | "ALL");
                setPage(0);
              }}
              value={action}
            >
              <option value="ALL">Tất cả hành động</option>
              {auditActionOptions.map((option) => (
                <option key={option} value={option}>
                  {getAuditActionOptionLabel(option)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-medium">
            Loại đối tượng
            <Input
              onChange={(event) => setEntityTypeInput(event.target.value)}
              placeholder="Ví dụ: ITEM, REPORT, USER"
              value={entityTypeInput}
            />
          </label>
          <div className="flex items-end gap-2">
            <Button type="submit">
              <Search aria-hidden="true" className="h-4 w-4" />
              Lọc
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
            <div className="h-16 rounded-md border bg-card" key={index} />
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
          description="Không có nhật ký nào khớp với bộ lọc đã chọn."
          title="Không có nhật ký hệ thống"
        />
      ) : null}

      {query.data?.content.length ? (
        <section className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            {query.data.totalElements} nhật ký - trang {query.data.page + 1} /{" "}
            {Math.max(query.data.totalPages, 1)}
          </p>
          <div className="space-y-2">
            {query.data.content.map((log) => (
              <article
                className="rounded-lg border bg-card p-4 shadow-card"
                key={log.id}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="font-semibold">
                      {getAuditActionOptionLabel(log.action)}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {log.actorEmail ?? "Hệ thống"} - {formatDateTime(log.createdAt)}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {getEntityTypeLabel(log.entityType)} #{log.entityId ?? "-"}
                  </p>
                </div>
                {log.description ? (
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                    {log.description}
                  </p>
                ) : null}
              </article>
            ))}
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
