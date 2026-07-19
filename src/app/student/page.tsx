import { StudentDashboard } from "@/components/student-dashboard";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function StudentPage() {
  const session = readDemoSession((await cookies()).get(cookieName)?.value);
  if (session?.role !== "student") redirect("/");
  return <StudentDashboard />;
}
