// The personal values the archived sites (public/archive/v1, v2, v3) hardcode, and the profile field
// each one now comes from (D46). One row per spelling the archives use.

const compactPhone = (phone) => phone.replace(/\s/g, ''); // as v3's own tel: links build it
const longDate = (iso) =>
  new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
const link = (label) => (profile) =>
  profile.links?.find((row) => row.label.toLowerCase() === label)?.url ?? null;

// A URL must not be followed by more path, so project links such as github.com/Long18/FlappyBird stay.
const urlEnd = '(?!/?[\\w-])';

export const archiveProfileMap = [
  { old: 'Lê Nguyễn Thành Long', value: (p) => p.full_name },
  { old: 'Le Nguyen Thanh Long', value: (p) => p.full_name },
  { old: 'us.thanhlong18@gmail.com', value: (p) => p.email },
  { old: '+84 918 399 443', value: (p) => p.phone },
  { old: '+84918399443', value: (p) => p.phone && compactPhone(p.phone) },
  { old: 'tel:84918399443', value: (p) => p.phone && `tel:${compactPhone(p.phone).replace(/^\+/, '')}` },
  { old: 'June 18, 2000', value: (p) => p.birthday && longDate(p.birthday) },
  { old: '2000-06-18', value: (p) => p.birthday },
  // Only the profile's own location: v3's job entries say the same city and keep it.
  {
    old: 'Ho Chi Minh City',
    value: (p) => p.location,
    before: '(?:<a>|<address>|font-medium">|phone:"[^"]{1,40}",location:"|\\\\"location\\\\":\\\\")',
    after: '(?!, )',
  },
  { old: 'https://github.com/long18', value: link('github'), after: urlEnd },
  { old: 'https://github.com/Long18', value: link('github'), after: urlEnd },
  { old: 'https://www.linkedin.com/in/william186/', value: link('linkedin'), after: urlEnd },
  { old: 'https://www.facebook.com/William.2418/', value: link('facebook'), after: urlEnd },
  { old: 'https://twitter.com/Willlee186', value: link('twitter'), after: urlEnd },
  { old: 'https://twitter.com/willlee186', value: link('twitter'), after: urlEnd },
];

/** The rows whose profile value is set; a null or empty field keeps the archived value. */
export function archiveReplacements(profile) {
  return archiveProfileMap.flatMap((row) => {
    const value = row.value(profile);
    return value ? [{ old: row.old, value, before: row.before, after: row.after }] : [];
  });
}
