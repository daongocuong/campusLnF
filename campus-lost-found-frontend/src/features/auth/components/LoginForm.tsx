import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Location } from "react-router-dom";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginFormValues } from "@/features/auth/authSchemas";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Role } from "@/features/auth/types/auth.types";
import { getDefaultRouteForRole } from "@/features/auth/utils/roleRedirect";
import { isPathAllowedForRole } from "@/routes/routeAccess";
import { getApiErrorMessage, getApiFieldErrors } from "@/utils/apiError";

interface LoginLocationState {
  from?: Location;
  registeredEmail?: string;
  registerSuccess?: boolean;
}

function getRedirectTarget(state: LoginLocationState | null, role: Role) {
  const from = state?.from;

  if (from && isPathAllowedForRole(from.pathname, role)) {
    return `${from.pathname}${from.search}${from.hash}`;
  }

  return getDefaultRouteForRole(role);
}

export function LoginForm() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = location.state as LoginLocationState | null;
  const [formError, setFormError] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: locationState?.registeredEmail ?? "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setFormError(null);

    try {
      const user = await login(values);
      const target = getRedirectTarget(locationState, user.role);
      navigate(target, { replace: true });
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      if (fieldErrors.email) {
        setError("email", { message: fieldErrors.email, type: "server" });
      }
      if (fieldErrors.password) {
        setError("password", { message: fieldErrors.password, type: "server" });
      }
      setFormError(getApiErrorMessage(error));
    }
  }

  return (
    <Card className="w-full max-w-full overflow-hidden border-0 shadow-raised md:border">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">Đăng nhập</CardTitle>
        <CardDescription>
          Sử dụng email và mật khẩu đã đăng ký với Campus Lost & Found.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {locationState?.registerSuccess ? (
          <div className="mb-4 rounded-md border border-status-active bg-status-active p-3 text-sm font-medium text-status-activeForeground">
            Đăng ký thành công. Hãy đăng nhập để tiếp tục.
          </div>
        ) : null}

        {formError ? (
          <div
            className="mb-4 flex gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4" />
            <span>{formError}</span>
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <FormField
            error={errors.email?.message}
            htmlFor="login-email"
            label="Email"
            required
          >
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                autoComplete="email"
                className="pl-10"
                disabled={isSubmitting}
                id="login-email"
                inputMode="email"
                placeholder="student@university.edu.vn"
                type="email"
                {...register("email")}
              />
            </div>
          </FormField>

          <FormField
            error={errors.password?.message}
            htmlFor="login-password"
            label="Mật khẩu"
            required
          >
            <PasswordInput
              autoComplete="current-password"
              disabled={isSubmitting}
              id="login-password"
              placeholder="Nhập mật khẩu"
              {...register("password")}
            />
          </FormField>

          <Button className="h-11 w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn aria-hidden="true" className="h-4 w-4" />
            )}
            Đăng nhập
          </Button>
        </form>

        <div className="mt-5 border-t pt-4 text-center text-sm text-muted-foreground">
          Chưa có tài khoản?{" "}
          <Link
            className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            to="/register"
          >
            Tạo tài khoản
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
