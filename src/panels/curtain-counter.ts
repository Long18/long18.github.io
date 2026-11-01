/** Scroll stages after the opening gate; core segment ids '1'..'5' (see src/app/stage-for.ts). */
const STAGE_TOTAL = 5;

/** The curtain's counter, `002 / 005`; empty when `stageId` is not one of the scroll stages. */
export function curtainCounter(stageId: string): string {
  const n = Number(stageId);
  if (!Number.isInteger(n) || n < 1 || n > STAGE_TOTAL) return '';
  const pad = (value: number): string => String(value).padStart(3, '0');
  return `${pad(n)} / ${pad(STAGE_TOTAL)}`;
}
