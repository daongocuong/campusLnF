import { Loader2 } from "lucide-react";
import { AppLogo } from "@/components/common/AppLogo";

export function AppLoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <AppLogo />
        <div
          aria-live="polite"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground"
          role="status"
        >
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          <span>Đang xác thực phiên làm việc</span>
        </div>
      </div>
    </main>
  );
}
