import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { forwardRef, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/utils/cn";

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, disabled, ...props }, ref) => {
    const [isVisible, setIsVisible] = useState(false);
    const Icon = isVisible ? EyeOff : Eye;

    return (
      <div className="relative">
        <Input
          className={cn("pl-10 pr-11", className)}
          disabled={disabled}
          ref={ref}
          type={isVisible ? "text" : "password"}
          {...props}
        />
        <LockKeyhole
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Button
          aria-label={isVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute right-0 top-0 rounded-l-none text-muted-foreground"
          disabled={disabled}
          onClick={() => setIsVisible((value) => !value)}
          size="icon"
          type="button"
          variant="ghost"
        >
          <Icon aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";
