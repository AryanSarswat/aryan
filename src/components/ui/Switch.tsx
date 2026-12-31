interface SwitchProps {
  /** What is on when the switch is on, such as "Dark mode". */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Draws a moon (on) or a sun (off) in the knob. */
  dayNight?: boolean;
}

/** An on/off setting that applies at once: a sliding knob, as on a phone. */
export default function Switch({ label, checked, onChange, dayNight }: SwitchProps) {
  return (
    <button type="button" role="switch" className="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}>
      <span className="switch__track">
        <span className="switch__knob">
          {dayNight && (
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              {checked ? (
                <path d="M13.5 10A6 6 0 0 1 6 2.5a6 6 0 1 0 7.5 7.5z" fill="currentColor" />
              ) : (
                <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="8" cy="8" r="3" fill="currentColor" stroke="none" />
                  <path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06" />
                </g>
              )}
            </svg>
          )}
        </span>
      </span>
    </button>
  );
}
