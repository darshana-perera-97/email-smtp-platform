import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Plus, Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { mockAccounts, EmailAccount } from "../data/mockData";

interface AccountSwitcherProps {
  onAddAccount?: () => void;
  accounts?: EmailAccount[];
  onSelectAccount?: (account: EmailAccount | null) => void;
}

export function AccountSwitcher({ onAddAccount, accounts, onSelectAccount }: AccountSwitcherProps) {
  const useProvidedAccounts = accounts !== undefined;
  const availableAccounts = useMemo(
    () => (useProvidedAccounts ? accounts || [] : mockAccounts),
    [accounts, useProvidedAccounts],
  );
  const [selectedAccount, setSelectedAccount] = useState<EmailAccount | null>(
    availableAccounts[0] || null,
  );

  useEffect(() => {
    if (!availableAccounts.length) {
      setSelectedAccount(null);
      return;
    }
    setSelectedAccount((current) => {
      if (!current) {
        return availableAccounts[0];
      }
      const existing = availableAccounts.find((account) => account.id === current.id);
      return existing || availableAccounts[0];
    });
  }, [availableAccounts]);

  useEffect(() => {
    onSelectAccount?.(selectedAccount);
  }, [onSelectAccount, selectedAccount]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-200 w-full">
        <div className="w-8 h-8 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center text-slate-700 font-medium text-sm">
          {(selectedAccount?.email?.[0] || "+").toUpperCase()}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <div className="truncate text-xs sm:text-sm font-medium text-gray-900">
            {selectedAccount?.name || "No connected email"}
          </div>
          <div className="truncate text-[10px] sm:text-xs text-gray-600">
            {selectedAccount?.email || "Add an email to connect"}
          </div>
        </div>
        <ChevronDown className="w-4 h-4 text-gray-600" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 bg-white border-slate-200 rounded-xl shadow-lg p-2">
        <div className="px-2 py-1.5 text-xs text-gray-600 font-medium">
          Switch Account
        </div>
        {availableAccounts.length === 0 ? (
          <div className="px-3 py-2 text-xs text-gray-500">No connected emails yet.</div>
        ) : null}
        {availableAccounts.map((account) => (
          <DropdownMenuItem
            key={account.id}
            onClick={() => setSelectedAccount(account)}
            className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-slate-50 rounded-lg"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center text-slate-700 font-medium text-sm">
              {account.email[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-900">
                {account.name}
              </div>
              <div className="text-xs text-gray-600">{account.email}</div>
            </div>
            {selectedAccount?.id === account.id && (
              <Check className="w-4 h-4 text-slate-700" />
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="my-2 bg-slate-200" />
        <DropdownMenuItem
          onClick={onAddAccount}
          className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-slate-50 rounded-lg text-slate-700"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Add Account</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-slate-50 rounded-lg text-slate-700">
          <Settings className="w-4 h-4" />
          <span className="text-sm font-medium">Manage Accounts</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
