import type { Project } from "@/data/facts";

/** Under every "I do this": the project that shows it. */
export const Proof = ({ of, children }: { of: Project; children?: React.ReactNode }) => (
  <p className="proof">
    <em>For example</em> <b>{of.name}</b> <span>{children ?? of.line}</span>
  </p>
);
