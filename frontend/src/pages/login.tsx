import { Navigate, useSearchParams } from "react-router";
import { LoginForm } from "@/components/auth/login-form";
import { BrandMark } from "@/components/layout/brand";
import { Card } from "@/components/ui/card";
import { safeNext } from "@/lib/actions/auth";
import { useSession } from "@/lib/queries";
import { useTitle } from "@/lib/use-title";

export default function LoginPage() {
  useTitle("Sign in");
  const [searchParams] = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const session = useSession();
  if (session.data) return <Navigate to={next} replace />;

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="grid w-full max-w-5xl items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
        <section lang="en">
          <div className="mb-6 flex items-center gap-3">
            <BrandMark />
            <p className="flex items-center gap-2 font-mono text-[11px] font-semibold caps text-ink-soft">
              <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-border bg-mint" />
              Private · Georgian / English
            </p>
          </div>
          <h1 className="heading-display text-[clamp(3rem,8vw,6rem)]">
            Financial{" "}
            <span className="mt-2 inline-block -rotate-1 rounded-md border-2 border-border bg-yellow px-3 pb-1 text-on-accent shadow-hard">
              Ledger.
            </span>
          </h1>
          <p className="mt-7 max-w-md text-[17px] leading-relaxed text-ink-soft">
            Your private expense, obligation, and account registers.
            <br />
            <span lang="ka">პირადი ფინანსური ჟურნალი.</span>
          </p>
        </section>

        <Card className="p-7 shadow-hard-xl max-sm:p-5">
          <h2 className="mb-6 text-xl font-extrabold tracking-[-0.015em]">Sign in</h2>
          <LoginForm next={next} />
        </Card>
      </div>
    </main>
  );
}
