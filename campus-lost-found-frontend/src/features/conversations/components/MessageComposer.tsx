import { Loader2, SendHorizonal } from "lucide-react";
import {
  type KeyboardEvent,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/utils/apiError";

interface MessageComposerProps {
  disabled?: boolean;
  disabledReason?: string;
  isSending: boolean;
  onSend: (content: string) => Promise<void>;
}

const maxMessageLength = 2000;

export function MessageComposer({
  disabled = false,
  disabledReason,
  isSending,
  onSend,
}: MessageComposerProps) {
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const isComposingRef = useRef(false);
  const trimmedContent = content.trim();
  const canSubmit = Boolean(trimmedContent) && !disabled && !isSending;

  async function submitMessage() {
    setErrorMessage("");

    if (!trimmedContent) {
      setErrorMessage("Tin nhắn không được để trống.");
      return;
    }

    if (trimmedContent.length > maxMessageLength) {
      setErrorMessage("Tin nhắn không được vượt quá 2000 ký tự.");
      return;
    }

    try {
      await onSend(trimmedContent);
      setContent("");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !isComposingRef.current &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      if (canSubmit) {
        void submitMessage();
      }
    }
  }

  return (
    <form
      className="space-y-2 border-t bg-card p-3"
      onSubmit={(event) => {
        event.preventDefault();
        void submitMessage();
      }}
    >
      {disabled && disabledReason ? (
        <p className="rounded-md border bg-secondary px-3 py-2 text-sm text-muted-foreground">
          {disabledReason}
        </p>
      ) : null}

      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label className="sr-only" htmlFor="message-content">
            Nhập tin nhắn
          </label>
          <Textarea
            aria-describedby="message-help message-error"
            className="max-h-40 min-h-11 resize-none rounded-2xl bg-secondary py-3 shadow-none"
            disabled={disabled || isSending}
            id="message-content"
            onChange={(event) => setContent(event.target.value)}
            onCompositionEnd={() => {
              isComposingRef.current = false;
            }}
            onCompositionStart={() => {
              isComposingRef.current = true;
            }}
            onKeyDown={handleKeyDown}
            placeholder="Nhập tin nhắn..."
            value={content}
          />
        </div>
        <Button
          aria-label="Gửi tin nhắn"
          disabled={!canSubmit}
          size="icon"
          type="submit"
        >
          {isSending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <SendHorizonal aria-hidden="true" className="h-4 w-4" />
          )}
        </Button>
      </div>

      <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p id="message-help">
          Chỉ chia sẻ thông tin cần thiết để xác minh đồ vật. Không gửi mật
          khẩu hoặc mã bảo mật.
        </p>
        <span>{trimmedContent.length}/{maxMessageLength}</span>
      </div>

      {errorMessage ? (
        <p className="text-sm text-destructive" id="message-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
