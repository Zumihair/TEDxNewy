import React from "react";

type BaseProps = {
  label: string;
  name: string;
  required?: boolean;
  hint?: string;
};

type InputProps = BaseProps & {
  type?: "text" | "email" | "tel" | "url";
  placeholder?: string;
  /** A prefilled value; with readOnly it is shown but not editable (still submitted). */
  defaultValue?: string;
  readOnly?: boolean;
};

type TextareaProps = BaseProps & {
  textarea: true;
  placeholder?: string;
  rows?: number;
};

type SelectProps = BaseProps & {
  select: true;
  options: string[];
};

export default function FormField(
  props: InputProps | TextareaProps | SelectProps
) {
  const { label, name, required, hint } = props;
  // Square 6px fields with an outline dark enough to see (3:1 on white).
  const base =
    "mt-2.5 w-full rounded-[6px] border border-[#767676] bg-white px-4 py-3.5 text-[16px] font-medium text-black transition placeholder:text-[#6b6b6b] focus:border-black focus:outline-none focus:ring-[3px] focus:ring-[#e62b1e]/30";

  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="font-sans text-[13.5px] font-bold text-black">
          {label}
          {required && <span className="ml-1 text-[#e62b1e]">*</span>}
        </span>
        {hint && (
          <span
            className="font-ui text-[13px] font-semibold text-[#555]"
          >
            {hint}
          </span>
        )}
      </span>
      {"textarea" in props ? (
        <textarea
          name={name}
          required={required}
          rows={props.rows ?? 5}
          placeholder={props.placeholder}
          className={base}
        />
      ) : "select" in props ? (
        <select
          name={name}
          required={required}
          className={base}
          defaultValue=""
        >
          <option value="" disabled>
            Select…
          </option>
          {props.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          type={props.type ?? "text"}
          required={required}
          placeholder={props.placeholder}
          defaultValue={props.defaultValue}
          readOnly={props.readOnly}
          className={base + (props.readOnly ? " !bg-[#f1f1f1]" : "")}
        />
      )}
    </label>
  );
}
