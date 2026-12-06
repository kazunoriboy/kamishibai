import { useId, type ReactNode } from "react";

export function Button({
  label,
  onClick,
  disabled = false,
  variant = "default",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "default" | "primary";
}) {
  return (
      <button
        type="button"
        className={variant === "primary" ? "btn primary" : "btn"}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
      >
        {label}
      </button>
  );
}

export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="select">
      <span className="select-label">{label}</span>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Table({ columns, rows, wide = false }: { columns: readonly string[]; rows: readonly (readonly string[])[]; wide?: boolean }) {
  return (
    <div className="table-wrap">
      <table className={wide ? "table wide" : "table"}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Callout({ lead, children }: { lead?: string; children: ReactNode }) {
  return (
    <aside className="callout">
      {lead ? <p className="callout-lead">{lead}</p> : null}
      <p>{children}</p>
    </aside>
  );
}

export function Section({ heading, children, className }: { heading: string; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <section className={className ? `block ${className}` : "block"} aria-labelledby={id}>
      <h2 id={id}>{heading}</h2>
      {children}
    </section>
  );
}
