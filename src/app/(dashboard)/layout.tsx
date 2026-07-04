import { Sidebar } from "@/components/layout/sidebar";
import { SignalTape } from "@/components/layout/signal-tape";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <SignalTape />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
