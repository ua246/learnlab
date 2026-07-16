import { StudentDashboard } from "@/components/student-dashboard";

export default async function StudentPage({ searchParams }: { searchParams: Promise<{ student?: string }> }) {
  const { student } = await searchParams;
  return <StudentDashboard initialStudentId={student} />;
}
