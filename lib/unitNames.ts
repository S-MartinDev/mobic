/**
 * Short names for the long unit headings in the specifications ("3.6 Organisms respond to changes in their internal
 * and external environments"). Used where space is tight, such as the topic tree. The full name stays on the topic page
 * and as a tooltip. A unit with no entry here is shown in full.
 */
const SHORT: Record<string, string> = {
  // AQA Biology
  "3.3 Organisms exchange substances with their environment": "3.3 Exchange with the environment",
  "3.4 Genetic information, variation and relationships between organisms": "3.4 Genetics and variation",
  "3.5 Energy transfers in and between organisms": "3.5 Energy transfers",
  "3.6 Organisms respond to changes in their internal and external environments": "3.6 Responding to change",
  "3.7 Genetics, populations, evolution and ecosystems": "3.7 Genetics, evolution, ecosystems",
  // AQA Economics
  "4.1.1 Economic methodology and the economic problem": "4.1.1 The economic problem",
  "4.1.3 Price determination in a competitive market": "4.1.3 Price determination",
  "4.1.5 Perfect competition, imperfectly competitive markets and monopoly": "4.1.5 Competition and monopoly",
  "4.1.7 The distribution of income and wealth: poverty and inequality": "4.1.7 Income, wealth and poverty",
  "4.1.8 The market mechanism, market failure and government intervention": "4.1.8 Market failure and intervention",
  "4.2.1 The measurement of macroeconomic performance": "4.2.1 Measuring performance",
  "4.2.2 How the macroeconomy works – circular flow, AD/AS and related concepts": "4.2.2 How the macroeconomy works",
  // OCR Computer Science
  "1.1 The characteristics of contemporary processors, input, output and storage devices": "1.1 Processors, input, output and storage",
  "1.4 Data types, data structures and algorithms": "1.4 Data types and structures",
  "1.5 Legal, moral, cultural and ethical issues": "1.5 Legal, moral and ethical issues",
  // Edexcel Maths
  "Pure 3 Coordinate geometry in the (x, y) plane": "Pure 3 Coordinate geometry",
};

export const unitLabel = (unit: string): string => SHORT[unit] ?? unit;
