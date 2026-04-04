import { redirect } from "next/navigation";
import { getServerAuth } from "@/lib/auth";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";
import { BottomNav } from "@/components/bottom-nav";
import { FarmViewProvider } from "@/contexts/FarmViewContext";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerAuth();
  if (!session) {
    redirect("/login");
  }

  return (
    <FarmViewProvider>
      <div className="flex h-full bg-[var(--background)]">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className="flex-1 overflow-y-auto px-4 py-3 lg:px-6 lg:py-5 pb-24 lg:pb-6">
            {children}
          </main>
        </div>
        <BottomNav />
      </div>
    </FarmViewProvider>
  );
}
