import { useEffect, useRef, useState } from "react";
import { DEFAULT_HEATMAP_COLUMNS } from "./constants";
import { getHeatmapColumns } from "./utils";

/** Columns that fit the width of the element behind `ref` (content box, live) */
export const useHeatmapColumns = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [columns, setColumns] = useState(DEFAULT_HEATMAP_COLUMNS);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setColumns(getHeatmapColumns(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, columns };
};
