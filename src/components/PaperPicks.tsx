import { CalendarDays, Check, Zap } from "lucide-react";
import type { PaperPreferences } from "@/lib/blogSubscribe";
import { ARXIV_SUBJECTS, OPENVALS_TOPICS } from "@/app/papers/papersTopics";
import styles from "./SubscribeDialog.module.css";

/** Daily Papers picks: subjects, topics and how often, starting from `saved`. Read them back with `readPicks` */
export default function PaperPicks({ saved }: { saved?: PaperPreferences | null }) {
  return (
    <>
      <fieldset className={styles.choiceGroup}>
        <legend className={styles.fieldLabel}>
          Subjects <span className={styles.hint}>Empty means all</span>
        </legend>
        <div className={styles.chips}>
          {ARXIV_SUBJECTS.map((s) => (
            <label key={s.code} className={styles.chip} title={s.name}>
              <input type="checkbox" name="subjects" value={s.code} defaultChecked={saved?.subjects.includes(s.code)} className={styles.chipInput} />
              <Check size={14} strokeWidth={2.5} className={styles.chipCheck} aria-hidden="true" />
              {s.name}
              <span className={styles.chipCode}>{s.code}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.choiceGroup}>
        <legend className={styles.fieldLabel}>
          Topics <span className={styles.hint}>Empty means all</span>
        </legend>
        <div className={styles.chips}>
          {OPENVALS_TOPICS.map((t) => (
            <label key={t.label} className={styles.chip}>
              <input type="checkbox" name="topics" value={t.label} defaultChecked={saved?.topics.includes(t.label)} className={styles.chipInput} />
              <Check size={14} strokeWidth={2.5} className={styles.chipCheck} aria-hidden="true" />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.choiceGroup}>
        <legend className={styles.fieldLabel}>How often</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input type="radio" name="frequency" value="daily" defaultChecked={saved?.frequency !== "weekly"} className={styles.chipInput} />
            <Zap size={18} className={styles.optionIcon} aria-hidden="true" />
            <span className={styles.optionText}>
              <span className={styles.optionTitle}>Daily</span>
              <span className={styles.optionDesc}>With each arXiv listing</span>
            </span>
          </label>
          <label className={styles.option}>
            <input type="radio" name="frequency" value="weekly" defaultChecked={saved?.frequency === "weekly"} className={styles.chipInput} />
            <CalendarDays size={18} className={styles.optionIcon} aria-hidden="true" />
            <span className={styles.optionText}>
              <span className={styles.optionTitle}>Weekly</span>
              <span className={styles.optionDesc}>One digest on Saturday</span>
            </span>
          </label>
        </div>
      </fieldset>
    </>
  );
}

export const readPicks = (data: FormData): PaperPreferences => ({
  subjects: data.getAll("subjects").map(String),
  topics: data.getAll("topics").map(String),
  frequency: data.get("frequency") === "weekly" ? "weekly" : "daily",
});
