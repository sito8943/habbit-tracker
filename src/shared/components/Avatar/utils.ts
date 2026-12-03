/**
 * @param name - a name or an email
 * @returns up to two initials, upper case ("Ana Pérez" → "AP", "sito@x.com" → "S")
 */
export const getInitials = (name: string): string =>
  name
    .split("@")[0]
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
