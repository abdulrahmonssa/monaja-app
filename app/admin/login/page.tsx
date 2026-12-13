import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { Card } from "@/components/ui/card";
import { getCurrentAdmin } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "تسجيل دخول لوحة التحكم",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface AdminLoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const admin = await getCurrentAdmin();
  const params = await searchParams;
  const nextValue = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = nextValue?.startsWith("/admin") && !nextValue.startsWith("//") ? nextValue : "/admin";

  if (admin) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full space-y-7 p-6 sm:p-8">
        <div className="space-y-3 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-3xl bg-sage-100 text-sage-700">
            <ShieldCheck className="size-7" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-charcoal-900">لوحة تحكم مناجاة</h1>
            <p className="mt-2 leading-7 text-charcoal-600">تسجيل دخول آمن للمشرفين والمحررين فقط.</p>
          </div>
        </div>

        <AdminLoginForm next={next} />
      </Card>
    </div>
  );
}
