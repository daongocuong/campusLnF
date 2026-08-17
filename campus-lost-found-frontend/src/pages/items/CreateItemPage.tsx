import { AlertTriangle, ArrowLeft, ExternalLink, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import {
  ItemForm,
} from "@/features/items/components/ItemForm";
import type {
  SelectedImageFile,
} from "@/features/items/components/ImagePicker";
import {
  useCreateItem,
  useUploadItemImage,
} from "@/features/items/hooks/useItemMutations";
import type { PostType } from "@/features/items/types/item.types";
import {
  createEmptyItemFormValues,
  toCreateItemRequest,
  type ItemFormValues,
} from "@/features/items/utils/itemFormSchema";
import { getApiErrorMessage } from "@/utils/apiError";

interface PartialUploadState {
  itemId: number;
  failures: SelectedImageFile[];
}

function normalizePostType(value: string | null): PostType {
  if (value === "FOUND") {
    return "FOUND";
  }

  return "LOST";
}

export function CreateItemPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const createMutation = useCreateItem();
  const uploadMutation = useUploadItemImage();
  const [formError, setFormError] = useState<string | null>(null);
  const [partialUpload, setPartialUpload] = useState<PartialUploadState | null>(
    null,
  );
  const defaultValues = useMemo(
    () =>
      createEmptyItemFormValues(
        normalizePostType(searchParams.get("postType") ?? searchParams.get("type")),
      ),
    [searchParams],
  );

  function goBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate("/");
  }

  async function uploadImages(itemId: number, images: SelectedImageFile[]) {
    const failures: SelectedImageFile[] = [];

    for (const image of images) {
      try {
        await uploadMutation.mutateAsync({ file: image.file, itemId });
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
    setFormError(null);
    setPartialUpload(null);

    try {
      const item = await createMutation.mutateAsync(toCreateItemRequest(values));
      const failures = await uploadImages(item.id, images);

      if (failures.length > 0) {
        setPartialUpload({ failures, itemId: item.id });
        return;
      }

      navigate(`/items/${item.id}`);
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    }
  }

  async function retryFailedUploads() {
    if (!partialUpload) {
      return;
    }

    const failures = await uploadImages(partialUpload.itemId, partialUpload.failures);
    if (failures.length > 0) {
      setPartialUpload({ ...partialUpload, failures });
      return;
    }

    navigate(`/items/${partialUpload.itemId}`);
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        action={
          <Button onClick={goBack} type="button" variant="outline">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Quay lại
          </Button>
        }
        description="Đăng thông tin đồ thất lạc hoặc đồ nhặt được trong campus."
        title="Tạo bài đăng"
      />

      {partialUpload ? (
        <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex gap-3">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5" />
            <div className="space-y-3">
              <div>
                <p className="font-semibold">
                  Bài đăng đã được tạo, nhưng một số ảnh tải lên chưa thành công.
                </p>
                <p>
                  Còn {partialUpload.failures.length} ảnh cần tải lại. Không tạo
                  lại bài đăng để tránh trùng lặp.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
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
                <Button
                  onClick={() => navigate(`/items/${partialUpload.itemId}`)}
                  type="button"
                >
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  Đi đến bài đăng
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ItemForm
        defaultValues={defaultValues}
        formError={formError}
        isSubmitting={
          createMutation.isPending ||
          uploadMutation.isPending ||
          partialUpload !== null
        }
        mode="create"
        onCancel={goBack}
        onSubmit={handleSubmit}
        submitLabel="Đăng bài"
        submittingLabel="Đang đăng..."
      />
    </PageContainer>
  );
}
