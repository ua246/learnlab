import { ParentDashboard } from "@/components/parent-dashboard";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function ParentPage() {
  const session = readDemoSession((await cookies()).get(cookieName)?.value);
  if (session?.role !== "parent") redirect("/");
  return <ParentDashboard />;
}
