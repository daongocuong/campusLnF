import { AlertTriangle, ArrowLeft, ExternalLink, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SkeletonCard } from "@/components/feedback/SkeletonCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { ItemForm } from "@/features/items/components/ItemForm";
import type { SelectedImageFile } from "@/features/items/components/ImagePicker";
import {
  useUpdateItem,
  useUploadItemImage,
} from "@/features/items/hooks/useItemMutations";
import { useItemDetail } from "@/features/items/hooks/useItemDetail";
import {
  createEmptyItemFormValues,
  OTHER_UNIVERSITY_VALUE,
  toDatetimeLocalValue,
  toUpdateItemRequest,
  type ItemFormValues,
} from "@/features/items/utils/itemFormSchema";
import { getApiErrorMessage } from "@/utils/apiError";

interface PartialUploadState {
  failures: SelectedImageFile[];
}

export function EditItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isValidId = Boolean(id && /^\d+$/.test(id));
  const {
    data: item,
    error,
    isError,
    isPending,
    refetch,
  } = useItemDetail(isValidId ? id : undefined);
  const updateMutation = useUpdateItem(id ?? "");
  const uploadMutation = useUploadItemImage();
  const [formError, setFormError] = useState<string | null>(null);
  const [partialUpload, setPartialUpload] = useState<PartialUploadState | null>(
    null,
  );

  const defaultValues = useMemo<ItemFormValues>(() => {
    if (!item) {
      return createEmptyItemFormValues("LOST");
    }

    return {
      postType: item.postType,
      title: item.title,
      categoryId: item.category ? String(item.category.id) : "",
      color: item.color ?? "",
      brand: item.brand ?? "",
      publicDescription: item.publicDescription,
      privateIdentifyingFeatures: item.privateIdentifyingFeatures ?? "",
      eventTime: toDatetimeLocalValue(item.eventTime),
      universityId: item.university
        ? String(item.university.id)
        : OTHER_UNIVERSITY_VALUE,
      customUniversityName: item.customUniversityName ?? "",
      locationDetail: item.locationDetail ?? "",
    };
  }, [item]);

  function goBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate("/my-posts");
  }

  async function uploadImages(images: SelectedImageFile[]) {
    const failures: SelectedImageFile[] = [];

    for (const image of images) {
      try {
        await uploadMutation.mutateAsync({ file: image.file, itemId: id ?? "" });
      } catch {
        failures.push(image);
      }
    }

    return failures;
  }

  async function handleSubmit(
    values: ItemFormValues,
    images: SelectedImageFile[],
  ) {
    if (!id) {
      return;
    }

    setFormError(null);
    setPartialUpload(null);

    try {
      await updateMutation.mutateAsync(toUpdateItemRequest(values));
      const failures = await uploadImages(images);

      if (failures.length > 0) {
        setPartialUpload({ failures });
        return;
      }

      navigate(`/items/${id}`);
    } catch (mutationError) {
      setFormError(getApiErrorMessage(mutationError));
    }
  }

  async function retryFailedUploads() {
    if (!partialUpload) {
      return;
    }

    const failures = await uploadImages(partialUpload.failures);
    if (failures.length > 0) {
      setPartialUpload({ failures });
      return;
    }

    navigate(`/items/${id}`);
  }

  const canEdit = item?.status === "ACTIVE" && item.moderationStatus !== "HIDDEN";

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        action={
          <Button onClick={goBack} type="button" variant="outline">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Quay lại
          </Button>
        }
        description="Cập nhật thông tin bài đăng của bạn."
        title="Chỉnh sửa bài đăng"
      />

      {!isValidId ? (
        <ErrorState
          message="Mã bài đăng không hợp lệ."
          title="Không thể tải bài đăng"
        />
      ) : null}

      {isPending && isValidId ? (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : null}

      {isError ? (
        <ErrorState
          action={
            <Button onClick={() => void refetch()} type="button" variant="outline">
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Thử lại
            </Button>
          }
          message={getApiErrorMessage(error)}
          title="Không thể tải bài đăng"
        />
      ) : null}

      {item && !canEdit ? (
        <ErrorState
          action={
            <Button onClick={() => navigate(`/items/${item.id}`)} type="button">
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              Xem bài đăng
            </Button>
          }
          message="Chỉ bài đăng đang hoạt động và đang hiển thị mới có thể chỉnh sửa."
          title="Bài đăng không thể chỉnh sửa"
        />
      ) : null}

      {partialUpload ? (
        <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex gap-3">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5" />
            <div className="space-y-3">
              <p className="font-semibold">
                Thay đổi đã được lưu, nhưng {partialUpload.failures.length} ảnh
                chưa tải lên thành công.
              </p>
              <Button
                disabled={uploadMutation.isPending}
                onClick={() => void retryFailedUploads()}
                type="button"
                variant="outline"
              >
                {uploadMutation.isPending ? (
                  <RefreshCw aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : null}
                Thử tải lại ảnh lỗi
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {item && canEdit ? (
        <ItemForm
          defaultValues={defaultValues}
          existingImages={item.images}
          formError={formError}
          isSubmitting={updateMutation.isPending || uploadMutation.isPending}
          mode="edit"
          onCancel={goBack}
          onSubmit={handleSubmit}
          submitLabel="Lưu thay đổi"
          submittingLabel="Đang lưu..."
        />
      ) : null}
    </PageContainer>
  );
}
