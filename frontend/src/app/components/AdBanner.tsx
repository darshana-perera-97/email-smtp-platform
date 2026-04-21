import { X, ExternalLink } from "lucide-react";
import { useState } from "react";

export function AdBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-4">
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 w-6 h-6 rounded-full hover:bg-slate-200 flex items-center justify-center transition-colors"
      >
        <X className="w-3 h-3 text-gray-600" />
      </button>
      
      <div className="pr-6">
        <div className="text-xs text-slate-600 font-medium mb-1">
          SPONSORED
        </div>
        <h4 className="text-sm font-semibold text-gray-900 mb-1">
          Upgrade to Pro
        </h4>
        <p className="text-xs text-gray-700 mb-3 leading-relaxed">
          Get unlimited accounts and remove ads. Starting at $9/month.
        </p>
        <a
          href="#"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900"
        >
          Learn More
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
