import type { SubjectKey } from "@/domain/types";

export type DemoSession =
  | { role: "student"; studentId: string; displayName: string }
  | { role: "teacher"; teacherId: string; displayName: string; subjectKeys: SubjectKey[] }
  | { role: "parent"; parentId: string; studentId: string; displayName: string };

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
  { role: "teacher", teacherId: "t1", displayName: "Ms Priya Shah", subjectKeys: ["chemistry"], code: "priya_shah_1985_03_05" },
  { role: "teacher", teacherId: "t2", displayName: "Dr Hannah Lewis", subjectKeys: ["biology"], code: "hannah_lewis_1982_07_15" },
  { role: "teacher", teacherId: "t3", displayName: "Mr Daniel Okoye", subjectKeys: ["physics"], code: "daniel_okoye_1980_01_28" },
  { role: "parent", parentId: "p1", studentId: "s1", displayName: "Rina Patel", code: "rina_patel_1981_06_20" },
  { role: "parent", parentId: "p2", studentId: "s2", displayName: "Mark Thompson", code: "mark_thompson_1980_02_12" },
  { role: "parent", parentId: "p3", studentId: "s3", displayName: "Samira Khan", code: "samira_khan_1983_08_07" },
  { role: "parent", parentId: "p4", studentId: "s4", displayName: "Hannah Williams", code: "hannah_williams_1982_04_30" },
  { role: "parent", parentId: "p5", studentId: "s5", displayName: "Giulia Rossi", code: "giulia_rossi_1980_10_19" },
  { role: "parent", parentId: "p6", studentId: "s6", displayName: "Daniel Clarke", code: "daniel_clarke_1979_01_25" },
  { role: "parent", parentId: "p7", studentId: "s7", displayName: "Nneka Okafor", code: "nneka_okafor_1984_03_14" },
  { role: "parent", parentId: "p8", studentId: "s8", displayName: "Rachel Green", code: "rachel_green_1981_09_02" },
  { role: "parent", parentId: "p9", studentId: "s9", displayName: "Wei Chen", code: "wei_chen_1980_05_21" },
  { role: "parent", parentId: "p10", studentId: "s10", displayName: "Layla Ali", code: "layla_ali_1982_11_11" },
];

export function resolveDemoCredential(code: unknown): DemoCredential | undefined {
  if (typeof code !== "string") return undefined;
  return demoCredentials.find((credential) => credential.code === code.trim().toLowerCase());
}

export function demoStudentSubjects(): SubjectKey[] {
  return ["physics", "chemistry", "biology"];
}
