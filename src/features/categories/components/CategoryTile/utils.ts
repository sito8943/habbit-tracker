/** @returns the first letter, upper case ("?" for a blank name) */
export const getInitial = (name: string): string => {
  const [first] = Array.from(name.trim());
  return first ? first.toUpperCase() : "?";
};
