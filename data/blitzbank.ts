export type BlitzSubject = "Biology" | "Chemistry" | "Mathematics";

export interface BlitzQuestion {
  id: string;
  subject: BlitzSubject;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export const BLITZ_BANK: BlitzQuestion[] = [
  {
    id: "blitz-bio-01",
    subject: "Biology",
    topic: "Biological Molecules",
    question: "Which bond is formed between two monosaccharides during a condensation reaction?",
    options: ["Glycosidic bond", "Ester bond", "Peptide bond", "Phosphodiester bond"],
    correctIndex: 0,
  },
  {
    id: "blitz-chem-01",
    subject: "Chemistry",
    topic: "Organic Analysis",
    question: "What colour precipitate forms when an aldehyde is warmed with Fehling's solution?",
    options: ["Brick-red precipitate", "Silver mirror", "White precipitate", "Cream precipitate"],
    correctIndex: 0,
  },
  {
    id: "blitz-math-01",
    subject: "Mathematics",
    topic: "Differentiation",
    question: "What is $\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\ln(3x))$?",
    options: ["$\\frac{1}{x}$", "$\\frac{3}{x}$", "$\\frac{1}{3x}$", "$3\\ln(x)$"],
    correctIndex: 0,
  },
];
