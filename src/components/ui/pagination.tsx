import Link from "next/link";
import { cn } from "@/lib/utils";

interface Props {
  page: number;
  pageCount: number;
  href: (page: number) => string;
}

export function Pagination({ page, pageCount, href }: Props) {
  if (pageCount <= 1) return null;
  const link = "rounded-lg border border-line px-3 py-1.5 text-sm";

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
      <p className="text-sm text-fg-muted">
        Page {page} of {pageCount}
      </p>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link href={href(page - 1)} className={cn(link, "text-fg hover:bg-surface-muted")}>
            Previous
          </Link>
        ) : (
          <span className={cn(link, "text-fg-muted/50")}>Previous</span>
        )}
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <Link
            key={n}
            href={href(n)}
            aria-current={n == page ? "page" : undefined}
            className={cn(
              link,
              n == page ? "border-accent bg-accent text-accent-fg" : "text-fg hover:bg-surface-muted",
            )}
          >
            {n}
          </Link>
        ))}
        {page < pageCount ? (
          <Link href={href(page + 1)} className={cn(link, "text-fg hover:bg-surface-muted")}>
            Next
          </Link>
        ) : (
          <span className={cn(link, "text-fg-muted/50")}>Next</span>
        )}
      </div>
    </nav>
  );
}
