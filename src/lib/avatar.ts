export interface AvatarAccountLike {
  id?: string | null;
  email?: string | null;
  fullName?: string | null;
  username?: string | null;
  type?: string | null;
  avatarUrl?: string | null;
}

const LEGACY_STOCK_AVATAR_RE =
  /^\/images\/(home\/figma\/avatar-\d+\.png|student\/img(_\d+)?\.png|about\/avatar_\d+\.jpg)$/i;

const LEARNER_PALETTES: Array<[string, string]> = [
  ["#0891b2", "#0284c7"],
  ["#2563eb", "#4f46e5"],
  ["#0d9488", "#059669"],
  ["#7c3aed", "#6366f1"],
  ["#0369a1", "#0f766e"],
  ["#4338ca", "#1d4ed8"],
  ["#0f766e", "#047857"],
  ["#1e40af", "#0891b2"],
];

const INSTRUCTOR_PALETTE: [string, string] = ["#0f172a", "#0891b2"];

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getAccountInitials(account?: AvatarAccountLike | null): string {
  const raw =
    account?.fullName?.trim() ||
    account?.username?.trim() ||
    account?.email?.split("@")[0]?.trim() ||
    "AI";
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  }
  return raw.slice(0, 2).toUpperCase();
}

export function buildStandardAvatarDataUri(
  account?: AvatarAccountLike | null,
): string {
  const seed = (
    account?.email ||
    account?.id ||
    account?.fullName ||
    account?.username ||
    "ai-study-hub-user"
  )
    .trim()
    .toLowerCase();

  const isStaff =
    account?.type === "instructor" || account?.type === "admin";
  const [from, to] = isStaff
    ? INSTRUCTOR_PALETTE
    : LEARNER_PALETTES[hashSeed(seed) % LEARNER_PALETTES.length];
  const initials = getAccountInitials(account).replace(/[<>&"']/g, "");
  const gradId = `g${hashSeed(seed).toString(36)}`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="${initials}"><defs><linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs><rect width="128" height="128" rx="64" fill="url(#${gradId})"/><circle cx="64" cy="64" r="58" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/><text x="64" y="68" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-family="Inter,system-ui,-apple-system,Segoe UI,sans-serif" font-size="46" font-weight="700" letter-spacing="1">${initials}</text></svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Returns the user's custom uploaded avatar if present, otherwise a deterministic
 * standardized SVG monogram avatar unique to that account.
 */
export function getAccountAvatar(account?: AvatarAccountLike | null): string {
  const custom = account?.avatarUrl?.trim();
  if (custom && !LEGACY_STOCK_AVATAR_RE.test(custom)) {
    return custom;
  }
  return buildStandardAvatarDataUri(account);
}
