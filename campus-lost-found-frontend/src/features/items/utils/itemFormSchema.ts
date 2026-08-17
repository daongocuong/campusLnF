import { z } from "zod";
import type {
  CreateItemRequest,
  PostType,
  UpdateItemRequest,
} from "@/features/items/types/item.types";

export const OTHER_UNIVERSITY_VALUE = "__other__";

export const itemFormSchema = z
  .object({
    postType: z.enum(["LOST", "FOUND"]),
    title: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập tiêu đề.")
      .max(200, "Tiêu đề không được vượt quá 200 ký tự."),
    categoryId: z.string().min(1, "Vui lòng chọn danh mục."),
    color: z.string().trim().max(80, "Màu sắc không được vượt quá 80 ký tự."),
    brand: z.string().trim().max(100, "Thương hiệu không được vượt quá 100 ký tự."),
    publicDescription: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập mô tả công khai.")
      .max(5000, "Mô tả công khai không được vượt quá 5000 ký tự."),
    privateIdentifyingFeatures: z
      .string()
      .trim()
      .max(5000, "Đặc điểm riêng không được vượt quá 5000 ký tự."),
    eventTime: z.string().min(1, "Vui lòng chọn thời gian xảy ra."),
    universityId: z.string().min(1, "Vui lòng chọn trường đại học."),
    customUniversityName: z
      .string()
      .trim()
      .max(150, "Tên trường không được vượt quá 150 ký tự."),
    locationDetail: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập địa điểm cụ thể.")
      .max(255, "Địa điểm cụ thể không được vượt quá 255 ký tự."),
  })
  .superRefine((values, context) => {
    if (
      values.universityId === OTHER_UNIVERSITY_VALUE &&
      values.customUniversityName.trim().length === 0
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Vui lòng nhập tên trường đại học.",
        path: ["customUniversityName"],
      });
    }
  });

export type ItemFormValues = z.infer<typeof itemFormSchema>;

export function createEmptyItemFormValues(postType: PostType): ItemFormValues {
  return {
    postType,
    title: "",
    categoryId: "",
    color: "",
    brand: "",
    publicDescription: "",
    privateIdentifyingFeatures: "",
    eventTime: "",
    universityId: "",
    customUniversityName: "",
    locationDetail: "",
  };
}

export function toDatetimeLocalValue(value: string | null | undefined) {
  if (!value) {
    return "";
  }

  return value.slice(0, 16);
}

function trimToNull(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function universityFields(values: ItemFormValues) {
  if (values.universityId === OTHER_UNIVERSITY_VALUE) {
    return {
      universityId: null,
      customUniversityName: trimToNull(values.customUniversityName),
    };
  }

  return {
    universityId: Number(values.universityId),
    customUniversityName: null,
  };
}

export function toCreateItemRequest(values: ItemFormValues): CreateItemRequest {
  return {
    postType: values.postType,
    title: values.title.trim(),
    categoryId: Number(values.categoryId),
    color: trimToNull(values.color),
    brand: trimToNull(values.brand),
    publicDescription: values.publicDescription.trim(),
    privateIdentifyingFeatures: trimToNull(values.privateIdentifyingFeatures),
    eventTime: values.eventTime,
    ...universityFields(values),
    locationDetail: values.locationDetail.trim(),
  };
}

export function toUpdateItemRequest(values: ItemFormValues): UpdateItemRequest {
  return {
    title: values.title.trim(),
    categoryId: Number(values.categoryId),
    color: trimToNull(values.color),
    brand: trimToNull(values.brand),
    publicDescription: values.publicDescription.trim(),
    privateIdentifyingFeatures: trimToNull(values.privateIdentifyingFeatures),
    eventTime: values.eventTime,
    ...universityFields(values),
    locationDetail: values.locationDetail.trim(),
  };
}
