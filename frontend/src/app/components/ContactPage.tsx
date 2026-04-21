import { Mail, MapPin, Phone } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";

export function ContactPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-900">
      <header className="fixed inset-x-0 top-4 z-50 px-4 md:px-6">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between rounded-2xl border border-white/40 bg-white/55 px-6 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.65)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/45">
          <div className="flex items-center gap-2">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-indigo-600 to-violet-600 shadow-[0_8px_20px_-10px_rgba(79,70,229,0.85)]">
              <span className="text-xs font-bold text-white">M</span>
              <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-cyan-200" />
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-900">MailFlow</span>
          </div>
          <nav className="hidden items-center gap-9 md:flex">
            <a href="/#home" className="text-sm text-slate-400 transition hover:text-slate-700">
              Home
            </a>
            <a href="/#product" className="text-sm text-slate-400 transition hover:text-slate-700">
              Product
            </a>
            <a href="/#customers" className="text-sm text-slate-400 transition hover:text-slate-700">
              Customers
            </a>
            <a href="/#pricing" className="text-sm text-slate-400 transition hover:text-slate-700">
              Pricing
            </a>
            <a href="/#faq" className="text-sm text-slate-400 transition hover:text-slate-700">
              FAQ
            </a>
            <a href="/contact" className="text-sm font-medium text-indigo-500">
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-sm font-semibold text-slate-700 hover:bg-white/40"
              onClick={() => navigate("/dashboard")}
            >
              Sign In
            </Button>
            <Button
              size="sm"
              className="h-8 rounded-lg border border-indigo-400/40 bg-indigo-600/90 px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-12px_rgba(79,70,229,0.9)] hover:bg-indigo-700"
              onClick={() => navigate("/login")}
            >
              Start Free
            </Button>
          </div>
        </div>
      </header>

      <main className="pt-28">
        <section className="relative overflow-hidden bg-[#f8faff] px-6 pb-24 pt-16">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-0 top-0 h-64 w-64 rounded-full bg-indigo-200/45 blur-3xl" />
            <div className="absolute right-0 top-10 h-64 w-64 rounded-full bg-cyan-200/40 blur-3xl" />
            <div className="absolute left-1/3 top-6 h-56 w-56 rounded-full bg-violet-200/35 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-5xl">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
                Get In Touch
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
                We create high-quality reliable outreach and campaign infrastructure to help
                teams scale email operations, improve sender trust, and grow their brand.
              </p>
            </div>

            <div className="mt-12 overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_40px_100px_-70px_rgba(15,23,42,0.55)]">
              <div className="grid md:grid-cols-[0.9fr_1.5fr]">
                <aside className="relative bg-gradient-to-b from-indigo-50 via-cyan-50 to-violet-100 p-8 text-slate-900">
                  <h2 className="text-2xl font-semibold text-slate-900">Contact Information</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Fill out the form and our team will get back to you within 24 hours.
                  </p>

                  <div className="mt-8 space-y-5">
                    <div className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-5 w-5 text-indigo-600" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">+1 (555) 777-9000</p>
                        <p className="text-sm text-slate-600">+1 (555) 111-2480</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-5 w-5 text-indigo-600" />
                      <p className="text-sm font-medium text-slate-900">support@mailflow.io</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 text-indigo-600" />
                      <p className="text-sm font-medium text-slate-900">New York, USA</p>
                    </div>
                  </div>

                  <div className="absolute -bottom-14 -right-14 h-44 w-44 rounded-full bg-indigo-200/50 blur-[2px]" />
                </aside>

                <section className="p-8 md:p-10">
                  <form className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="fullName" className="text-sm font-medium text-slate-600">
                          Your Name
                        </label>
                        <input
                          id="fullName"
                          className="h-10 w-full border-0 border-b border-slate-300 bg-transparent px-0 text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500"
                          placeholder="John Example"
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium text-slate-600">
                          Your Email
                        </label>
                        <input
                          id="email"
                          type="email"
                          className="h-10 w-full border-0 border-b border-slate-300 bg-transparent px-0 text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500"
                          placeholder="hello@mailflow.io"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="subject" className="text-sm font-medium text-slate-600">
                        Your Subject
                      </label>
                      <input
                        id="subject"
                        className="h-10 w-full border-0 border-b border-slate-300 bg-transparent px-0 text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500"
                        placeholder="I want to grow campaign deliverability"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="message" className="text-sm font-medium text-indigo-600">
                        Message
                      </label>
                      <textarea
                        id="message"
                        rows={4}
                        className="w-full resize-none border-0 border-b border-slate-300 bg-transparent px-0 py-2 text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500"
                        placeholder="Write your message..."
                      />
                    </div>

                    <Button className="h-10 rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white hover:bg-indigo-700">
                      Send Message
                    </Button>
                  </form>
                </section>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 px-6 py-14 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-indigo-600 to-violet-600 shadow-[0_8px_20px_-10px_rgba(79,70,229,0.85)]">
                  <span className="text-xs font-bold text-white">M</span>
                  <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-cyan-200" />
                </div>
                <span className="text-base font-semibold tracking-tight text-slate-900">MailFlow</span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">
                Built for modern email teams to launch, monitor, and scale high-performing campaigns.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Product</h4>
              <div className="mt-4 space-y-2 text-sm text-slate-500">
                <a href="/#product" className="block transition hover:text-slate-900">Features</a>
                <a href="/#pricing" className="block transition hover:text-slate-900">Pricing</a>
                <a href="/#faq" className="block transition hover:text-slate-900">FAQ</a>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Company</h4>
              <div className="mt-4 space-y-2 text-sm text-slate-500">
                <a href="/#customers" className="block transition hover:text-slate-900">Customers</a>
                <a href="/contact" className="block transition hover:text-slate-900">Contact</a>
                <a href="/dashboard" className="block transition hover:text-slate-900">Sign In</a>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Get Started</h4>
              <p className="mt-4 text-sm leading-6 text-slate-500">
                Join thousands of teams improving deliverability with MailFlow.
              </p>
              <Button
                className="mt-4 h-10 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
                onClick={() => navigate("/login")}
              >
                Start Free
              </Button>
            </div>
          </div>

          <div className="mt-10 border-t border-slate-200 pt-5 text-sm text-slate-500">
            © 2026 MailFlow. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
