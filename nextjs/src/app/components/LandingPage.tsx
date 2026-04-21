import { motion } from "motion/react";
import { Mail, Check, Sparkles } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function LandingPage() {
  const navigate = useNavigate();

  const plans = [
    {
      name: "Starter",
      price: "Free",
      description: "Perfect for individuals",
      features: [
        "1 Email Account",
        "Basic Email Management",
        "Ad-supported",
        "5GB Storage",
      ],
      cta: "Get Started",
      variant: "outline" as const,
      popular: false,
    },
    {
      name: "Basic",
      price: "$9",
      period: "/month",
      description: "For professionals",
      features: [
        "Up to 5 Email Accounts",
        "Ad-Free Experience",
        "Advanced Filters",
        "50GB Storage",
        "Priority Support",
      ],
      cta: "Start Free Trial",
      variant: "default" as const,
      popular: true,
    },
    {
      name: "Pro",
      price: "Custom",
      description: "For teams & enterprises",
      features: [
        "Unlimited Email Accounts",
        "Custom Integrations",
        "Advanced Analytics",
        "Unlimited Storage",
        "24/7 Premium Support",
        "Custom SLA",
      ],
      cta: "Request Quote",
      variant: "outline" as const,
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Glassmorphism Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-800 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-gray-900">MailFlow</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              Pricing
            </a>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/dashboard")}
              className="text-sm"
            >
              Sign In
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full mb-6 border border-slate-200">
              <Sparkles className="w-4 h-4 text-slate-700" />
              <span className="text-sm text-slate-700">Premium Email Management</span>
            </div>
            <h1 className="text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Your inbox,
              <br />
              <span className="text-slate-700">reimagined</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Manage multiple email accounts seamlessly with our minimalist,
              powerful platform. Experience email the way it should be.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => navigate("/dashboard")}
                className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-6 text-base rounded-xl shadow-sm"
              >
                Get Started for Free
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="px-8 py-6 text-base rounded-xl border-slate-300"
              >
                Watch Demo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-lg text-gray-600">
              Choose the perfect plan for your needs
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card
                  className={`p-8 h-full relative ${
                    plan.popular
                      ? "border-slate-300 shadow-lg shadow-slate-100 ring-1 ring-slate-200"
                      : "border-slate-200"
                  } rounded-2xl bg-white hover:shadow-md transition-shadow`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="bg-slate-800 text-white text-xs px-4 py-1.5 rounded-full font-medium">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-gray-900">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-gray-600">{plan.period}</span>
                      )}
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-slate-700 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full rounded-xl py-6 ${
                      plan.popular
                        ? "bg-slate-800 hover:bg-slate-900 text-white"
                        : "bg-white hover:bg-slate-50 text-slate-800 border border-slate-300"
                    }`}
                    onClick={() => navigate("/dashboard")}
                  >
                    {plan.cta}
                  </Button>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto text-center text-sm text-gray-600">
          <p>© 2026 MailFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
