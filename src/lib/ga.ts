/** Public GA4 measurement ID. Overridable with PUBLIC_GA_MEASUREMENT_ID. */
export const GA_MEASUREMENT_ID = "G-LFGHLVCLPP";

const ID_PATTERN = /^G-[A-Z0-9]+$/;

export function resolveGaMeasurementId(
  env: { PUBLIC_GA_MEASUREMENT_ID?: string; CF_PAGES_BRANCH?: string } = {
    PUBLIC_GA_MEASUREMENT_ID: process.env.PUBLIC_GA_MEASUREMENT_ID,
    CF_PAGES_BRANCH: process.env.CF_PAGES_BRANCH,
  },
): string {
  const override = env.PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
  const explicit = override.length > 0;
  if (!explicit && env.CF_PAGES_BRANCH !== "main") return "";
  const id = explicit ? override : GA_MEASUREMENT_ID;
  return ID_PATTERN.test(id) ? id : "";
}
