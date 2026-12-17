const Toggle = ({
  checked = false,
  onChange,
  disabled = false,
  size = "md", // 'sm' | 'md' | 'lg'
  label = "",
  className = "",
}) => {
  const sizes = {
    sm: {
      track: "w-8 h-4",
      knob: "w-3 h-3",
      translate: "translate-x-4",
    },
    md: {
      track: "w-10 h-5",
      knob: "w-4 h-4",
      translate: "translate-x-5",
    },
    lg: {
      track: "w-12 h-6",
      knob: "w-5 h-5",
      translate: "translate-x-6",
    },
  };

  const currentSize = sizes[size];

  return (
    <label
      className={`inline-flex items-center gap-2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"} ${className}`}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`
          relative inline-flex items-center rounded-full transition-all duration-200 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-offset-2
          ${currentSize.track}
          ${checked
            ? "bg-emerald-500 focus:ring-emerald-500"
            : "bg-gray-300 focus:ring-gray-400"
          }
          ${disabled ? "opacity-50" : ""}
        `}
      >
        <span
          className={`
            inline-block rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out
            ${currentSize.knob}
            ${checked ? currentSize.translate : "translate-x-0.5"}
          `}
        />
      </button>
      {label && (
        <span className={`text-sm font-medium ${disabled ? "text-gray-400" : "text-gray-700"}`}>
          {label}
        </span>
      )}
    </label>
  );
};

export default Toggle;
