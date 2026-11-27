// components/admin/FormFields.tsx
"use client";
import { memo } from "react";

/* ═══════════ الأصناف المشتركة ═══════════ */

export const inp =
  "w-full rounded-xl border border-gold-500/20 bg-night-900/60 px-4 py-3 " +
  "text-sm text-gold-200 outline-none transition " +
  "placeholder:text-gold-200/25 focus:border-gold-500/60 " +
  "focus:shadow-[0_0_0_3px_rgba(201,162,39,.10)] disabled:opacity-40";

const lbl = "mb-2 block text-xs text-gold-200/60";
const hintCls = "mt-1.5 text-[10px] text-gold-200/35";

/* ═══════════ الأنواع ═══════════ */

type Base<T> = {
  label: string;
  value: T | null | undefined;
  onChange: (v: T) => void;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
};

const Label = ({ text, required }: { text: string; required?: boolean }) => (
  <label className={lbl}>
    {text}
    {required && <span className="text-flame-300"> *</span>}
  </label>
);

/* ═══════════ 1) حقل نصي ═══════════ */

export const TextField = memo(function TextField({
  label, value, onChange, hint, required, disabled,
  type = "text", placeholder, dir, max,
}: Base<any> & {
  type?: "text" | "date" | "number" | "tel" | "email" | "url";
  placeholder?: string;
  dir?: "rtl" | "ltr";
  max?: number;
}) {
  return (
    <div>
      <Label text={label} required={required} />
      <input
        type={type}
        className={inp}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={max}
        dir={dir ?? (["date", "number", "tel", "email", "url"].includes(type) ? "ltr" : undefined)}
        value={value ?? ""}
        onChange={(e) => {
          const v = e.target.value;
          onChange(type === "number" ? (v === "" ? null : Number(v)) : v);
        }}
      />
      {hint && <p className={hintCls}>{hint}</p>}
    </div>
  );
});

/* ═══════════ 2) منطقة نص طويل ═══════════ */

export const AreaField = memo(function AreaField({
  label, value, onChange, hint, required, disabled,
  placeholder, rows = 5, max = 6000,
}: Base<string> & { placeholder?: string; rows?: number; max?: number }) {
  const len = (value ?? "").length;
  const near = len > max * 0.9;

  return (
    <div>
      <Label text={label} required={required} />
      <textarea
        rows={rows}
        maxLength={max}
        disabled={disabled}
        className={`${inp} resize-y leading-loose`}
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="mt-1 flex items-center justify-between">
        {hint ? <p className={hintCls}>{hint}</p> : <span />}
        <p className={`text-[10px] tabular-nums ${near ? "text-flame-300" : "text-gold-200/30"}`}>
          {len.toLocaleString("ar-EG")} / {max.toLocaleString("ar-EG")}
        </p>
      </div>
    </div>
  );
});

/* ═══════════ 3) قائمة منسدلة ═══════════ */

export const SelectField = memo(function SelectField({
  label, value, onChange, hint, required, disabled,
  options, placeholder = "— اختر —",
}: Base<any> & {
  options: { v: string | number; l: string }[];
  placeholder?: string;
}) {
  return (
    <div>
      <Label text={label} required={required} />
      <select
        className={inp}
        disabled={disabled}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? null : e.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.v} value={o.v}>{o.l}</option>
        ))}
      </select>
      {hint && <p className={hintCls}>{hint}</p>}
    </div>
  );
});

/* ═══════════ 4) مربع اختيار ═══════════ */

export const CheckField = memo(function CheckField({
  label, value, onChange, hint, disabled,
}: Base<boolean>) {
  return (
    <div>
      <label className="flex cursor-pointer items-center gap-3 text-sm text-gold-200/85">
        <input
          type="checkbox"
          disabled={disabled}
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 shrink-0 accent-[#C9A227]"
        />
        {label}
      </label>
      {hint && <p className={`${hintCls} pr-7`}>{hint}</p>}
    </div>
  );
});

/* ═══════════ 5) أزرار خيارات (بدل القائمة للخيارات القليلة) ═══════════ */

export const ChipsField = memo(function ChipsField({
  label, value, onChange, hint, options,
}: Base<string> & { options: { v: string; l: string }[] }) {
  return (
    <div>
      <Label text={label} />
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = value === o.v;
          return (
            <button
              key={o.v}
              type="button"
              onClick={() => onChange(o.v)}
              className={`rounded-full px-4 py-2 text-xs transition ${
                active
                  ? "bg-gold-500 font-bold text-night-950"
                  : "border border-gold-500/25 text-gold-200/65 hover:border-gold-500/60"
              }`}
            >
              {o.l}
            </button>
          );
        })}
      </div>
      {hint && <p className={hintCls}>{hint}</p>}
    </div>
  );
});

/* ═══════════ 6) عناصر تخطيط مساعدة ═══════════ */

export const FormSection = memo(function FormSection({
  title, icon, description, children,
}: {
  title: string;
  icon?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-display text-lg text-gold-300">
          {icon && <span className="ml-2">{icon}</span>}
          {title}
        </h3>
        {description && (
          <p className="mt-1 text-[11px] leading-relaxed text-gold-200/40">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
});

export const Divider = () => <div className="h-px bg-gold-500/15" />;

export const FieldGrid = ({
  cols = 2, children,
}: { cols?: 2 | 3 | 4; children: React.ReactNode }) => (
  <div className={`grid gap-4 ${
    cols === 2 ? "md:grid-cols-2" : cols === 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4"
  }`}>
    {children}
  </div>
);
