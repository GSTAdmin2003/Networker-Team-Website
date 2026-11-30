import styles from "./SkipLink.module.css";

/** First focusable element on every page: jumps past the header to <main id="top">. */
export function SkipLink({ label }: { label: string }) {
  return (
    <a href="#top" className={styles.skipLink}>
      {label}
    </a>
  );
}
