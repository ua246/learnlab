import type { SubjectKey } from "@/domain/types";

export type DemoSession =
  | { role: "student"; studentId: string; displayName: string }
  | { role: "teacher"; teacherId: string; displayName: string };

type DemoCredential = DemoSession & { code: string };

// These are intentionally readable credentials for fictional Build Week data only.
// They are not passwords and must never be reused for a real school deployment.
export const demoCredentials: DemoCredential[] = [
  { role: "student", studentId: "s1", displayName: "Maya Patel", code: "maya_patel_2009_09_14" },
  { role: "student", studentId: "s2", displayName: "Leo Thompson", code: "leo_thompson_2009_11_03" },
  { role: "student", studentId: "s3", displayName: "Aisha Khan", code: "aisha_khan_2009_04_22" },
  { role: "student", studentId: "s4", displayName: "Noah Williams", code: "noah_williams_2009_02_16" },
  { role: "student", studentId: "s5", displayName: "Sofia Rossi", code: "sofia_rossi_2009_07_29" },
  { role: "student", studentId: "s6", displayName: "Ethan Clarke", code: "ethan_clarke_2009_05_11" },
  { role: "student", studentId: "s7", displayName: "Amara Okafor", code: "amara_okafor_2009_10_08" },
  { role: "student", studentId: "s8", displayName: "Jacob Green", code: "jacob_green_2009_01_26" },
  { role: "student", studentId: "s9", displayName: "Lily Chen", code: "lily_chen_2009_12_04" },
  { role: "student", studentId: "s10", displayName: "Ibrahim Ali", code: "ibrahim_ali_2009_06_18" },
  { role: "teacher", teacherId: "t1", displayName: "Ms Priya Shah", code: "priya_shah_1985_03_05" },
];

export function resolveDemoCredential(code: unknown): DemoCredential | undefined {
  if (typeof code !== "string") return undefined;
  return demoCredentials.find((credential) => credential.code === code.trim().toLowerCase());
}

export function demoStudentSubjects(): SubjectKey[] {
  return ["physics", "chemistry", "biology"];
}
