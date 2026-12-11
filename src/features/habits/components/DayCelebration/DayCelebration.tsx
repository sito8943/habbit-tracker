import { useTranslation } from "react-i18next";
import { useDayCelebration } from "@/features/habits/hooks";
import { PIECE_COUNT, getPieceStyle } from "./utils";
import "./styles.css";

/** "Good job!" card with a confetti burst when today's last habit is checked; never blocks input */
const DayCelebration = () => {
  const { t } = useTranslation("habits");
  const visible = useDayCelebration();

  return (
    <div role="status" aria-live="polite" className="day-celebration" data-visible={visible}>
      {visible ? (
        <>
          <div className="day-celebration__confetti" aria-hidden="true">
            {Array.from({ length: PIECE_COUNT }, (_, index) => (
              <span key={index} className="day-celebration__piece" style={getPieceStyle(index)} />
            ))}
          </div>
          <div className="day-celebration__card">
            <p className="day-celebration__title">{t("celebration.title")}</p>
            <p className="day-celebration__message">{t("celebration.message")}</p>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default DayCelebration;
