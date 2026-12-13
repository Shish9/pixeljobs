/**
 * The guided Service request collects a need, an optional deadline and an optional IQD budget.
 * They are stored exactly as before, in the one `message` column of `service_requests`, so a
 * guided request is the same Service request the freelancer already knows how to read.
 */
export type RequestBrief = { need: string; deadline: string | null; budget: number | null };

export function composeRequestMessage(brief: RequestBrief, labels: { deadline: string; budget: string }): string {
  const lines: string[] = [];
  if (brief.deadline) lines.push(`${labels.deadline}: ${brief.deadline}`);
  if (brief.budget !== null) lines.push(`${labels.budget}: ${brief.budget.toLocaleString("en-US")} IQD`);
  return lines.length ? `${brief.need}\n\n${lines.join("\n")}` : brief.need;
}
