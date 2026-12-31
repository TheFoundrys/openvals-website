import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ToolFrame from "../ToolFrame";
import PasswordCheck from "./PasswordCheck";
import tools from "../tools.module.css";
import styles from "../toolPage.module.css";

export const metadata: Metadata = pageMetadata("/tools/password-check");

export default function PasswordCheckPage() {
  return (
    <ToolFrame title="Password check" lead="See whether a password has appeared in a known data breach.">
      <PasswordCheck />
      <section className={tools.group}>
        <h2>Your password stays on your device</h2>
        <p className={tools.empty}>
          Your browser turns the password into a code and sends only the first 5 of its 40 characters. OpenVals never
          receives the password, and nothing is saved.
        </p>
      </section>
      <p className={tools.notice}>
        The list of leaked passwords comes from{" "}
        <a
          href="https://haveibeenpwned.com/Passwords"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          Have I Been Pwned
        </a>
        , where you can also check an email address.
      </p>
    </ToolFrame>
  );
}
