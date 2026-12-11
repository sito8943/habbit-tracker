import { useTrack } from "@sito/feature-usage/react";
import type { FocusHabitFeature } from "./types";

/** `const track = useTrackFeature(); track("habit.create")`: typed to the Focus Habit catalogue */
export const useTrackFeature = () => useTrack<FocusHabitFeature>();
