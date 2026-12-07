import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, type Crumb } from "@/lib/schema";

/**
 * `BreadcrumbList` structured data plus, unless `visible` is false, a visible
 * trail. Pass `visible={false}` where the page already draws its own trail.
 * `trail` leaves out Home; it is added first.
 */
export function Breadcrumbs({
  trail,
  visible = true,
}: {
  trail: Crumb[];
  visible?: boolean;
}) {
  const items: Crumb[] = [{ name: "Home", path: "/" }, ...trail];
  return (
    <>
      <JsonLd data={breadcrumbSchema(trail)} />
      {visible && (
        <nav
          aria-label="Breadcrumb"
          className="border-t border-[var(--yif-navy)]/10 bg-[var(--yif-cream)]"
        >
          <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-xs text-[var(--yif-navy)]/70 sm:px-6 lg:px-8">
            {items.map((item, i) => {
              const last = i === items.length - 1;
              return (
                <li key={item.path} className="flex items-center gap-2">
                  {last ? (
                    <span aria-current="page" className="font-medium text-[var(--yif-navy)]">
                      {item.name}
                    </span>
                  ) : (
                    <>
                      <Link href={item.path} className="hover:text-[var(--yif-navy)] hover:underline">
                        {item.name}
                      </Link>
                      <span aria-hidden="true">/</span>
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </>
  );
}
