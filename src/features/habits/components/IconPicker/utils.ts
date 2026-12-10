/** @returns the index of the option the arrow, Home or End key moves to, or null for other keys */
export const getNextIndex = (key: string, index: number, count: number): number | null => {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return (index + 1) % count;
    case "ArrowLeft":
    case "ArrowUp":
      return (index - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
};

/** @returns the Font Awesome name as words, e.g. "person-running" -> "person running" */
export const getIconLabel = (name: string): string => name.replaceAll("-", " ");
