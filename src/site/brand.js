/**
 * The few facts about the business that show up around the site.
 * Change them here, not in the pages.
 */
export const BRAND = {
  name: 'Wyzcon Worlds',
  company: 'Wyzcon',
  // Where teachers and schools write to. Leave it empty and the site says
  // "ordering opens soon" instead of showing a button that goes nowhere.
  contactEmail: '',
};

export const mailto = (subject) =>
  BRAND.contactEmail ? `mailto:${BRAND.contactEmail}?subject=${encodeURIComponent(subject)}` : null;
