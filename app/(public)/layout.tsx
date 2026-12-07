import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { IconProfileHost } from "@/components/icons/IconProfileHost";
import { RouteBreadcrumbs } from "@/components/seo/RouteBreadcrumbs";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <RouteBreadcrumbs />
      <Footer />
      <IconProfileHost />
    </>
  );
}
