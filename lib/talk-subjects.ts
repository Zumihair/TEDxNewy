// Subjects for the /talks library filters, keyed by speaker slug.
// These are PROPOSED from the talk titles and await Will's check; they are not
// in the CMS. A talk whose speaker isn't listed here simply has no subject.
export const SUBJECTS = [
  "Health",
  "Growth",
  "Technology",
  "Work and learning",
  "Relationships",
  "Community",
] as const;

export type Subject = (typeof SUBJECTS)[number];

export const TALK_SUBJECTS: Record<string, Subject[]> = {
  "beth-gwalter": ["Growth"],
  "sam-watson": ["Growth"],
  "harry-garside": ["Growth"],
  "brittney-saunders": ["Growth", "Work and learning"],
  "kate-cashman": ["Growth"],
  "melissa-histon": ["Growth"],
  "declan-edwards": ["Growth"],
  "kelvin-kong": ["Health"],
  "ennia-jones": ["Health"],
  "daniel-beard": ["Health"],
  "dave-nixon": ["Health"],
  "tim-stewart": ["Health"],
  "trudi-boatwright": ["Health"],
  "tristan-mclindon": ["Technology"],
  "cameron-lee": ["Technology"],
  "frank-greeff": ["Technology", "Relationships"],
  "craig-smith": ["Technology", "Work and learning"],
  "charanya-ramakrishnan": ["Work and learning"],
  "stefanie-costi": ["Work and learning"],
  "magdalena-hoeller": ["Relationships"],
  "dan-ballard": ["Relationships"],
  "chloe-mcgovern": ["Community"],
  "jacob-ure": ["Community"],
  "david-sivyer": ["Community"],
  "mariam-mohammed": ["Community"],
  "heston-russell": ["Community"],
};
