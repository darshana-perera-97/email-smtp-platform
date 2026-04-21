import { FormEvent, useMemo, useState } from "react";
import { CheckCircle2, Lock, Mail, Phone, ShieldCheck, UserCircle2 } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

type SignupStep = "details" | "otp";

const API_BASE_URL = "http://localhost:3690";

export function SignupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<SignupStep>("details");
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canStartSignup = useMemo(
    () =>
      customerName.trim().length > 0 &&
      contactNumber.trim().length > 0 &&
      email.trim().length > 0 &&
      password.length > 0 &&
      confirmPassword.length > 0,
    [confirmPassword.length, contactNumber, customerName, email, password.length]
  );

  const canVerifyOtp = otp.trim().length === 6;

  const handleStartSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          contactNumber: contactNumber.trim(),
          email: email.trim().toLowerCase(),
          password,
          confirmPassword,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        setError(result.message || "Could not start signup.");
        return;
      }

      setSuccessMessage("OTP sent to your email.");
      setStep("otp");
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        setError(result.message || "OTP verification failed.");
        return;
      }

      setSuccessMessage("Signup complete. You can now login.");
      window.setTimeout(() => navigate("/login"), 1200);
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f4f6fb] px-4 py-10 md:px-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_45%)]" />
      <div className="absolute -left-20 top-6 h-72 w-72 rounded-full bg-indigo-200/45 blur-3xl" />
      <div className="absolute right-0 top-6 h-64 w-64 rounded-full bg-sky-200/35 blur-3xl" />
      <div className="absolute left-1/3 bottom-8 h-60 w-60 rounded-full bg-violet-200/35 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-[82vh] max-w-5xl items-center justify-center">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/70 bg-white/82 shadow-[0_36px_80px_-52px_rgba(79,70,229,0.62)] backdrop-blur-xl md:grid-cols-2">
          <section className="flex flex-col justify-center bg-white/90 px-8 py-10 md:px-10 md:py-12">
            <div className="mx-auto w-full max-w-sm">
              <h1 className="text-center text-3xl font-bold text-slate-900">Create Account</h1>
              <p className="mt-2 text-center text-sm text-slate-500">
                {step === "details"
                  ? "Register your account details to get started."
                  : "Enter the OTP sent to your email to verify your account."}
              </p>

              {step === "details" ? (
                <form onSubmit={handleStartSignup} className="mt-8 space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                      Customer Name
                    </label>
                    <div className="relative">
                      <UserCircle2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={customerName}
                        onChange={(event) => setCustomerName(event.target.value)}
                        placeholder="Enter customer name"
                        className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 pl-10 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                      Contact Number
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={contactNumber}
                        onChange={(event) => setContactNumber(event.target.value)}
                        placeholder="+1 555 000 1234"
                        className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 pl-10 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="name@company.com"
                        className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 pl-10 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter password"
                        className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 pl-10 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                      Re-enter Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder="Re-enter password"
                        className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 pl-10 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                      />
                    </div>
                  </div>

                  {error ? <p className="text-sm text-red-600">{error}</p> : null}
                  {successMessage ? <p className="text-sm text-emerald-600">{successMessage}</p> : null}

                  <Button
                    type="submit"
                    className="h-11 w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_18px_36px_-22px_rgba(79,70,229,0.85)] hover:from-indigo-700 hover:to-violet-700"
                    disabled={!canStartSignup || isSubmitting}
                  >
                    {isSubmitting ? "Sending OTP..." : "Send OTP"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="mt-8 space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                      OTP
                    </label>
                    <Input
                      value={otp}
                      onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                      className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                    />
                  </div>

                  {error ? <p className="text-sm text-red-600">{error}</p> : null}
                  {successMessage ? <p className="text-sm text-emerald-600">{successMessage}</p> : null}

                  <Button
                    type="submit"
                    className="h-11 w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_18px_36px_-22px_rgba(79,70,229,0.85)] hover:from-indigo-700 hover:to-violet-700"
                    disabled={!canVerifyOtp || isSubmitting}
                  >
                    {isSubmitting ? "Verifying..." : "Verify OTP"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 w-full rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                    onClick={() => {
                      setStep("details");
                      setOtp("");
                      setError("");
                      setSuccessMessage("");
                    }}
                  >
                    Back
                  </Button>
                </form>
              )}

              <p className="mt-7 text-center text-xs text-slate-500">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="font-medium text-indigo-600 transition hover:text-indigo-700"
                >
                  Login
                </button>
              </p>
            </div>
          </section>

          <section className="relative flex flex-col items-center justify-center bg-gradient-to-b from-white via-white to-indigo-50/45 px-8 py-10 md:px-10">
            <div className="absolute right-10 top-9 h-10 w-10 rounded-xl bg-indigo-400/15" />
            <div className="absolute left-10 top-14 h-7 w-7 rounded-full bg-cyan-300/35" />

            <div className="relative mb-6 flex h-44 w-44 items-center justify-center rounded-3xl border border-white/70 bg-white shadow-[0_24px_55px_-32px_rgba(79,70,229,0.55)]">
              <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 p-5 text-white shadow-[0_20px_40px_-28px_rgba(79,70,229,0.9)]">
                <ShieldCheck className="h-10 w-10" />
              </div>
            </div>

            <h2 className="text-center text-2xl font-semibold text-slate-900">
              Secure signup with OTP
            </h2>
            <p className="mt-3 max-w-xs text-center text-sm leading-6 text-slate-500">
              We verify your email with a one-time password before activating your account.
            </p>
            <div className="mt-7 flex gap-2">
              <span className="h-1.5 w-10 rounded-full bg-indigo-600" />
              <span className="h-1.5 w-6 rounded-full bg-indigo-200" />
              <span className="h-1.5 w-6 rounded-full bg-indigo-200" />
            </div>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Email verification required
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
