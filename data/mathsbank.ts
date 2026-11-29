import type { ExamQuestion } from "./biologybank";

export const CHEMISTRY_BANK: ExamQuestion[] = [
  {
    id: "chem-t1-01",
    subject: "chemistry",
    year: 12,
    topic: "3.1 Physical chemistry",
    marks: 3,
    question: "A $25.0\\text{ cm}^3$ sample of $0.140\\text{ mol dm}^{-3}$ hydrochloric acid reacts completely with $21.5\\text{ cm}^3$ of sodium hydroxide solution. Calculate the concentration, in $\\text{mol dm}^{-3}$, of the sodium hydroxide solution. [3 marks]",
    modelAnswer: "Moles of $\\ce{HCl} = 0.140 \\times \\frac{25.0}{1000} = 3.50 \\times 10^{-3}\\text{ mol}$. Since the reaction ratio $\\ce{HCl : NaOH}$ is $1:1$, moles of $\\ce{NaOH} = 3.50 \\times 10^{-3}\\text{ mol}$. Concentration of $\\ce{NaOH} = \\frac{3.50 \\times 10^{-3}}{0.0215} = 0.163\\text{ mol dm}^{-3}$ (3 s.f.).",
    markScheme: [
      "$n(\\ce{HCl}) = 0.140 \\times 0.0250 = 3.50 \\times 10^{-3}\\text{ mol}$ (1).",
      "Recognises $1:1$ molar ratio so $n(\\ce{NaOH}) = 3.50 \\times 10^{-3}\\text{ mol}$ (1).",
      "$[\\ce{NaOH}] = \\frac{3.50 \\times 10^{-3}}{0.0215} = 0.163\\text{ mol dm}^{-3}$ (accept $0.1628$) (1)."
    ]
  },
  {
    id: "chem-t2-01",
    subject: "chemistry",
    year: 12,
    topic: "3.2 Inorganic chemistry",
    marks: 3,
    question: "Explain why the first ionisation energy decreases down Group 2 from magnesium to barium. [3 marks]",
    modelAnswer: "Going down Group 2 from magnesium to barium, the atoms have more electron shells, so the atomic radius increases and there is greater electron shielding. Although the nuclear charge increases, this is outweighed by the increased distance and shielding, resulting in a weaker electrostatic attraction between the nucleus and the outer electron, so less energy is required to remove it.",
    markScheme: [
      "Atoms have **more electron shells** / **larger atomic radius** down the group (1).",
      "**Increased shielding** by inner electrons outweighs the increase in nuclear charge (1).",
      "**Weaker electrostatic attraction** between the nucleus and the outer electron, so less energy is needed to remove it (1)."
    ]
  },
  {
    id: "chem-t3-01",
    subject: "chemistry",
    year: 13,
    topic: "3.3 Organic chemistry",
    marks: 4,
    question: "Benzene reacts with ethanoyl chloride ($\\ce{CH3COCl}$) in the presence of an anhydrous aluminium chloride catalyst.\n(a) Name the mechanism for this reaction. [1 mark]\n(b) Write an equation to show how the reactive electrophile is generated from ethanoyl chloride and aluminium chloride, and name the organic product formed. [3 marks]",
    modelAnswer: "(a) Electrophilic substitution.\n(b) $\\ce{CH3COCl + AlCl3 -> CH3CO+ + AlCl4-}$. The organic product formed is phenylethanone.",
    markScheme: [
      "(a) **Electrophilic substitution** (1).",
      "(b) Equation: $\\ce{CH3COCl + AlCl3 -> CH3CO+ + AlCl4-}$ (1 mark for correct species, 1 mark for charges/balancing).",
      "(b) Organic product: **phenylethanone** (accept acetophenone) (1)."
    ]
  }
];
