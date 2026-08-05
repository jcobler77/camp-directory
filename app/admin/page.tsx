import AdminConsole from "@/components/AdminConsole";

// A clean, key-gated admin front door at /admin. It manages the camp named by
// CAMP_HOME_TOKEN (the live camp), falling back to the demo camp when unset.
export default function AdminPage() {
  const token = process.env.CAMP_HOME_TOKEN || "demo";
  return <AdminConsole token={token} />;
}
