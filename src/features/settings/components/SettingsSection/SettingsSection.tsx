import { useId } from "react";
import type { SettingsSectionProps } from "./types";
import "./styles.css";

/** A titled block of the Settings page */
const SettingsSection = ({ title, children }: SettingsSectionProps) => {
  const titleId = useId();

  return (
    <section className="settings-section" aria-labelledby={titleId}>
      <h2 id={titleId} className="settings-section__title">
        {title}
      </h2>
      <div className="settings-section__body">{children}</div>
    </section>
  );
};

export default SettingsSection;
