"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginSchema, type LoginInput } from "@/lib/validations/auth.schema";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<LoginInput>({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<Partial<LoginInput>>({});
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = (): boolean => {
    const result = loginSchema.safeParse(formData);
    if (!result.success) {
      const errors: Partial<LoginInput> = {};
      const flattened = result.error.flatten();
      flattened.fieldErrors.email?.forEach((e) => { errors.email = e; });
      flattened.fieldErrors.password?.forEach((e) => { errors.password = e; });
      setFieldErrors(errors);
      return false;
    }
    setFieldErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });
      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">

      {/* ── LEFT: Login Panel ── */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center bg-white px-6 py-10 sm:px-10 lg:px-16 xl:px-20">
        <div className="w-full max-w-md">

          {/* Brand Header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-3xl bg-gradient-to-br from-red-700 to-orange-600 shadow-lg flex items-center justify-center">
                <span className="text-white font-black text-xl">A</span>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-[0.35em] text-red-700 uppercase">Ambassador Global</p>
                <p className="text-xs text-slate-500 tracking-[0.12em]">Academy</p>
              </div>
            </div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-500 mb-3">Welcome back</p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
              Sign in to your school portal
            </h1>
            <p className="text-sm text-slate-500 mt-3 leading-relaxed">
              Secure access for teachers, parents, and staff to manage school activities, attendance, and results.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
              <span className="text-red-500 mt-0.5 flex-shrink-0">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </span>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@school.edu"
                className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.email
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-red-400 focus:ring-red-100"
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-red-600 hover:text-red-700 font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter your password"
                  className={`w-full rounded-2xl border px-4 py-3 pr-11 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.password
                      ? "border-red-400 focus:ring-red-200"
                      : "border-slate-200 focus:border-red-400 focus:ring-red-100"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-2xl bg-gradient-to-r from-red-600 to-red-700 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-red-500/10 transition duration-200 hover:from-red-700 hover:to-red-800 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-8 text-sm text-slate-500">
            Having trouble signing in? Reach out to the school administration for support.
          </p>

          <p className="mt-10 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Ambassador Global Academy · School Management System
          </p>
        </div>
      </div>

      {/* ── RIGHT: Image Panel ── */}
      <div className="relative w-full lg:w-[55%] min-h-[420px] sm:min-h-[520px] lg:min-h-screen overflow-hidden bg-slate-200">
        <img
          src="/students-achievement.jpg"
          alt="Ambassador Global Academy students proudly holding their achievement certificates"
          className="w-full h-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-slate-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 px-8 py-8 sm:px-10 lg:px-12 lg:py-10">
          <div className="max-w-2xl rounded-3xl border border-white/15 bg-white/10 backdrop-blur-sm p-5 sm:p-6">
            <p className="text-xs font-semibold tracking-[0.35em] text-white uppercase mb-3">Ambassador Global Academy</p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-tight">
              Prepared today for the world of tomorrow
            </h2>
            <p className="mt-4 text-sm text-white/80 max-w-xl">
              A warm, trusted community celebrating authentic student achievement and school pride.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
