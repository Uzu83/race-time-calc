import Link from "next/link";
import { getServerDict } from "@/lib/i18n/server";

export default async function ResultNotFound() {
  const { t } = await getServerDict();
  return (
    <div className="space-y-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{t.meta.siteName}</h1>
      <p className="text-sm text-(--muted)">404</p>
      <Link href="/" className="site-text-link text-sm font-semibold">
        ← {t.nav.home}
      </Link>
    </div>
  );
}
