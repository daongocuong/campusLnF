import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Flag, Loader2, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError } from "@/api/axiosClient";
import { useCreateItemReport } from "@/features/reports/hooks/useReportMutations";
import type { ReportReason } from "@/features/reports/types/report.types";
import { reportReasonOptions } from "@/features/reports/utils/reportLabels";
import { getApiErrorMessage } from "@/utils/apiError";

const reportReasons = [
  "SPAM",
  "SCAM",
  "INAPPROPRIATE_CONTENT",
  "PERSONAL_INFORMATION",
  "DUPLICATE",
  "MISLEADING_INFORMATION",
  "OTHER",
] as const satisfies readonly ReportReason[];

const reportSchema = z.object({
  reason: z.enum(reportReasons, {
    message: "Vui lòng chọn lý do báo cáo.",
  }),
  description: z
    .string()
    .max(1000, "Mô tả không được vượt quá 1000 ký tự.")
    .optional(),
});

type ReportFormValues = z.infer<typeof reportSchema>;

interface ReportItemDialogProps {
  itemId: number;
  itemTitle: string;
  onSubmitted?: () => void;
  triggerClassName?: string;
}

function getFriendlyReportError(error: unknown) {
  if (error instanceof ApiClientError && error.status === 409) {
    return "Bạn đã có một báo cáo đang chờ xử lý cho bài đăng này.";
  }

  return getApiErrorMessage(error);
}

export function ReportItemDialog({
  itemId,
  itemTitle,
  onSubmitted,
  triggerClassName,
}: ReportItemDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const [open, setOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const createReportMutation = useCreateItemReport(itemId);
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      description: "",
      reason: "SPAM",
    },
  });
  const description = watch("description") ?? "";

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  async function submitReport(values: ReportFormValues) {
    setSubmitError("");
    setSuccessMessage("");

    try {
      await createReportMutation.mutateAsync({
        reason: values.reason,
        description: values.description?.trim() || null,
      });
      reset({ description: "", reason: "SPAM" });
      setOpen(false);
      setSuccessMessage(
        "Báo cáo đã được gửi. Nhân viên sẽ xem xét nội dung này.",
      );
      onSubmitted?.();
    } catch (error) {
      setSubmitError(getFriendlyReportError(error));
    }
  }

  return (
    <>
      <span className="inline-flex min-w-0 flex-col gap-1">
        <Button
          className={triggerClassName}
          onClick={() => {
            setSubmitError("");
            setSuccessMessage("");
            setOpen(true);
          }}
          size="sm"
          type="button"
          variant="ghost"
        >
          <Flag aria-hidden="true" className="h-4 w-4" />
          Báo cáo
        </Button>

        {successMessage ? (
          <span className="px-2 text-sm text-primary" role="status">
            {successMessage}
          </span>
        ) : null}
      </span>

      {open ? (
        <div
          aria-labelledby={titleId}
          aria-modal="true"
          className="fixed inset-0 z-[100] grid place-items-center bg-background/70 p-3 backdrop-blur-sm"
          role="dialog"
        >
          <form
            className="max-h-[min(92vh,760px)] w-full max-w-lg overflow-y-auto rounded-xl border bg-card shadow-raised"
            onSubmit={(event) => void handleSubmit(submitReport)(event)}
          >
            <header className="flex items-start justify-between gap-3 border-b p-4">
              <div className="min-w-0 space-y-1">
                <h2 className="text-lg font-semibold text-foreground" id={titleId}>
                  Báo cáo bài đăng
                </h2>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {itemTitle}
                </p>
              </div>
              <Button
                aria-label="Đóng hộp thoại báo cáo"
                onClick={() => setOpen(false)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </Button>
            </header>

            <div className="space-y-5 p-4">
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-foreground">
                  Vì sao bạn báo cáo bài này?
                </legend>
                <div className="space-y-2">
                  {reportReasonOptions.map((reason) => (
                    <label
                      className="flex cursor-pointer gap-3 rounded-md border bg-card p-3 text-sm transition-colors hover:bg-accent"
                      key={reason.value}
                    >
                      <input
                        className="mt-1 h-4 w-4 accent-primary"
                        type="radio"
                        value={reason.value}
                        {...register("reason")}
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold text-foreground">
                          {reason.label}
                        </span>
                        <span className="block text-xs leading-5 text-muted-foreground">
                          {reason.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                {errors.reason ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.reason.message}
                  </p>
                ) : null}
              </fieldset>

              <div className="space-y-2">
                <label
                  className="text-sm font-semibold text-foreground"
                  htmlFor={descriptionId}
                >
                  Mô tả thêm
                </label>
                <Textarea
                  id={descriptionId}
                  maxLength={1000}
                  placeholder="Bổ sung thông tin nếu cần. Không đưa mật khẩu, mã PIN hoặc thông tin tài chính nhạy cảm."
                  {...register("description")}
                />
                <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                  <span>Không bắt buộc.</span>
                  <span>{description.length}/1000</span>
                </div>
                {errors.description ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.description.message}
                  </p>
                ) : null}
              </div>

              {submitError ? (
                <div
                  className="flex gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                  role="alert"
                >
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <p>{submitError}</p>
                </div>
              ) : null}
            </div>

            <footer className="flex flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end">
              <Button
                disabled={createReportMutation.isPending}
                onClick={() => setOpen(false)}
                type="button"
                variant="outline"
              >
                Hủy
              </Button>
              <Button disabled={createReportMutation.isPending} type="submit">
                {createReportMutation.isPending ? (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : (
                  <Flag aria-hidden="true" className="h-4 w-4" />
                )}
                Gửi báo cáo
              </Button>
            </footer>
          </form>
        </div>
      ) : null}
    </>
  );
}
