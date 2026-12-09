import { getSessionUser } from "@/lib/auth";
import { countAdmins, getSubmissionConfig } from "@/lib/db";
import RetroWindow from "@/components/retro-window";
import AdminLogin from "./login-form";
import AdminDashboard from "./dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  const adminExists = countAdmins() > 0;
  const config = getSubmissionConfig();

  return (
    <div className="min-h-screen desktop-bg flex items-start justify-center p-4 pt-16 sm:pt-24">
      <RetroWindow
        title={user ? "CLOUDFORGE ADMIN — SUBMISSION LINK" : "CLOUDFORGE ADMIN — LOGIN"}
        icon="⚙"
        className="w-full max-w-lg"
      >
        {!adminExists ? (
          <div className="space-y-3 text-sm font-mono">
            <p className="retro-inset bg-white px-3 py-2 text-red-700">
              No admin user exists yet.
            </p>
            <p>Create one from the project root:</p>
            <pre className="retro-inset bg-white px-3 py-2 text-xs overflow-x-auto">
{`npm run admin:create -- <username> <password>`}
            </pre>
          </div>
        ) : user ? (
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
