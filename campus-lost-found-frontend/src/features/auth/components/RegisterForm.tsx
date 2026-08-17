import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, IdCard, Loader2, Mail, UserPlus, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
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
import {
  registerSchema,
  type RegisterFormValues,
} from "@/features/auth/authSchemas";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage, getApiFieldErrors } from "@/utils/apiError";

export function RegisterForm() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      campusCode: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setFormError(null);

    try {
      await registerAccount({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        campusCode: values.campusCode,
      });
      navigate("/login", {
        replace: true,
        state: {
          registeredEmail: values.email,
          registerSuccess: true,
        },
      });
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      for (const fieldName of ["email", "password", "fullName", "campusCode"] as const) {
        if (fieldErrors[fieldName]) {
          setError(fieldName, {
            message: fieldErrors[fieldName],
            type: "server",
          });
        }
      }
      setFormError(getApiErrorMessage(error));
    }
  }

  return (
    <Card className="w-full max-w-full overflow-hidden border-0 shadow-raised md:border">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">Đăng ký</CardTitle>
        <CardDescription>
          Tạo tài khoản Campus Lost & Found bằng thông tin campus của bạn.
        </CardDescription>
      </CardHeader>
      <CardContent>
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
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              error={errors.fullName?.message}
              htmlFor="register-name"
              label="Họ và tên"
              required
            >
              <div className="relative">
                <UserRound
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  autoComplete="name"
                  className="pl-10"
                  disabled={isSubmitting}
                  id="register-name"
                  placeholder="Nguyễn Văn A"
                  {...register("fullName")}
                />
              </div>
            </FormField>

            <FormField
              error={errors.campusCode?.message}
              htmlFor="register-code"
              label="Mã campus"
              required
            >
              <div className="relative">
                <IdCard
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  autoComplete="off"
                  className="pl-10"
                  disabled={isSubmitting}
                  id="register-code"
                  placeholder="23001833"
                  {...register("campusCode")}
                />
              </div>
            </FormField>
          </div>

          <FormField
            error={errors.email?.message}
            htmlFor="register-email"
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
                id="register-email"
                inputMode="email"
                placeholder="student@university.edu.vn"
                type="email"
                {...register("email")}
              />
            </div>
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              error={errors.password?.message}
              htmlFor="register-password"
              label="Mật khẩu"
              required
            >
              <PasswordInput
                autoComplete="new-password"
                disabled={isSubmitting}
                id="register-password"
                placeholder="Tối thiểu 8 ký tự"
                {...register("password")}
              />
            </FormField>

            <FormField
              error={errors.confirmPassword?.message}
              htmlFor="register-confirm-password"
              label="Xác nhận mật khẩu"
              required
            >
              <PasswordInput
                autoComplete="new-password"
                disabled={isSubmitting}
                id="register-confirm-password"
                placeholder="Nhập lại mật khẩu"
                {...register("confirmPassword")}
              />
            </FormField>
          </div>

          <Button className="h-11 w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus aria-hidden="true" className="h-4 w-4" />
            )}
            Tạo tài khoản
          </Button>
        </form>

        <div className="mt-5 border-t pt-4 text-center text-sm text-muted-foreground">
          Đã có tài khoản?{" "}
          <Link
            className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            to="/login"
          >
            Đăng nhập
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
