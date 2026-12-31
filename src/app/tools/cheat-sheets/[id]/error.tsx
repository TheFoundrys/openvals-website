"use client";

import ToolFrame from "../../ToolFrame";
import styles from "../../toolPage.module.css";

export default function SheetError({ reset }: { reset: () => void }) {
  return (
    <ToolFrame title="This cheat sheet didn’t load" lead="Please try again in a moment." back={{ href: "/tools/cheat-sheets", label: "Cheat sheets" }}>
      <div className={styles.tool}>
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={reset}>
            Try again
          </button>
        </div>
      </div>
    </ToolFrame>
  );
}
