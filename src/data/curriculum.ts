import type { CurriculumSpecification, SpecificationPoint, SpecificationSubPoint, SubjectKey } from "@/domain/types";

// Concise index derived from the official AQA subject-content and at-a-glance pages.
// It deliberately indexes assessable topic headings rather than reproducing specification PDFs.
const retrievedAt = "2026-07-21";
const version = "AQA GCSE specification, first teaching 2016";

const sources: Record<SubjectKey, string> = {
  biology: "https://www.aqa.org.uk/subjects/biology/gcse/biology-8461/specification/subject-content",
  chemistry: "https://www.aqa.org.uk/subjects/chemistry/gcse/chemistry-8462/specification/subject-content",
  physics: "https://www.aqa.org.uk/subjects/physics/gcse/physics-8463/specification/subject-content",
};

const definitions: Record<SubjectKey, { code: string; name: string; paper1: Array<[string, string, string]>; paper2: Array<[string, string, string]> }> = {
  biology: {
    code: "8461", name: "GCSE Biology",
    paper1: [["4.1", "Cell biology", "Learn and apply the required cell biology ideas."], ["4.2", "Organisation", "Learn and apply organisation in living systems."], ["4.3", "Infection and response", "Learn and apply infection, response and disease-defence ideas."], ["4.4", "Bioenergetics", "Learn and apply photosynthesis and respiration ideas."]],
    paper2: [["4.5", "Homeostasis and response", "Learn and apply coordination and homeostasis ideas."], ["4.6", "Inheritance, variation and evolution", "Learn and apply inheritance, variation and evolution ideas."], ["4.7", "Ecology", "Learn and apply ecology and ecosystem ideas."]],
  },
  chemistry: {
    code: "8462", name: "GCSE Chemistry",
    paper1: [["4.1", "Atomic structure and the periodic table", "Learn and apply atomic structure and periodic-table ideas."], ["4.2", "Bonding, structure, and the properties of matter", "Learn and apply bonding, structure and properties of matter."], ["4.3", "Quantitative chemistry", "Use chemical quantities, formulae and calculations accurately."], ["4.4", "Chemical changes", "Learn and apply chemical changes and electrochemistry ideas."], ["4.5", "Energy changes", "Learn and apply energy-change ideas in reactions."]],
    paper2: [["4.6", "The rate and extent of chemical change", "Learn and apply rates, equilibrium and reversible-reaction ideas."], ["4.7", "Organic chemistry", "Learn and apply organic chemistry ideas."], ["4.8", "Chemical analysis", "Learn and apply chemical-analysis ideas."], ["4.9", "Chemistry of the atmosphere", "Learn and apply atmospheric chemistry ideas."], ["4.10", "Using resources", "Learn and apply resource-use and sustainability ideas."]],
  },
  physics: {
    code: "8463", name: "GCSE Physics",
    paper1: [["4.1", "Energy", "Learn and apply energy stores, transfers, conservation and efficiency."], ["4.2", "Electricity", "Learn and apply electrical circuits, power and energy ideas."], ["4.3", "Particle model of matter", "Learn and apply the particle model and changes of state."], ["4.4", "Atomic structure", "Learn and apply atomic structure and nuclear-radiation ideas."]],
    paper2: [["4.5", "Forces", "Learn and apply forces, motion and momentum ideas."], ["4.6", "Waves", "Learn and apply wave behaviour and electromagnetic-spectrum ideas."], ["4.7", "Magnetism and electromagnetism", "Learn and apply magnetism, motors and induction ideas."], ["4.8", "Space physics", "Learn and apply orbital motion, stars and cosmology ideas."]],
  },
};

const topicIds: Record<string, string> = {
  "biology:Cell biology": "b-cells", "biology:Organisation": "b-organisation", "biology:Infection and response": "b-infection", "biology:Bioenergetics": "b-bioenergetics", "biology:Homeostasis and response": "b-homeostasis", "biology:Inheritance, variation and evolution": "b-inheritance", "biology:Ecology": "b-ecology",
  "chemistry:Atomic structure and the periodic table": "c-atomic", "chemistry:Bonding, structure, and the properties of matter": "c-bonding", "chemistry:Quantitative chemistry": "c-quant", "chemistry:Chemical changes": "c-changes", "chemistry:The rate and extent of chemical change": "c-rates", "chemistry:Organic chemistry": "c-organic", "chemistry:Chemical analysis": "c-analysis", "chemistry:Chemistry of the atmosphere": "c-atmosphere",
  "physics:Energy": "p-energy", "physics:Electricity": "p-electricity", "physics:Particle model of matter": "p-particles", "physics:Atomic structure": "p-atomic", "physics:Forces": "p-forces", "physics:Waves": "p-waves", "physics:Magnetism and electromagnetism": "p-magnetism", "physics:Space physics": "p-space",
};

export const aqaSeparateScienceSpecifications: CurriculumSpecification[] = (Object.keys(definitions) as SubjectKey[]).map((subjectKey) => ({
  id: `aqa-gcse-${subjectKey}-${definitions[subjectKey].code}`,
  examBoard: "AQA", qualification: definitions[subjectKey].name, code: definitions[subjectKey].code, subjectKey, version, sourceUrl: sources[subjectKey], retrievedAt,
}));

export const aqaSeparateSciencePoints: SpecificationPoint[] = (Object.keys(definitions) as SubjectKey[]).flatMap((subjectKey) => {
  const definition = definitions[subjectKey];
  return ([1, 2] as const).flatMap((paper) => (paper === 1 ? definition.paper1 : definition.paper2).map(([section, topic, statement]) => ({
    id: `aqa-${definition.code}-${section.replace(".", "-")}`,
    specificationId: `aqa-gcse-${subjectKey}-${definition.code}`,
    examBoard: "AQA", qualification: definition.name, specificationCode: definition.code, subjectKey, paper, topic, subtopic: topic, statement,
    tier: "both" as const, requiredPracticalTags: [], mathematicalTags: topic === "Quantitative chemistry" ? ["mathematical requirements"] : [], workingScientificallyTags: ["working scientifically"],
    sourceUrl: sources[subjectKey], sourceSection: `Section ${section}: ${topic}`, curriculumVersion: version, retrievedAt, topicId: topicIds[`${subjectKey}:${topic}`],
  })));
});

export const aqaSeparateScienceSubPoints: SpecificationSubPoint[] = aqaSeparateSciencePoints.flatMap((point) => [
  { id: `${point.id}-knowledge`, specificationPointId: point.id, subjectKey: point.subjectKey, specificationCode: point.specificationCode, paper: point.paper as 1 | 2, statement: `Recall the core knowledge for ${point.topic.toLowerCase()}.`, sourceSection: point.sourceSection },
  { id: `${point.id}-application`, specificationPointId: point.id, subjectKey: point.subjectKey, specificationCode: point.specificationCode, paper: point.paper as 1 | 2, statement: `Apply ${point.topic.toLowerCase()} ideas in an unfamiliar GCSE question.`, sourceSection: point.sourceSection },
]);

export function installedSpecification(specificationId: string) {
  return aqaSeparateScienceSpecifications.find((item) => item.id === specificationId);
}
