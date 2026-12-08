/** Site-wide footer copy, edited in Admin › Footer. Client-safe (no data access). */
export type FooterContent = {
  /** Shown in place of the large logo. Empty → logo. */
  brandHeadline: string;
  tradeName: string;
  representativeName: string;
  contactEmail: string;
  contactPhone: string;
  companyAddress: string;
};

export const FOOTER_FALLBACK: FooterContent = {
  brandHeadline: "",
  tradeName: "PT. Selatox Bio Pharma",
  representativeName: "Dr. Jonathan Doe",
  contactEmail: "contact@selatox.com",
  contactPhone: "+62 21 1234 5678",
  companyAddress: "Jl. Sudirman Kav 50, Jakarta Selatan 12190, Indonesia",
};
