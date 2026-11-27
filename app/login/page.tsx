// app/login/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button, inputCls } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const { error } = await supabase().auth.signInWithPassword({ email, password: pass });
    setBusy(false);
    if (error) return setErr("بيانات الدخول غير صحيحة");
    router.push("/admin"); router.refresh();
  }

  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <form onSubmit={submit} className="glass gold-frame w-full max-w-sm space-y-5 p-8">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl
                           bg-gradient-to-br from-gold-500 to-gold-600 text-2xl text-night-950">
            🕊️
          </span>
          <h1 className="mt-4 font-display text-2xl text-gold-300">لوحة إدارة خالِدون</h1>
          <p className="mt-1.5 text-[11px] text-gold-200/40">الدخول للمخوّلين فقط</p>
        </div>

        <input type="email" required placeholder="البريد الإلكتروني" dir="ltr"
          className={inputCls} value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" required placeholder="كلمة المرور" dir="ltr"
          className={inputCls} value={pass} onChange={e => setPass(e.target.value)} />

        {err && <p className="text-center text-xs text-red-400">{err}</p>}

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "جارٍ التحقق..." : "دخول"}
        </Button>
      </form>
    </main>
  );
}
