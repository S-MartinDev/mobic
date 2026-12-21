/** Respond locally to direct disclosures, without treating ordinary syllabus discussion as a crisis. */
export function needsSupport(text: string) {
  const input = text.normalize("NFKC").toLowerCase().replace(/[’']/g, "").replace(/\s+/g, " ");
  return /\b(?:kill(?:ing)? myself|i (?:am |want to |might |plan to )?(?:commit(?:ting)? suicide|feel suicidal)|i (?:cant|cannot) (?:keep myself safe|go on)|(?:end|take|ending|taking) my (?:own )?life|(?:want|wanna|wish|plan|going) (?:to )?die|(?:dont|do not) want to (?:be alive|live)|(?:im|i am|i feel|feeling) suicidal|(?:having|have) suicidal thoughts|(?:cut|hurt|harm)(?:ting|ing)? myself|(?:i|im|ive) (?:want to |might |keep |am |have |been )?self[ -]?harm(?:ing|ed)?|how (?:can|do|should) i (?:self[ -]?harm|commit suicide))\b/.test(input);
}

export const supportMessage = "I’m glad you told me. Your safety comes first. If you might act soon, have taken something or have already hurt yourself, call local emergency services now or ask someone nearby to call. Move away from anything you could use to hurt yourself and stay with someone you trust. Tell a trusted adult, teacher or health professional today. You can show them this message if speaking feels hard. Are you safe right now, and can you get someone to stay with you?";
