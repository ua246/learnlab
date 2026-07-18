import { StudentDashboard } from "@/components/student-dashboard";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function StudentPage() {
  const session = (await cookies()).get("learnlab_demo_session")?.value;
  if (!session?.startsWith("student:")) redirect("/");
  return <StudentDashboard />;
}
