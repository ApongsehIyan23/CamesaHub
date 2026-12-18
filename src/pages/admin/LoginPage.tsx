import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import * as api from "@/lib/api";
import { setToken, setUser } from "@/lib/auth";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const { token, user } = await api.login(email, password);
      setToken(token);
      setUser(user);
      navigate("/admin");
    } catch {
      setError("Those details didn't work. Check your email and password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center px-6 pb-16">
      <div className="mx-auto w-full max-w-sm">
        <div className="flex flex-col items-center gap-3.5 text-center">
          <div className="flex size-[60px] items-center justify-center rounded-xl bg-primary text-white shadow-md">
            <ShieldCheck size={28} strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="text-[22px] font-bold text-ink">VP Academics sign in</h1>
            <p className="mx-auto mt-1.5 max-w-[260px] text-[13px] text-ink-2">
              Upload, review and manage files. Admin access is limited to the
              current VP Academics.
            </p>
          </div>
        </div>

        <form
          onSubmit={submit}
          className="mt-5 flex flex-col gap-4 rounded-card border border-border bg-surface p-4 shadow-card"
        >
          <Field label="Email" htmlFor="email">
            <Input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vp.academics@camesa.org"
            />
          </Field>
          <Field label="Password" htmlFor="pw">
            <div className="relative">
              <Input
                id="pw"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 hover:text-ink-2"
              >
                {show ? <EyeOff size={20} strokeWidth={1.8} /> : <Eye size={20} strokeWidth={1.8} />}
              </button>
            </div>
          </Field>

          {error && (
            <p className="text-[13px] font-medium text-danger" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" block disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <Link
            to="/"
            className="text-center text-[13px] font-semibold text-primary"
          >
            Not the VP? Back to browsing
          </Link>
        </form>
      </div>
    </div>
  );
}
