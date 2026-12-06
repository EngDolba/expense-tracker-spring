import { Database } from "lucide-react";
import { Link } from "react-router";
import { buttonStyles } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { defineCopy, useCopy } from "@/lib/i18n";

const copy = defineCopy({
  ka: { notFound: "გვერდი ვერ მოიძებნა", notFoundDetail: "ჩანაწერი აღარ არსებობს ან ბმული არასწორია." },
  en: { notFound: "Page not found", notFoundDetail: "The record no longer exists or the link is wrong." },
});

/** Shown while a page's data loads for the first time. */
export function PageLoading() {
  return <div className="min-h-[50vh]" aria-busy="true" />;
}

export function NotFoundPage() {
  const t = useCopy(copy);
  return (
    <PageHeader
      eyebrow="404"
      title={t.notFound}
      description={t.notFoundDetail}
      actions={
        <Link className={buttonStyles({ variant: "secondary" })} to="/dashboard">
          {t.dashboard}
        </Link>
      }
    />
  );
}

/** A page whose data could not be loaded: it still renders, empty, under this notice. */
export function DatabaseNotice() {
  const t = useCopy(copy);
  return (
    <Notice kind="warning" icon={<Database />} className="mb-6">
      {t.databaseUnavailable}
    </Notice>
  );
}
