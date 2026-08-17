import { CheckCircle2, MessageCircle, Search, ShieldCheck } from "lucide-react";
import { Outlet } from "react-router-dom";
import { AppLogo } from "@/components/common/AppLogo";

const steps = [
  {
    icon: Search,
    title: "Tìm đúng bài",
    description: "Lọc theo loại bài, danh mục, trường và khoảng thời gian.",
  },
  {
    icon: CheckCircle2,
    title: "Xác minh rõ ràng",
    description: "Thông tin riêng chỉ dùng để đối chiếu khi trao đổi.",
  },
  {
    icon: MessageCircle,
    title: "Nhắn tin an toàn",
    description: "Hội thoại gắn với từng món đồ để tránh nhầm lẫn.",
  },
];

export function AuthLayout() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-primary-navy text-primary-foreground">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-8">
          <AppLogo className="text-primary-foreground [&_span_span:first-child]:text-primary-foreground/75 [&_span_span:last-child]:text-white [&>span:first-child]:bg-white/15" />
          <div className="hidden items-center gap-2 text-sm font-semibold md:flex">
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            Dành cho sinh viên trong campus
          </div>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-8 overflow-x-hidden px-4 py-8 md:grid-cols-[minmax(0,1fr)_minmax(380px,440px)] md:px-8">
        <section className="hidden max-w-xl md:block">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Campus Lost & Found
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-foreground lg:text-5xl">
            Tìm lại đồ thất lạc trong khuôn viên nhanh chóng hơn.
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Một trải nghiệm quen thuộc như mạng xã hội, nhưng tập trung vào đăng
            bài, tìm kiếm, gợi ý phù hợp và nhắn tin an toàn cho sinh viên.
          </p>

          <div className="mt-8 grid gap-3">
            {steps.map((step) => (
              <div
                className="flex gap-3 rounded-xl border bg-card p-4 shadow-card"
                key={step.title}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <step.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-semibold">{step.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <footer className="mt-8 text-xs text-muted-foreground">
            © {currentYear} Campus Lost & Found
          </footer>
        </section>

        <div className="mx-auto min-w-0 w-full max-w-md">
          <div className="mb-6 flex justify-center md:hidden">
            <AppLogo />
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
