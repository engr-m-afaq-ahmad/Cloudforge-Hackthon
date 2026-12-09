import { getSessionUser } from "@/lib/auth";
import { ensureAdminSeeded, getSubmissionConfig } from "@/lib/db";
import RetroWindow from "@/components/retro-window";
import AdminLogin from "./login-form";
import AdminDashboard from "./dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  ensureAdminSeeded();
  const user = await getSessionUser();
  const config = getSubmissionConfig();

  return (
    <div className="min-h-screen desktop-bg flex items-start justify-center p-4 pt-16 sm:pt-24">
      <RetroWindow
        title={user ? "CLOUDFORGE ADMIN — SUBMISSION LINK" : "CLOUDFORGE ADMIN — LOGIN"}
        icon="⚙"
        className="w-full max-w-lg"
      >
        {user ? (
          <AdminDashboard initial={config} username={user} />
        ) : (
          <>
            <p className="text-xs font-mono text-gray-600 mb-4">
              Restricted area. Authorised personnel only.
            </p>
            <AdminLogin />
          </>
        )}
      </RetroWindow>
    </div>
  );
}
