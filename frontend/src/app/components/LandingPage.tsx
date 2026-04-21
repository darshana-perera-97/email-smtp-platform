import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Play,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import heroAfterImage from "../../assets/a.png";

export function LandingPage() {
  const navigate = useNavigate();
  const campaignHighlights = [
    "Instantly issue smart SMTP campaigns",
    "Monitor deliverability across every domain",
    "Automate warmup to protect sender reputation",
    "Launch segmented outreach in minutes",
  ];
  const [activeCampaignHighlight, setActiveCampaignHighlight] = useState(0);
  const heroParticles = [
    { size: "h-2 w-2", left: "8%", top: "24%", delay: "0s", duration: "7s" },
    { size: "h-3 w-3", left: "16%", top: "55%", delay: "1.1s", duration: "9s" },
    { size: "h-2.5 w-2.5", left: "78%", top: "22%", delay: "0.6s", duration: "8s" },
    { size: "h-2 w-2", left: "84%", top: "52%", delay: "1.8s", duration: "10s" },
    { size: "h-1.5 w-1.5", left: "65%", top: "14%", delay: "0.4s", duration: "6.5s" },
  ];

  const platformHighlights = [
    {
      title: "Smart Deliverability",
      description:
        "Track inbox placement, bounce sources, and sender score from one timeline.",
      icon: BarChart3,
    },
    {
      title: "Enterprise-grade Security",
      description:
        "Role-based access, audit logs, and credential vaulting protect every mailbox.",
      icon: ShieldCheck,
    },
    {
      title: "Fast SMTP Workflows",
      description:
        "Create templates, segment audiences, and launch automated sequences in minutes.",
      icon: Zap,
    },
  ];

  const plans = [
    {
      name: "Starter",
      price: "Free",
      description: "For solo creators",
      features: [
        "1 SMTP sender identity",
        "5K emails/month",
        "Basic analytics",
        "Community support",
      ],
      cta: "Start Free",
      popular: false,
    },
    {
      name: "Basic",
      price: "$19",
      period: "/month",
      description: "For growing teams",
      features: [
        "10 sender identities",
        "250K emails/month",
        "A/B campaign testing",
        "Automated warmup",
        "Priority support",
      ],
      cta: "Start Trial",
      popular: true,
    },
    {
      name: "Pro",
      price: "Custom",
      description: "For enterprise scale",
      features: [
        "Unlimited senders",
        "Dedicated IP pools",
        "Advanced deliverability AI",
        "Custom integration support",
        "24/7 SLA support",
      ],
      cta: "Book Demo",
      popular: false,
    },
  ];

  const customerLogos = [
    "NEXORA",
    "CLOUDSYNC",
    "BRIGHTLAYER",
    "MONOLITHIC",
    "FLOWTRACK",
    "DATAPULSE",
    "AERONET",
    "STACKBRIDGE",
  ];

  const faqs = [
    {
      question: "How fast can I start sending campaigns with MailFlow?",
      answer:
        "Most teams connect their domain, verify sender settings, and launch the first campaign in under 30 minutes.",
    },
    {
      question: "Does MailFlow help improve inbox placement?",
      answer:
        "Yes. MailFlow tracks sender reputation signals, bounce trends, and engagement metrics so you can fix issues before deliverability drops.",
    },
    {
      question: "Can I manage multiple brands or sender identities?",
      answer:
        "Absolutely. You can organize multiple sender identities, templates, and campaign flows from one workspace with role-based access.",
    },
    {
      question: "Do you provide analytics for SMTP performance?",
      answer:
        "You get real-time dashboards for sends, deliveries, opens, clicks, bounces, and domain-level health to monitor every campaign clearly.",
    },
  ];

  useEffect(() => {
    const revealedElements = document.querySelectorAll<HTMLElement>("[data-reveal]");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const element = entry.target as HTMLElement;
          const delay = Number(element.dataset.revealDelay ?? 0);

          window.setTimeout(() => {
            element.classList.add("is-visible");
          }, delay);

          observer.unobserve(element);
        });
      },
      {
        threshold: 0.16,
        rootMargin: "0px 0px -10% 0px",
      }
    );

    revealedElements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveCampaignHighlight((previous) => (previous + 1) % campaignHighlights.length);
    }, 2600);

    return () => window.clearInterval(intervalId);
  }, [campaignHighlights.length]);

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
            <a href="#home" className="text-sm font-medium text-indigo-500">
              Home
            </a>
            <a href="#product" className="text-sm text-slate-400 transition hover:text-slate-700">
              Product
            </a>
            <a href="#customers" className="text-sm text-slate-400 transition hover:text-slate-700">
              Customers
            </a>
            <a href="#pricing" className="text-sm text-slate-400 transition hover:text-slate-700">
              Pricing
            </a>
            <a href="#faq" className="text-sm text-slate-400 transition hover:text-slate-700">
              FAQ
            </a>
            <a href="/contact" className="text-sm text-slate-400 transition hover:text-slate-700">
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-sm font-semibold text-slate-700 hover:bg-white/40"
              onClick={() => navigate("/login")}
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

      <main>
        <section id="home" className="relative overflow-hidden px-6 pb-20 pt-32" data-reveal>
          <div className="pointer-events-none absolute inset-0">
            <div className="hero-blob hero-blob--left" />
            <div className="hero-blob hero-blob--right" />
            <div className="hero-grid-overlay" />
            {heroParticles.map((particle, index) => (
              <span
                key={`${particle.left}-${particle.top}`}
                className={`hero-particle ${particle.size}`}
                style={{
                  left: particle.left,
                  top: particle.top,
                  animationDelay: particle.delay,
                  animationDuration: particle.duration,
                  opacity: index % 2 === 0 ? 0.55 : 0.35,
                }}
              />
            ))}
          </div>

          <div className="relative mx-auto max-w-7xl p-2 md:p-6">
            <div className="mx-auto max-w-5xl text-center">
              <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs text-black-700">
                  + What's new?
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600">
                  <span
                    key={campaignHighlights[activeCampaignHighlight]}
                    className="inline-block animate-[fadeSlideIn_420ms_ease-out]"
                  >
                    {campaignHighlights[activeCampaignHighlight]}
                  </span>{" "}
                  <ArrowRight className="ml-1 inline h-3 w-3" />
                </span>
              </div>

              <h1 className="mx-auto text-center text-balance text-5xl font-bold leading-tight tracking-tight text-slate-950 md:text-[4.6rem]">
                <span className="whitespace-nowrap">
                  Managing{" "}
                  <span className="hero-title-highlight hero-title-highlight--inline">
                    Business Email
                  </span>{" "}
                  has
                </span>
                <br />
                never been easier
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
                Run campaigns, monitor SMTP health, and improve inbox reach using one
                lightweight workspace built for modern teams.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Button
                  className="h-12 rounded-xl bg-indigo-600 px-8 text-sm font-medium text-white hover:bg-indigo-700"
                  onClick={() => navigate("/dashboard")}
                >
                  Start Now
                </Button>
                <button
                  type="button"
                  className="inline-flex items-center gap-3 text-sm font-medium text-slate-700 transition hover:text-slate-900"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
                    <Play className="h-4 w-4 fill-current" />
                  </span>
                  See How It Works
                </button>
              </div>
            </div>

          </div>
        </section>

        <section className="px-6 pb-16" data-reveal data-reveal-delay="50">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_30px_70px_-50px_rgba(15,23,42,0.65)]">
            <img
              src={heroAfterImage}
              alt="Platform preview"
              className="h-auto w-full object-cover"
            />
          </div>
        </section>

        <section
          id="product"
          className="relative overflow-hidden px-6 pb-24 pt-16"
          data-reveal
          data-reveal-delay="70"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-indigo-200/35 blur-3xl" />
            <div className="absolute right-8 top-0 h-56 w-56 rounded-full bg-sky-200/30 blur-3xl" />
            <div className="absolute left-1/3 top-28 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-7xl">
            <div className="mb-10 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">
                Core Platform
              </p>
              <h2 className="text-3xl font-bold text-slate-950 md:text-4xl">
                Built for modern email operations
              </h2>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {platformHighlights.map(({ title, description, icon: Icon }) => (
                <article
                  key={title}
                  className="group relative overflow-hidden rounded-3xl border border-white/50 bg-gradient-to-b from-white via-white to-indigo-50/40 p-6 shadow-[0_30px_80px_-55px_rgba(15,23,42,0.9)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_45px_95px_-55px_rgba(79,70,229,0.5)]"
                >
                  <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-indigo-200/30 blur-2xl transition group-hover:bg-indigo-300/35" />
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(99,102,241,0.07),transparent_35%,transparent)] opacity-70" />

                  <div className="relative mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-100 bg-white text-indigo-700 shadow-[0_14px_30px_-18px_rgba(79,70,229,0.7)]">
                    <Icon className="h-[1.875rem] w-[1.875rem]" />
                  </div>
                  <h3 className="relative text-xl font-semibold tracking-tight text-slate-900">{title}</h3>
                  <p className="relative mt-3 text-sm leading-6 text-slate-600">{description}</p>
                  <div className="relative mt-5 h-px w-full bg-gradient-to-r from-indigo-200/70 via-slate-200/60 to-transparent" />
                  <p className="relative mt-4 text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                    Premium module
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="customers"
          className="relative w-full overflow-hidden bg-[#ffffff90] py-28"
          data-reveal
          data-reveal-delay="90"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-indigo-100/55 blur-3xl" />
            <div className="absolute right-0 top-6 h-64 w-64 rounded-full bg-sky-100/45 blur-3xl" />
            <div className="absolute left-1/3 bottom-2 h-56 w-56 rounded-full bg-violet-100/45 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Our Trustful Customers
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                Trusted by high-growth teams shipping email at scale
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base">
                From SaaS startups to enterprise operations, teams rely on MailFlow to
                deliver campaigns, protect sender reputation, and monitor SMTP health in one place.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {customerLogos.map((logo) => (
                <div
                  key={logo}
                  className="flex h-20 items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-lg font-semibold tracking-[0.08em] text-slate-400 grayscale transition hover:text-slate-600"
                >
                  {logo}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="mt-10 px-6 pb-20" data-reveal data-reveal-delay="100">
          <div className="mx-auto max-w-7xl rounded-[2rem] border border-slate-200 bg-white p-8 md:p-12">
            <div className="mb-10 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">
                Pricing
              </p>
              <h2 className="text-3xl font-bold text-slate-950 md:text-4xl">
                Transparent plans for every stage
              </h2>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {plans.map((plan, index) => (
                <article
                  key={plan.name}
                  className={`rounded-2xl border p-6 ${plan.popular
                    ? "border-indigo-300 bg-indigo-50/60 shadow-[0_24px_50px_-30px_rgba(79,70,229,0.75)]"
                    : index === 0
                      ? "border-cyan-200 bg-cyan-50/60 shadow-[0_22px_45px_-32px_rgba(14,116,144,0.55)]"
                      : "border-amber-300 bg-amber-50/70 shadow-[0_22px_45px_-32px_rgba(217,119,6,0.5)]"
                    }`}
                >
                  {plan.popular ? (
                    <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-medium text-white">
                      Most Popular
                    </span>
                  ) : null}

                  <h3 className="mt-4 text-xl font-semibold text-slate-900">{plan.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{plan.description}</p>
                  <div className="mt-5 flex items-end gap-1">
                    <span className="text-4xl font-bold text-slate-950">{plan.price}</span>
                    {plan.period ? <span className="pb-1 text-sm text-slate-500">{plan.period}</span> : null}
                  </div>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`mt-7 h-11 w-full rounded-xl ${plan.popular
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    onClick={() =>
                      navigate(
                        plan.cta === "Book Demo"
                          ? "/contact"
                          : plan.cta === "Start Free"
                            ? "/login"
                            : "/dashboard"
                      )
                    }
                  >
                    {plan.cta}
                  </Button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="px-6 pb-24" data-reveal data-reveal-delay="100">
          <div className="mx-auto max-w-7xl rounded-[2rem] border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-8 shadow-[0_30px_80px_-60px_rgba(15,23,42,0.65)] md:p-12">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
                FAQ
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                Frequently asked questions
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base">
                Everything you need to know before launching campaigns with MailFlow.
              </p>
            </div>

            <div className="mx-auto mt-10 max-w-4xl">
              <Accordion type="single" collapsible className="space-y-4">
                {faqs.map((faq, index) => (
                  <AccordionItem
                    key={faq.question}
                    value={`item-${index}`}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 px-5 shadow-[0_18px_40px_-35px_rgba(15,23,42,0.7)] backdrop-blur-sm"
                  >
                    <AccordionTrigger className="py-5 text-base font-semibold text-slate-900 hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-7 text-slate-600">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        <section
          className="relative w-full overflow-hidden bg-[#f8faff] py-24"
          data-reveal
          data-reveal-delay="110"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="cta-glow cta-glow--one absolute -left-24 top-4 h-72 w-72 rounded-full bg-indigo-200/60 blur-3xl" />
            <div className="cta-glow cta-glow--two absolute right-6 top-8 h-72 w-72 rounded-full bg-cyan-200/55 blur-3xl" />
            <div className="cta-glow cta-glow--three absolute left-1/3 top-14 h-64 w-64 rounded-full bg-violet-200/55 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.14),transparent_45%)]" />
          </div>

          <div className="relative mx-auto max-w-7xl px-6">
            <div className="relative rounded-[2rem] border border-slate-200/70 bg-white/80 p-8 shadow-[0_40px_100px_-70px_rgba(15,23,42,0.45)] backdrop-blur-xl md:p-12">
              <div className="absolute inset-0 rounded-[2rem] bg-[linear-gradient(120deg,rgba(99,102,241,0.10),transparent_40%,rgba(34,211,238,0.10))]" />
              <div className="relative flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
                <div className="max-w-3xl">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
                    Platform CTA
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                    Ready to scale your email platform with MailFlow?
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base">
                    Launch smarter campaigns, monitor SMTP performance in real time, and grow deliverability
                    with one premium workspace.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 md:justify-end">
                  <Button
                    className="h-11 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-[0_18px_35px_-22px_rgba(79,70,229,0.75)] hover:bg-indigo-700"
                    onClick={() => navigate("/dashboard")}
                  >
                    Start Free Trial
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 rounded-xl border border-slate-300 bg-white/70 px-6 text-sm font-semibold text-slate-700 hover:bg-white"
                    onClick={() => navigate("/contact")}
                  >
                    Book a Demo
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer
        className="border-t border-slate-200/80 bg-white/80 px-6 py-14 backdrop-blur-sm"
        data-reveal
        data-reveal-delay="80"
      >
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
                <a href="#product" className="block transition hover:text-slate-900">Features</a>
                <a href="#pricing" className="block transition hover:text-slate-900">Pricing</a>
                <a href="#faq" className="block transition hover:text-slate-900">FAQ</a>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Company</h4>
              <div className="mt-4 space-y-2 text-sm text-slate-500">
                <a href="#customers" className="block transition hover:text-slate-900">Customers</a>
                <a href="/contact" className="block transition hover:text-slate-900">Contact</a>
                <a href="/login" className="block transition hover:text-slate-900">Sign In</a>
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

      <style>{`
        .hero-blob {
          position: absolute;
          border-radius: 999px;
          filter: blur(40px);
          transform: translate3d(0, 0, 0);
          will-change: transform, opacity;
        }

        .hero-blob--left {
          width: 32rem;
          height: 32rem;
          left: -10rem;
          top: -8rem;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.28) 0%, rgba(99, 102, 241, 0) 70%);
          animation: heroFloat 12s ease-in-out infinite;
        }

        .hero-blob--right {
          width: 30rem;
          height: 30rem;
          right: -8rem;
          top: 2rem;
          background: radial-gradient(circle, rgba(45, 212, 191, 0.22) 0%, rgba(45, 212, 191, 0) 72%);
          animation: heroFloatReverse 14s ease-in-out infinite;
        }

        .hero-grid-overlay {
          position: absolute;
          inset: 0;
          background-image: linear-gradient(rgba(99, 102, 241, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.06) 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.7) 45%, rgba(0, 0, 0, 0) 82%);
          animation: heroGridDrift 24s linear infinite;
        }

        .hero-particle {
          position: absolute;
          border-radius: 999px;
          background: linear-gradient(180deg, rgba(99, 102, 241, 0.85), rgba(14, 165, 233, 0.75));
          box-shadow: 0 0 18px rgba(99, 102, 241, 0.35);
          animation: heroParticleFloat ease-in-out infinite;
        }

        .cta-glow {
          will-change: transform, opacity;
          animation: ctaGlowFloat 14s ease-in-out infinite;
        }

        .cta-glow--two {
          animation-duration: 16s;
          animation-delay: 1.2s;
        }

        .cta-glow--three {
          animation-duration: 18s;
          animation-delay: 0.6s;
        }

        [data-reveal] {
          opacity: 0;
          transform: translate3d(0, 24px, 0) scale(0.995);
          transition: opacity 720ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 720ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }

        [data-reveal].is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }

        .hero-title-highlight {
          position: relative;
          display: inline-block;
          color: #4338ca;
          text-shadow: 0 6px 18px rgba(79, 70, 229, 0.22);
        }

        .hero-title-highlight--inline {
          padding: 0.08em 0.32em;
          border-radius: 0.45em;
          border: 1px solid rgba(129, 140, 248, 0.35);
          background: linear-gradient(
            135deg,
            rgba(224, 231, 255, 0.72),
            rgba(199, 210, 254, 0.58)
          );
          box-shadow:
            0 10px 24px -16px rgba(79, 70, 229, 0.8),
            inset 0 1px 0 rgba(255, 255, 255, 0.65);
        }

        @keyframes heroFloat {
          0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.8; }
          50% { transform: translate3d(28px, 22px, 0); opacity: 1; }
        }

        @keyframes heroFloatReverse {
          0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.7; }
          50% { transform: translate3d(-32px, -18px, 0); opacity: 1; }
        }

        @keyframes heroGridDrift {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(56px, 56px, 0); }
        }

        @keyframes heroParticleFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -14px, 0); }
        }

        @keyframes ctaGlowFloat {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.8; }
          50% { transform: translate3d(0, -18px, 0) scale(1.06); opacity: 1; }
        }

        @keyframes fadeSlideIn {
          0% { opacity: 0; transform: translateY(5px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
