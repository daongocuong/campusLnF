import { ImageIcon, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  formatFileSize,
  validateImageFile,
} from "@/features/items/utils/uploadValidation";
import { cn } from "@/utils/cn";

export interface SelectedImageFile {
  id: string;
  file: File;
  previewUrl: string;
}

interface ImagePickerProps {
  disabled?: boolean;
  files: SelectedImageFile[];
  onChange: (files: SelectedImageFile[]) => void;
}

function createSelectedFile(file: File): SelectedImageFile {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
    file,
    previewUrl: URL.createObjectURL(file),
  };
}

export function ImagePicker({ disabled, files, onChange }: ImagePickerProps) {
  const filesRef = useRef(files);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectionError, setSelectionError] = useState<string | null>(null);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((file) => URL.revokeObjectURL(file.previewUrl));
    };
  }, []);

  function handleSelect(selectedFiles: FileList | null) {
    if (!selectedFiles) {
      return;
    }

    const nextFiles: SelectedImageFile[] = [];
    const rejected: string[] = [];

    Array.from(selectedFiles).forEach((file) => {
      const error = validateImageFile(file);
      if (error) {
        rejected.push(`${file.name}: ${error}`);
        return;
      }

      nextFiles.push(createSelectedFile(file));
    });

    setSelectionError(rejected.length > 0 ? rejected.join(" ") : null);
    onChange([...files, ...nextFiles]);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    if (disabled) {
      return;
    }

    handleSelect(event.dataTransfer.files);
  }

  function removeFile(fileId: string) {
    const file = files.find((item) => item.id === fileId);
    if (file) {
      URL.revokeObjectURL(file.previewUrl);
    }
    onChange(files.filter((item) => item.id !== fileId));
  }

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "rounded-xl border border-dashed bg-secondary/60 p-5 transition-colors",
          isDragging && "border-primary bg-accent",
          disabled && "opacity-60",
        )}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-card text-primary">
              <Upload aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Ảnh bài đăng
              </p>
              <p className="text-xs leading-5 text-muted-foreground">
                Kéo thả ảnh vào đây hoặc chọn từ máy. JPG, PNG hoặc WEBP, mỗi
                file tối đa 5MB.
              </p>
            </div>
          </div>
          <Button
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            type="button"
            variant="outline"
          >
            <ImageIcon aria-hidden="true" className="h-4 w-4" />
            Chọn ảnh
          </Button>
        </div>
        <input
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          multiple
          onChange={(event) => handleSelect(event.target.files)}
          ref={inputRef}
          type="file"
        />
      </div>

      {selectionError ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {selectionError}
        </p>
      ) : null}

      {files.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {files.map((item) => (
            <li
              className="flex min-w-0 gap-3 rounded-lg border bg-card p-2"
              key={item.id}
            >
              <img
                alt={`Xem trước ${item.file.name}`}
                className="h-16 w-16 shrink-0 rounded-md object-cover"
                src={item.previewUrl}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {item.file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(item.file.size)}
                </p>
              </div>
              <Button
                aria-label={`Xóa ảnh ${item.file.name}`}
                disabled={disabled}
                onClick={() => removeFile(item.id)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
