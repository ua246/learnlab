import { TeacherDashboard } from "@/components/teacher-dashboard";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function TeacherPage() {
  const session = (await cookies()).get("learnlab_demo_session")?.value;
  if (!session?.startsWith("teacher:")) redirect("/");
  return <TeacherDashboard />;
}
