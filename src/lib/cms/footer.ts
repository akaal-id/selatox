import { FOOTER_FALLBACK, type FooterContent } from "@/lib/cms/footer-content";
import { fetchPublicSingleton } from "@/lib/cms/repository";

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Reads the footer row. Before `sql/footer-and-video-thumbnail.sql` runs the
 * table is missing, so the footer keeps its current hard-coded copy.
 */
export async function getFooterContent(): Promise<FooterContent> {
  const row = await fetchPublicSingleton("footer");
  if (!row) return FOOTER_FALLBACK;

  // An empty field is the editor's choice to hide that line, so no per-field fallback.
  return {
    brandHeadline: text(row.brand_headline),
    tradeName: FOOTER_FALLBACK.tradeName,
    representativeName: text(row.representative_name),
    contactEmail: text(row.contact_email),
    contactPhone: text(row.contact_phone),
    companyAddress: text(row.company_address),
  };
}
