import { useState } from "react";
import { X, ChevronRight, Mail, Lock, Server } from "lucide-react";
import { Dialog, DialogContent } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { motion, AnimatePresence } from "motion/react";

interface CredentialSetupProps {
  open: boolean;
  onClose: () => void;
}

export function CredentialSetup({ open, onClose }: CredentialSetupProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: "",
    imapHost: "",
    imapPort: "993",
    smtpHost: "",
    smtpPort: "587",
    password: "",
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      // Submit form
      onClose();
      setStep(1);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-white border-slate-200 rounded-2xl p-0 overflow-hidden">
        <div className="flex">
          {/* Sidebar */}
          <div className="w-48 bg-slate-50 p-6 border-r border-slate-200">
            <div className="space-y-4">
              {[
                { num: 1, label: "Email", icon: Mail },
                { num: 2, label: "IMAP", icon: Server },
                { num: 3, label: "SMTP", icon: Lock },
              ].map((s) => (
                <div
                  key={s.num}
                  className={`flex items-center gap-3 ${
                    step >= s.num ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      step === s.num
                        ? "bg-slate-800 text-white"
                        : step > s.num
                        ? "bg-slate-700 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {step > s.num ? "✓" : s.num}
                  </div>
                  <span className="text-sm font-medium">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Add Email Account
              </h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <p className="text-gray-600 mb-6">
                        Enter your email address to get started
                      </p>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="email" className="text-sm font-medium text-gray-900 mb-2">
                            Email Address
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={(e) =>
                              setFormData({ ...formData, email: e.target.value })
                            }
                            className="rounded-xl border-slate-300 focus:border-slate-400 h-12"
                          />
                        </div>
                        <div>
                          <Label htmlFor="password" className="text-sm font-medium text-gray-900 mb-2">
                            Password
                          </Label>
                          <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) =>
                              setFormData({ ...formData, password: e.target.value })
                            }
                            className="rounded-xl border-slate-300 focus:border-slate-400 h-12"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <p className="text-gray-600 mb-6">
                      Configure your IMAP settings for receiving emails
                    </p>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="imapHost" className="text-sm font-medium text-gray-900 mb-2">
                          IMAP Host
                        </Label>
                        <Input
                          id="imapHost"
                          placeholder="imap.gmail.com"
                          value={formData.imapHost}
                          onChange={(e) =>
                            setFormData({ ...formData, imapHost: e.target.value })
                          }
                          className="rounded-xl border-slate-300 focus:border-slate-400 h-12"
                        />
                      </div>
                      <div>
                        <Label htmlFor="imapPort" className="text-sm font-medium text-gray-900 mb-2">
                          IMAP Port
                        </Label>
                        <Input
                          id="imapPort"
                          placeholder="993"
                          value={formData.imapPort}
                          onChange={(e) =>
                            setFormData({ ...formData, imapPort: e.target.value })
                          }
                          className="rounded-xl border-slate-300 focus:border-slate-400 h-12"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <p className="text-gray-600 mb-6">
                      Configure your SMTP settings for sending emails
                    </p>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="smtpHost" className="text-sm font-medium text-gray-900 mb-2">
                          SMTP Host
                        </Label>
                        <Input
                          id="smtpHost"
                          placeholder="smtp.gmail.com"
                          value={formData.smtpHost}
                          onChange={(e) =>
                            setFormData({ ...formData, smtpHost: e.target.value })
                          }
                          className="rounded-xl border-slate-300 focus:border-slate-400 h-12"
                        />
                      </div>
                      <div>
                        <Label htmlFor="smtpPort" className="text-sm font-medium text-gray-900 mb-2">
                          SMTP Port
                        </Label>
                        <Input
                          id="smtpPort"
                          placeholder="587"
                          value={formData.smtpPort}
                          onChange={(e) =>
                            setFormData({ ...formData, smtpPort: e.target.value })
                          }
                          className="rounded-xl border-slate-300 focus:border-slate-400 h-12"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">
              <Button
                variant="ghost"
                onClick={handleBack}
                disabled={step === 1}
                className="text-slate-700"
              >
                Back
              </Button>
              <Button
                onClick={handleNext}
                className="bg-slate-800 hover:bg-slate-900 text-white rounded-xl px-6"
              >
                {step === 3 ? "Complete Setup" : "Continue"}
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
