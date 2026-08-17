import { ApiClientError } from "@/api/axiosClient";

const fallbackMessage = "Đã xảy ra lỗi. Vui lòng thử lại.";

const knownMessageTranslations: Record<string, string> = {
  "Campus code is already registered": "Mã campus này đã được đăng ký.",
  "Category is required": "Vui lòng chọn danh mục.",
  "Color must not exceed 80 characters": "Màu sắc không được vượt quá 80 ký tự.",
  "Custom university name must not exceed 150 characters":
    "Tên trường không được vượt quá 150 ký tự.",
  "Email is already registered": "Email này đã được đăng ký.",
  "Event time is required": "Vui lòng chọn thời gian xảy ra.",
  "File exceeds maximum allowed size": "File vượt quá dung lượng tối đa cho phép.",
  "File must not be empty": "File không được để trống.",
  "Invalid email or password": "Email hoặc mật khẩu không đúng.",
  "Location detail is required": "Vui lòng nhập địa điểm cụ thể.",
  "Location detail must not exceed 255 characters":
    "Địa điểm cụ thể không được vượt quá 255 ký tự.",
  "Malformed request body": "Dữ liệu gửi lên không hợp lệ.",
  "Only JPG, PNG, and WEBP images are allowed":
    "Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.",
  "Post type is required": "Vui lòng chọn loại bài đăng.",
  "Private identifying features must not exceed 5000 characters":
    "Đặc điểm riêng không được vượt quá 5000 ký tự.",
  "Public description is required": "Vui lòng nhập mô tả công khai.",
  "Public description must not exceed 5000 characters":
    "Mô tả công khai không được vượt quá 5000 ký tự.",
  "Title is required": "Vui lòng nhập tiêu đề.",
  "Title must not exceed 200 characters": "Tiêu đề không được vượt quá 200 ký tự.",
  "University id must be positive": "Trường đại học không hợp lệ.",
  "Unexpected server error": "Máy chủ gặp lỗi ngoài dự kiến. Vui lòng thử lại.",
  "User not found": "Không tìm thấy người dùng.",
  "Validation failed": "Dữ liệu nhập chưa hợp lệ.",
};

function translateKnownMessage(message: string) {
  return knownMessageTranslations[message] ?? message;
}

export function getApiErrorMessage(error: unknown) {
  if (error instanceof ApiClientError) {
    if (!error.status) {
      return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại và thử lại.";
    }

    return error.message ? translateKnownMessage(error.message) : fallbackMessage;
  }

  if (error instanceof Error && error.message) {
    return translateKnownMessage(error.message);
  }

  return fallbackMessage;
}

export function getApiFieldErrors(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return {};
  }

  const data = error.payload?.data;

  if (!data || Array.isArray(data) || typeof data !== "object") {
    return {};
  }

  return Object.fromEntries(
    Object.entries(data as Record<string, string>).map(([key, value]) => [
      key,
      translateKnownMessage(value),
    ]),
  );
}
