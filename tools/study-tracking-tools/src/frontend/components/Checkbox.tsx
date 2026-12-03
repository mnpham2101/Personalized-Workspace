import React from "react";
import { colors, radii, transitions } from "../theme";

interface CheckboxProps {
  checked: boolean;
  size?: number;
  onChange?: (checked: boolean) => void;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  size = 16,
  onChange,
}) => {
  const style: React.CSSProperties = {
    width: size,
    height: size,
    minWidth: size,
    borderRadius: radii.sm,
    border: `1.5px solid ${checked ? colors.checkboxCheckedBorder : colors.checkboxBorder}`,
    backgroundColor: checked ? colors.checkboxCheckedBg : colors.checkboxBg,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: `all ${transitions.fast}`,
    flexShrink: 0,
  };

  return (
    <span
      style={style}
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked);
      }}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onChange?.(!checked);
        }
      }}
    >
      {checked && (
        <svg
          width={size * 0.65}
          height={size * 0.65}
          viewBox="0 0 12 12"
          fill="none"
          stroke={colors.checkmark}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="2,6 5,9 10,3" />
        </svg>
      )}
    </span>
  );
};
