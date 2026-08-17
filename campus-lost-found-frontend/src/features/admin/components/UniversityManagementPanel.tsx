import {
  Loader2,
  Pencil,
  Plus,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  useAdminUniversities,
  useCreateAdminUniversity,
  useDeleteAdminUniversity,
  useUpdateAdminUniversity,
} from "@/features/admin/hooks/useAdminUniversities";
import type {
  CreateUniversityRequest,
  AdminUniversityResponse,
  UpdateUniversityRequest,
} from "@/features/admin/types/admin.types";
import { getApiErrorMessage } from "@/utils/apiError";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function cleanOptional(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function promptValue(label: string, currentValue: string | null) {
  const nextValue = window.prompt(label, currentValue ?? "");
  if (nextValue === null) {
    return null;
  }

  return nextValue.trim();
}

export function UniversityManagementPanel() {
  const universitiesQuery = useAdminUniversities();
  const createMutation = useCreateAdminUniversity();
  const updateMutation = useUpdateAdminUniversity();
  const deleteMutation = useDeleteAdminUniversity();
  const [form, setForm] = useState({
    name: "",
    slug: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteCandidate, setDeleteCandidate] =
    useState<AdminUniversityResponse | null>(null);

  async function createUniversity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const request: CreateUniversityRequest = {
      name: form.name.trim(),
      slug: cleanOptional(form.slug),
    };

    if (!request.name) {
      setErrorMessage("Vui lòng nhập tên trường đại học.");
      return;
    }

    if (request.slug && !slugPattern.test(request.slug)) {
      setErrorMessage("Slug chỉ được dùng chữ thường, số và dấu gạch ngang.");
      return;
    }

    setErrorMessage("");
    try {
      await createMutation.mutateAsync(request);
      setForm({ name: "", slug: "" });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function updateUniversity(university: AdminUniversityResponse) {
    const name = promptValue("Tên trường mới", university.name);
    if (!name) {
      return;
    }

    const slug = promptValue("Slug trường mới", university.slug);
    if (slug === null) {
      return;
    }

    const request: UpdateUniversityRequest = {
      name,
      slug: cleanOptional(slug),
    };

    if (request.slug && !slugPattern.test(request.slug)) {
      setErrorMessage("Slug chỉ được dùng chữ thường, số và dấu gạch ngang.");
      return;
    }

    setErrorMessage("");
    try {
      await updateMutation.mutateAsync({
        universityId: university.id,
        request,
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function toggleUniversity(university: AdminUniversityResponse) {
    const nextActive = !university.active;
    if (
      !window.confirm(
        nextActive
          ? "Kích hoạt trường này?"
          : "Tắt trường này? Người dùng sẽ không còn thấy trường trong danh sách công khai.",
      )
    ) {
      return;
    }

    setErrorMessage("");
    try {
      await updateMutation.mutateAsync({
        universityId: university.id,
        request: { active: nextActive },
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function softDeleteUniversity() {
    if (!deleteCandidate) {
      return;
    }

    setErrorMessage("");
    try {
      await deleteMutation.mutateAsync(deleteCandidate.id);
      setDeleteCandidate(null);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;
  const universities = universitiesQuery.data ?? [];

  return (
    <>
    <div className="grid w-full gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Thêm trường đại học</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={(event) => void createUniversity(event)}>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="university-name">
                Tên trường
              </label>
              <Input
                id="university-name"
                maxLength={150}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                value={form.name}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="university-slug">
                Slug
              </label>
              <Input
                id="university-slug"
                maxLength={180}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                placeholder="dai-hoc-thuy-loi"
                value={form.slug}
              />
            </div>
            {errorMessage ? (
              <p className="text-sm text-destructive" role="alert">
                {errorMessage}
              </p>
            ) : null}
            <Button disabled={isPending} type="submit">
              {createMutation.isPending ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Plus aria-hidden="true" className="h-4 w-4" />
              )}
              Thêm trường
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Danh sách trường đại học</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {universitiesQuery.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div className="h-16 rounded-md bg-secondary" key={index} />
              ))}
            </div>
          ) : null}

          {universitiesQuery.isError ? (
            <ErrorState
              action={
                <Button
                  onClick={() => void universitiesQuery.refetch()}
                  type="button"
                  variant="outline"
                >
                  Thử lại
                </Button>
              }
              message={getApiErrorMessage(universitiesQuery.error)}
            />
          ) : null}

          {!universitiesQuery.isLoading &&
          !universitiesQuery.isError &&
          universities.length === 0 ? (
            <EmptyState
              description="Chưa có trường đại học nào."
              title="Chưa có trường đại học"
            />
          ) : null}

          {universities.map((university) => (
            <div
              className="grid min-w-0 gap-3 rounded-md border p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
              key={university.id}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex min-w-0 flex-wrap items-start gap-2">
                  <p className="min-w-0 font-semibold leading-6 [overflow-wrap:anywhere]">
                    {university.name}
                  </p>
                  <Badge
                    className="w-max max-w-full shrink-0 whitespace-nowrap"
                    variant={university.active ? "active" : "closed"}
                  >
                    {university.active ? "Đang hoạt động" : "Tạm tắt"}
                  </Badge>
                </div>
                <p className="min-w-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                  {university.slug}
                </p>
              </div>
              <div className="flex min-w-0 flex-wrap gap-2 sm:justify-end">
                <Button
                  className="min-w-20"
                  disabled={isPending}
                  onClick={() => void updateUniversity(university)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  Sửa
                </Button>
                <Button
                  className="min-w-20"
                  disabled={isPending}
                  onClick={() => void toggleUniversity(university)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {university.active ? (
                    <ToggleRight aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <ToggleLeft aria-hidden="true" className="h-4 w-4" />
                  )}
                  {university.active ? "Tắt" : "Bật"}
                </Button>
                <Button
                  className="min-w-20"
                  disabled={isPending}
                  onClick={() => setDeleteCandidate(university)}
                  size="sm"
                  type="button"
                  variant="destructive"
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                  Xóa
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
      <ConfirmDialog
        confirmLabel="Xóa trường"
        description={
          deleteCandidate
            ? `Xóa trường "${deleteCandidate.name}"? Bài đăng cũ vẫn giữ tham chiếu, trường sẽ chuyển sang tạm tắt.`
            : "Xóa trường này?"
        }
        destructive
        isConfirming={deleteMutation.isPending}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={() => void softDeleteUniversity()}
        open={deleteCandidate !== null}
        title="Xác nhận xóa trường"
      />
    </>
  );
}
