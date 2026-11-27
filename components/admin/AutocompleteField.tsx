// components/admin/AutocompleteField.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import { normalizeArabic } from "@/lib/arabic";

export default function AutocompleteField({
  table, value, onChange, label, placeholder,
}: {
  table: "families" | "fronts" | "military_units";
  value: string; onChange: (v: string) => void;
  label: string; placeholder?: string;
}) {
  const [opts, setOpts] = useState<{ name: string; martyrs_count?: number }[]>([]);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      const q = normalizeArabic(value);
      if (q.length < 1) return setOpts([]);
      const { data } = await supabase().from(table)
        .select(table === "families" ? "name, martyrs_count" : "name")
        .ilike("name_norm", `%${q}%`).limit(8);
      setOpts((data as { name: string; martyrs_count?: number }[] | null) ?? []);
    }, 220);
    return () => clearTimeout(t);
  }, [value, table]);

  useEffect(() => {
    const h = (e: MouseEvent) =>
      !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const exact = opts.some(o => normalizeArabic(o.name) === normalizeArabic(value));

  return (
    <div ref={box} className="relative">
      <label className="mb-2 block text-xs text-gold-200/60">{label}</label>
      <input
        value={value} placeholder={placeholder} autoComplete="off"
        onChange={e => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="w-full rounded-xl border border-gold-500/20 bg-night-900/60 px-4 py-3
                   text-sm outline-none focus:border-gold-500/60" />

      {open && (opts.length > 0 || (value.trim() && !exact)) && (
        <ul className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl
                       border border-gold-500/25 bg-night-900 shadow-2xl">
          {opts.map(o => (
            <li key={o.name}>
              <button type="button"
                onClick={() => { onChange(o.name); setOpen(false); }}
                className="flex w-full items-center justify-between px-4 py-2.5 text-right
                           text-sm text-gold-200/85 hover:bg-gold-500/12">
                <span>{o.name}</span>
                {o.martyrs_count != null && (
                  <span className="text-[10px] text-gold-500 tabular-nums">
                    {o.martyrs_count} شهيد
                  </span>
                )}
              </button>
            </li>
          ))}
          {value.trim() && !exact && (
            <li className="border-t border-gold-500/15">
              <button type="button" onClick={() => setOpen(false)}
                className="w-full px-4 py-2.5 text-right text-xs text-emerald-400
                           hover:bg-emerald-500/10">
                ➕ إضافة «{value}» كقيمة جديدة
              </button>
            </li>
          )}
        </ul>
      )}
      {!exact && value.trim() && (
        <p className="mt-1.5 text-[10px] text-flame-300/70">
          ⚠️ قيمة جديدة — تأكد من الإملاء لتفادي التكرار
        </p>
      )}
    </div>
  );
}
