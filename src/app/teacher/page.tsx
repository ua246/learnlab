import { TeacherDashboard } from "@/components/teacher-dashboard";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function TeacherPage() {
  const session = readDemoSession((await cookies()).get(cookieName)?.value);
  if (session?.role !== "teacher") redirect("/");
  return <TeacherDashboard teacherId={session.teacherId} teacherName={session.displayName} allowedSubjects={session.subjectKeys} />;
}
