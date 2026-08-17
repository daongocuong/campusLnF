import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CategorySelect } from "@/features/items/components/CategorySelect";
import {
  ImageUploader,
  type SelectedImageFile,
} from "@/features/items/components/ImageUploader";
import { ItemImageFrame } from "@/features/items/components/ItemImageFrame";
import { CategoryBadge } from "@/features/items/components/CategoryBadge";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import { PostTypeSelector } from "@/features/items/components/PostTypeSelector";
import { useCategories, useUniversities } from "@/features/items/hooks/useTaxonomy";
import type { ItemImage, PostType } from "@/features/items/types/item.types";
import {
  itemFormSchema,
  OTHER_UNIVERSITY_VALUE,
  type ItemFormValues,
} from "@/features/items/utils/itemFormSchema";

interface ItemFormProps {
  defaultValues: ItemFormValues;
  existingImages?: ItemImage[];
  formError?: string | null;
  isSubmitting: boolean;
  mode: "create" | "edit";
  onCancel: () => void;
  onSubmit: (
    values: ItemFormValues,
    selectedImages: SelectedImageFile[],
  ) => Promise<void>;
  submitLabel: string;
  submittingLabel: string;
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-xs text-destructive">{message}</p>;
}

function fieldLabelClassName() {
  return "text-sm font-medium text-foreground";
}

export function ItemForm({
  defaultValues,
  existingImages = [],
  formError,
  isSubmitting,
  mode,
  onCancel,
  onSubmit,
  submitLabel,
  submittingLabel,
}: ItemFormProps) {
  const [selectedImages, setSelectedImages] = useState<SelectedImageFile[]>([]);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const categoriesQuery = useCategories();
  const universitiesQuery = useUniversities();
  const {
    formState: { errors, isDirty },
    handleSubmit,
    register,
    reset,
    setValue,
    watch,
  } = useForm<ItemFormValues>({
    defaultValues,
    resolver: zodResolver(itemFormSchema),
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  function handleCancel() {
    if (isDirty) {
      setCancelDialogOpen(true);
      return;
    }

    onCancel();
  }

  const postType = watch("postType");
  const title = watch("title");
  const categoryId = watch("categoryId");
  const publicDescription = watch("publicDescription");
  const color = watch("color");
  const brand = watch("brand");
  const eventTime = watch("eventTime");
  const universityId = watch("universityId");
  const locationDetail = watch("locationDetail");
  const isOtherUniversity = universityId === OTHER_UNIVERSITY_VALUE;
  const selectedCategory =
    categoriesQuery.data?.find((category) => String(category.id) === categoryId) ??
    null;
  const previewImage = selectedImages[0];
  const descriptionLength = publicDescription.trim().length;
  const locationPlaceholder =
    postType === "FOUND"
      ? "Tòa C1, tầng 3, gần phòng 305"
      : "Thư viện tầng 2, khu tự học";

  return (
    <>
      <form
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
        onSubmit={(event) => {
          void handleSubmit((values) => onSubmit(values, selectedImages))(event);
        }}
      >
        <div className="space-y-5">
      {formError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {formError}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Loại bài đăng</CardTitle>
          <CardDescription>
            {mode === "edit"
              ? "Loại bài không thể đổi sau khi tạo."
              : "Chọn ngữ cảnh để người khác hiểu bài đăng nhanh hơn."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PostTypeSelector
            disabled={isSubmitting || mode === "edit"}
            onChange={(value: PostType) =>
              setValue("postType", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            value={postType}
          />
          <FieldError message={errors.postType?.message} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin cơ bản</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <label className={fieldLabelClassName()} htmlFor="title">
              Tiêu đề
            </label>
            <Input
              aria-invalid={Boolean(errors.title)}
              disabled={isSubmitting}
              id="title"
              placeholder="Ví da màu đen, điện thoại, thẻ sinh viên..."
              {...register("title")}
            />
            <FieldError message={errors.title?.message} />
          </div>

          <div className="space-y-2">
            <label className={fieldLabelClassName()} htmlFor="categoryId">
              Danh mục
            </label>
            <CategorySelect
              disabled={isSubmitting}
              error={errors.categoryId?.message}
              id="categoryId"
              onChange={(value) =>
                setValue("categoryId", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              value={categoryId}
            />
            <FieldError message={errors.categoryId?.message} />
          </div>

          <div className="space-y-2">
            <label className={fieldLabelClassName()} htmlFor="eventTime">
              Thời gian xảy ra
            </label>
            <Input
              aria-invalid={Boolean(errors.eventTime)}
              disabled={isSubmitting}
              id="eventTime"
              type="datetime-local"
              {...register("eventTime")}
            />
            <FieldError message={errors.eventTime?.message} />
          </div>

          <div className="space-y-2">
            <label className={fieldLabelClassName()} htmlFor="color">
              Màu sắc
            </label>
            <Input
              aria-invalid={Boolean(errors.color)}
              disabled={isSubmitting}
              id="color"
              placeholder="Đen, trắng, xanh..."
              {...register("color")}
            />
            <FieldError message={errors.color?.message} />
          </div>

          <div className="space-y-2">
            <label className={fieldLabelClassName()} htmlFor="brand">
              Thương hiệu
            </label>
            <Input
              aria-invalid={Boolean(errors.brand)}
              disabled={isSubmitting}
              id="brand"
              placeholder="Apple, Casio, không rõ..."
              {...register("brand")}
            />
            <FieldError message={errors.brand?.message} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Địa điểm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className={fieldLabelClassName()} htmlFor="universityId">
              Trường đại học *
            </label>
            <select
              aria-invalid={Boolean(errors.universityId)}
              className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isSubmitting || universitiesQuery.isLoading}
              id="universityId"
              onChange={(event) => {
                const nextValue = event.target.value;
                setValue("universityId", nextValue, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                if (nextValue !== OTHER_UNIVERSITY_VALUE) {
                  setValue("customUniversityName", "", {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }
              }}
              value={universityId}
            >
              <option value="">
                {universitiesQuery.isLoading ? "Đang tải..." : "Chọn trường đại học"}
              </option>
              {universitiesQuery.data?.map((university) => (
                <option key={university.id} value={university.id}>
                  {university.name}
                </option>
              ))}
              <option value={OTHER_UNIVERSITY_VALUE}>Khác</option>
            </select>
            <FieldError message={errors.universityId?.message} />
            {universitiesQuery.isError ? (
              <p className="text-xs text-destructive">
                Không thể tải danh sách trường đại học.
              </p>
            ) : null}
          </div>

          {isOtherUniversity ? (
            <div className="space-y-2">
              <label className={fieldLabelClassName()} htmlFor="customUniversityName">
                Tên trường *
              </label>
              <Input
                aria-invalid={Boolean(errors.customUniversityName)}
                disabled={isSubmitting}
                id="customUniversityName"
                maxLength={150}
                placeholder="Nhập tên trường đại học"
                {...register("customUniversityName")}
              />
              <FieldError message={errors.customUniversityName?.message} />
            </div>
          ) : null}

          <div className="space-y-2">
            <label className={fieldLabelClassName()} htmlFor="locationDetail">
              Địa điểm cụ thể trong trường *
            </label>
            <Input
              aria-invalid={Boolean(errors.locationDetail)}
              disabled={isSubmitting}
              id="locationDetail"
              placeholder={locationPlaceholder}
              {...register("locationDetail")}
            />
            <FieldError message={errors.locationDetail?.message} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mô tả</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label
              className={fieldLabelClassName()}
              htmlFor="publicDescription"
            >
              Mô tả công khai
            </label>
            <Textarea
              aria-invalid={Boolean(errors.publicDescription)}
              disabled={isSubmitting}
              id="publicDescription"
              placeholder="Mô tả thông tin có thể công khai để người khác nhận diện."
              {...register("publicDescription")}
            />
            <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>Mô tả này sẽ hiển thị công khai.</span>
              <span>{descriptionLength}/5000</span>
            </div>
            <FieldError message={errors.publicDescription?.message} />
          </div>

          <div className="space-y-2 rounded-md border bg-secondary/60 p-3">
            <label
              className="flex items-center gap-2 text-sm font-medium text-foreground"
              htmlFor="privateIdentifyingFeatures"
            >
              <Lock aria-hidden="true" className="h-4 w-4 text-primary" />
              Đặc điểm riêng để xác minh
            </label>
            <p className="text-xs leading-5 text-muted-foreground">
              Thông tin này không hiển thị công khai. Ví dụ: vết xước, đồ vật
              nằm bên trong, một phần số nhận dạng.
            </p>
            <Textarea
              aria-invalid={Boolean(errors.privateIdentifyingFeatures)}
              disabled={isSubmitting}
              id="privateIdentifyingFeatures"
              {...register("privateIdentifyingFeatures")}
            />
            <FieldError message={errors.privateIdentifyingFeatures?.message} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ảnh</CardTitle>
          {mode === "edit" ? (
            <CardDescription>
              Có thể thêm ảnh mới. Xóa hoặc sắp xếp ảnh sẽ được hỗ trợ sau.
            </CardDescription>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          {existingImages.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {existingImages.map((image, index) => (
                <ItemImageFrame
                  alt={image.originalName ?? `Ảnh hiện tại ${index + 1}`}
                  image={image}
                  key={image.id}
                />
              ))}
            </div>
          ) : null}

          <ImageUploader
            disabled={isSubmitting}
            files={selectedImages}
            onChange={setSelectedImages}
          />
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <Button
          disabled={isSubmitting}
          onClick={handleCancel}
          type="button"
          variant="outline"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Hủy
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Xem lại trước khi đăng</CardTitle>
              <CardDescription>
                Preview dùng dữ liệu đang nhập, không tạo bản nháp.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {previewImage ? (
                <div className="relative overflow-hidden rounded-lg border bg-secondary">
                  <img
                    alt={`Xem trước ${previewImage.file.name}`}
                    className="aspect-[16/10] w-full object-cover"
                    src={previewImage.previewUrl}
                  />
                </div>
              ) : existingImages[0] ? (
                <ItemImageFrame
                  alt={(existingImages[0].originalName ?? title.trim()) || "Ảnh bài đăng"}
                  image={existingImages[0]}
                />
              ) : (
                <ItemImageFrame alt={title || "Ảnh bài đăng"} />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <PostTypeBadge type={postType} />
                <CategoryBadge category={selectedCategory} />
              </div>

              <div className="space-y-2">
                <h2 className="break-words text-lg font-semibold leading-6">
                  {title.trim() || "Tiêu đề bài đăng"}
                </h2>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                  {publicDescription.trim() ||
                    "Mô tả công khai sẽ hiển thị ở đây để người khác nhận diện món đồ."}
                </p>
              </div>

              <dl className="space-y-2 text-sm">
                <div className="rounded-lg bg-secondary/60 p-3">
                  <dt className="font-semibold text-foreground">Địa điểm</dt>
                  <dd className="mt-1 break-words text-muted-foreground">
                    {locationDetail.trim() || "Chưa nhập địa điểm"}
                  </dd>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="rounded-lg bg-secondary/60 p-3">
                    <dt className="font-semibold text-foreground">Thời gian</dt>
                    <dd className="mt-1 break-words text-muted-foreground">
                      {eventTime || "Chưa chọn thời gian"}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-secondary/60 p-3">
                    <dt className="font-semibold text-foreground">Đặc điểm</dt>
                    <dd className="mt-1 break-words text-muted-foreground">
                      {[color.trim(), brand.trim()].filter(Boolean).join(" - ") ||
                        "Chưa nhập màu sắc/thương hiệu"}
                    </dd>
                  </div>
                </div>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </form>

      <ConfirmDialog
        confirmLabel="Hủy thay đổi"
        description="Các thông tin bạn vừa nhập sẽ không được lưu."
        destructive
        onCancel={() => setCancelDialogOpen(false)}
        onConfirm={() => {
          setCancelDialogOpen(false);
          onCancel();
        }}
        open={cancelDialogOpen}
        title="Hủy form đăng bài?"
      />
    </>
  );
}
