import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import {
  formatCurrency,
  formatDate,
  formatInr,
  getCreditScoreTier,
  inrToUsd,
  usdToInr,
} from '../lib/utils';
import { compressImage } from '../lib/image';

import {
  ShieldCheck,
  Users,
  ArrowLeftRight,
  Activity,
  Clock,
  Wallet,
  DollarSign,
  BadgeCheck,
  Search,
  ToggleRight,
  ToggleLeft,
  Crown,
  Lock,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  X,
  Plus,
  Trash2,
  FileText,
  Database,
  Loader2,
  Landmark,
  Check,
  Gift,
  Headphones,
  Bell,
  Send,
  Eye,
  MessageSquare,
  Megaphone,
  AlertTriangle,
  ShieldAlert,
  UserCheck,
  User,
  ChevronDown,
  Scale,
  Banknote,
  KeyRound,
  HandCoins,
  CalendarDays,
  Languages,
  WalletCards,
  Snowflake,
  Unlock,
  RefreshCw,
  ClipboardList,
  Image as ImageIcon,
  Pencil,
  Upload,
  Smartphone,
} from 'lucide-react';

/* =========================================================
   SAFE HELPERS
========================================================= */

function asArray(value, keys = []) {
  if (Array.isArray(value)) {
    return value;
  }

  if (value && typeof value === 'object') {
    for (const key of keys) {
      if (Array.isArray(value[key])) {
        return value[key];
      }
    }
  }

  return [];
}

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function getId(item) {
  return item?._id || item?.id || '';
}

function getApiError(err, fallback = 'Something went wrong.') {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  );
}

/* =========================================================
   TABS
========================================================= */

const TABS = [
  { id: 'users', label: 'Users', icon: Users },
  { id: 'verify', label: 'Verify', icon: ShieldCheck },
  { id: 'txns', label: 'Txns', icon: FileText },
  { id: 'data', label: 'Data', icon: Database },
  { id: 'wallets', label: 'Wallets', icon: WalletCards },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'tasks', label: 'Tasks', icon: ClipboardList },
];

/* =========================================================
   SPINNER
========================================================= */

function Spinner() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-10 h-10 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  icon: Icon,
  label,
  value,
  color = 'sky',
  sub,
}) {
  const colors = {
    sky: 'bg-sky-50 text-sky-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
    violet: 'bg-violet-50 text-violet-600',
    cyan: 'bg-cyan-50 text-cyan-600',
  };

  const borderColors = {
    sky: 'hover:border-sky-200',
    emerald: 'hover:border-emerald-200',
    blue: 'hover:border-blue-200',
    red: 'hover:border-red-200',
    violet: 'hover:border-violet-200',
    cyan: 'hover:border-cyan-200',
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-sky-100 p-5 transition-colors ${
        borderColors[color] || borderColors.sky
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            colors[color] || colors.sky
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">
        {label}
      </p>

      <p className="font-heading text-xl font-bold text-gray-900 mt-1">
        {value}
      </p>

      {sub && (
        <p className="text-gray-400 text-xs mt-1">
          {sub}
        </p>
      )}
    </div>
  );
}

/* =========================================================
   DIALOG
========================================================= */

function Dialog({
  open,
  onClose,
  title,
  children,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white border border-sky-100 rounded-xl shadow-xl w-full max-w-md mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading text-lg font-bold text-gray-900">
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

/* =========================================================
   AMOUNT DIALOG
========================================================= */

function AmountDialog({
  title,
  label,
  icon: Icon,
  actionLabel,
  onSubmit,
  onClose,
}) {
  const { inrToUsd } = useCurrency();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    const value = Math.round(Number(amount));

    if (!value || value <= 0) {
      setError('Please enter a valid whole amount.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      /* Form is in INR (whole rupees); totals are stored in USDT. */
      await onSubmit(inrToUsd(value));
    } catch (err) {
      console.error(err);
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={title}
    >
      <div className="space-y-4">
        <div>
          <label className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2 block">
            {label}
          </label>

          <div className="relative">
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

            <input
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder="0"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-lg p-3 text-red-600 text-xs">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !amount}
          className="w-full py-2.5 rounded-lg text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white transition-colors disabled:opacity-50"
        >
          {loading ? 'Processing...' : actionLabel}
        </button>
      </div>
    </Dialog>
  );
}

/* =========================================================
   USER CARD
========================================================= */

function UserCard({
  user: u,
  onRefresh,
}) {
  const { inrRate, inrToUsd } = useCurrency();

  const [balanceDialog, setBalanceDialog] =
    useState(false);

  const [loginPasswordDialog, setLoginPasswordDialog] =
    useState(false);

  const [withdrawPasswordDialog, setWithdrawPasswordDialog] =
    useState(false);

  const [creditDialog, setCreditDialog] =
    useState(false);

  const [depositDialog, setDepositDialog] =
    useState(false);

  const [withdrawDialog, setWithdrawDialog] =
    useState(false);

  const [profitDialog, setProfitDialog] =
    useState(false);

  const [freezeDialog, setFreezeDialog] =
    useState(false);

  const [unfreezeDialog, setUnfreezeDialog] =
    useState(false);

  const [outcomeDialog, setOutcomeDialog] =
    useState(false);

  const [outcomeChoice, setOutcomeChoice] =
    useState('won');

  const [balanceAmount, setBalanceAmount] =
    useState('');

  const [balanceAction, setBalanceAction] =
    useState('add');

  const [newPassword, setNewPassword] =
    useState('');

  const [withdrawPassword, setWithdrawPassword] =
    useState('');

  const [creditScore, setCreditScore] =
    useState('');

  const [freezeAmount, setFreezeAmount] =
    useState('');

  const [unfreezeAmount, setUnfreezeAmount] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const tier = getCreditScoreTier(
    num(u.credit_score)
  );

  const userId = getId(u);

  const totalBalance = Math.max(
    0,
    num(u.balance)
  );

  const frozenBalance = Math.max(
    0,
    num(u.frozen_balance)
  );

  const availableBalance = Math.max(
    0,
    totalBalance - frozenBalance
  );

  async function runAction(fn, reset) {
    setLoading(true);

    try {
      await fn();
      await onRefresh();
      if (reset) reset();
    } catch (err) {
      console.error(err);
      alert(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(field) {
    await runAction(() =>
      api.post(
        `/users/${userId}/toggle`,
        { field }
      )
    );
  }

  async function handleBalance() {
    const amountInr = Math.round(Number(balanceAmount));

    if (!amountInr || amountInr <= 0) {
      alert('Enter a valid whole amount.');
      return;
    }

    let amountUsd = inrToUsd(amountInr);

    if (balanceAction === 'deduct') {
      const maxInr = Math.round(usdToInr(availableBalance));

      if (amountInr > maxInr) {
        alert(
          `Available balance is only ${formatCurrency(
            availableBalance
          )}.`
        );
        return;
      }

      // Clamp to actual available to avoid float/rounding overshoot
      // (e.g. display shows ₹1 but actual available is slightly less).
      if (amountUsd > availableBalance) {
        amountUsd = availableBalance;
      }
      // If deducting the full displayed amount, zero it exactly.
      if (amountInr === maxInr) {
        amountUsd = availableBalance;
      }
    }

    await runAction(
      () =>
        api.post(
          `/users/${userId}/adjust-balance`,
          {
            action: balanceAction,
            amount: amountUsd,
          }
        ),
      () => {
        setBalanceDialog(false);
        setBalanceAmount('');
      }
    );
  }

  async function handleZeroAvailableBalance() {
    if (availableBalance <= 0) {
      alert('Available balance is already 0.');
      return;
    }

    const confirmed = window.confirm(
      `This will set ${selectedUser?.email || 'this user'}'s available balance to 0 (currently ${formatCurrency(availableBalance)}). Continue?`
    );

    if (!confirmed) return;

    await runAction(() =>
      api.post(`/users/${userId}/adjust-balance`, {
        action: 'zero',
      })
    );
  }

  async function handleFreeze() {
    const amountInr = Math.round(Number(freezeAmount));

    if (!amountInr || amountInr <= 0) {
      alert('Enter a valid whole freeze amount.');
      return;
    }

    if (amountInr > Math.round(usdToInr(availableBalance))) {
      alert(
        `You can freeze maximum ${formatCurrency(
          availableBalance
        )}.`
      );
      return;
    }

    await runAction(
      () =>
        api.post(
          `/users/${userId}/freeze`,
          { amount: inrToUsd(amountInr) }
        ),
      () => {
        setFreezeDialog(false);
        setFreezeAmount('');
      }
    );
  }

  async function handleUnfreeze() {
    const amountInr = Math.round(Number(unfreezeAmount));

    if (!amountInr || amountInr <= 0) {
      alert('Enter a valid whole unfreeze amount.');
      return;
    }

    if (amountInr > Math.round(usdToInr(frozenBalance))) {
      alert(
        `Frozen balance is only ${formatCurrency(
          frozenBalance
        )}.`
      );
      return;
    }

    await runAction(
      () =>
        api.post(
          `/users/${userId}/unfreeze`,
          { amount: inrToUsd(amountInr) }
        ),
      () => {
        setUnfreezeDialog(false);
        setUnfreezeAmount('');
      }
    );
  }

  async function handleLoginPassword() {
    if (!newPassword.trim()) {
      alert('Enter a new password.');
      return;
    }

    await runAction(
      () =>
        api.post(
          `/users/${userId}/set-password`,
          {
            password: newPassword,
          }
        ),
      () => {
        setLoginPasswordDialog(false);
        setNewPassword('');
      }
    );
  }

  async function handleWithdrawPassword() {
    if (!withdrawPassword.trim()) {
      alert('Enter a withdrawal password.');
      return;
    }

    await runAction(
      () =>
        api.post(
          `/users/${userId}/set-withdrawal-password`,
          {
            withdrawal_password:
              withdrawPassword,
          }
        ),
      () => {
        setWithdrawPasswordDialog(false);
        setWithdrawPassword('');
      }
    );
  }

  async function handleCredit() {
    const score = parseInt(creditScore, 10);

    if (!Number.isFinite(score)) {
      alert('Enter a valid credit score.');
      return;
    }

    await runAction(
      () =>
        api.post(
          `/users/${userId}/set-credit-score`,
          {
            score,
          }
        ),
      () => {
        setCreditDialog(false);
        setCreditScore('');
      }
    );
  }

  async function handleDefaultOutcome() {
    await runAction(
      () =>
        api.post(
          `/users/${userId}/set-default-outcome`,
          {
            outcome: outcomeChoice,
          }
        ),
      () => setOutcomeDialog(false)
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-4 space-y-3">

        {/* HEADER */}
        <div className="flex items-start justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
              {u.full_name?.[0]?.toUpperCase() || 'U'}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-gray-900 font-semibold text-sm truncate">
                  {u.full_name || 'Unknown User'}
                </p>

                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-sky-50 text-sky-600">
                  {u.role || 'user'}
                </span>

                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                    u.identity_status === 'verified'
                      ? 'bg-emerald-50 text-emerald-600'
                      : u.identity_status === 'pending'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {u.identity_status || 'unverified'}
                </span>

                {u.has_withdrawal_password ? (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-600">
                    <KeyRound className="w-3 h-3" />
                    WD Set
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-50 text-red-600">
                    <KeyRound className="w-3 h-3" />
                    WD Not Set
                  </span>
                )}

                <span
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                    u.default_outcome === 'lost'
                      ? 'bg-red-50 text-red-600'
                      : 'bg-emerald-50 text-emerald-600'
                  }`}
                >
                  {u.default_outcome === 'lost' ? (
                    <TrendingDown className="w-3 h-3" />
                  ) : (
                    <TrendingUp className="w-3 h-3" />
                  )}
                  Default: {u.default_outcome === 'lost' ? 'Loss' : 'Win'}
                </span>
              </div>

              <p className="text-gray-400 text-xs truncate">
                {u.email || '-'}
              </p>

              <p className="flex items-center gap-1 text-gray-400 text-[11px] mt-0.5">
                <CalendarDays className="w-3 h-3" />
                Joined{' '}
                {u.createdAt
                  ? formatDate(u.createdAt)
                  : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* USER INFORMATION */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 text-xs pt-2">

          <div className="bg-sky-50/60 rounded-lg p-2.5">
            <span className="text-gray-400">
              Balance
            </span>
            <p className="text-gray-900 font-semibold">
              {formatCurrency(totalBalance)}
            </p>
          </div>

          <div className="bg-blue-50 rounded-lg p-2.5">
            <span className="flex items-center gap-1 text-blue-500">
              <Snowflake className="w-3 h-3" />
              Frozen
            </span>
            <p className="text-blue-700 font-semibold">
              {formatCurrency(frozenBalance)}
            </p>
          </div>

          <div className="bg-emerald-50/70 rounded-lg p-2.5">
            <span className="text-gray-400">
              Available
            </span>
            <p className="text-emerald-700 font-semibold">
              {formatCurrency(availableBalance)}
            </p>
          </div>

          <div className="bg-emerald-50/60 rounded-lg p-2.5">
            <span className="text-gray-400">
              Total Deposited
            </span>
            <p className="text-emerald-700 font-semibold">
              {formatCurrency(num(u.total_deposited))}
            </p>
          </div>

          <div className="bg-red-50/60 rounded-lg p-2.5">
            <span className="text-gray-400">
              Total Withdrawn
            </span>
            <p className="text-red-700 font-semibold">
              {formatCurrency(num(u.total_withdrawn))}
            </p>
          </div>

          <div className="bg-blue-50/60 rounded-lg p-2.5">
            <span className="text-gray-400">
              Total Profit
            </span>
            <p className="text-blue-700 font-semibold">
              {formatCurrency(num(u.total_profit))}
            </p>
          </div>

          <div className="bg-violet-50/60 rounded-lg p-2.5">
            <span className="text-gray-400">
              Credit Score
            </span>

            <div className="flex items-center gap-1.5">
              <p className="text-gray-900 font-semibold">
                {num(u.credit_score)}
              </p>

              <span
                className={`px-1 py-0.5 rounded text-[9px] font-medium ${
                  tier?.bg || 'bg-gray-100'
                } ${tier?.color || 'text-gray-500'}`}
              >
                {tier?.label || 'New'}
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-2.5">
            <span className="flex items-center gap-1 text-gray-400">
              <Languages className="w-3 h-3" />
              Language
            </span>
            <p className="text-gray-800 font-medium">
              {u.language || 'en'}
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-2.5">
            <span className="text-gray-400">
              Date of Birth
            </span>
            <p className="text-gray-800 font-medium">
              {u.date_of_birth || u.dob || '-'}
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-2.5">
            <span className="text-gray-400">
              Mobile Number
            </span>
            <p className="text-gray-800 font-medium">
              {u.country_code || ''}
              {u.mobile
                ? ` ${u.mobile}`
                : '-'}
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-2.5">
            <span className="text-gray-400">
              Referral Code
            </span>

            <p className="text-gray-800 font-medium font-mono text-[11px]">
              {u.referral_code || '-'}
            </p>

            <p className="text-gray-400 text-[10px] mt-0.5">
              {num(u.referral_count)} referred
              {num(u.referral_earnings) > 0 &&
                ` · ${formatCurrency(
                  num(u.referral_earnings)
                )} earned`}
            </p>

            {u.referred_by && (
              <p className="text-gray-400 text-[10px] mt-0.5">
                From:{' '}
                {u.referred_by.full_name ||
                  u.referred_by.email ||
                  '-'}
              </p>
            )}
          </div>

          <div className="bg-gray-50 rounded-lg p-2.5">
            <span className="text-gray-400">
              Bank Account
            </span>

            {u.bank_name ||
            u.bank_account_number ? (
              <>
                <p className="text-gray-800 font-medium text-[11px]">
                  {u.bank_name || '-'}
                </p>

                <p className="text-gray-400 text-[10px] mt-0.5">
                  {u.bank_account_holder || ''}{' '}
                  •{' '}
                  {u.bank_account_number || ''}
                  {u.bank_ifsc
                    ? ` · ${u.bank_ifsc}`
                    : ''}
                </p>
              </>
            ) : (
              <p className="text-gray-800 font-medium">
                -
              </p>
            )}
          </div>
        </div>

        {/* TOGGLES */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-gray-100">

          <button
            type="button"
            onClick={() =>
              handleToggle('trading_enabled')
            }
            disabled={loading}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
              u.trading_enabled !== false
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {u.trading_enabled !== false ? (
              <ToggleRight className="w-4 h-4 text-emerald-600" />
            ) : (
              <ToggleLeft className="w-4 h-4 text-gray-400" />
            )}
            Trading {u.trading_enabled !== false ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() =>
              handleToggle('withdrawal_enabled')
            }
            disabled={loading}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
              u.withdrawal_enabled !== false
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {u.withdrawal_enabled !== false ? (
              <ToggleRight className="w-4 h-4 text-emerald-600" />
            ) : (
              <ToggleLeft className="w-4 h-4 text-gray-400" />
            )}
            Withdraw {u.withdrawal_enabled !== false ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() =>
              handleToggle('premium_enabled')
            }
            disabled={loading}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
              u.premium_enabled
                ? 'bg-sky-50 text-sky-700'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            <Crown
              className={`w-4 h-4 ${
                u.premium_enabled
                  ? 'text-sky-500'
                  : 'text-gray-400'
              }`}
            />
            Premium {u.premium_enabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* BALANCE ACTIONS */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-gray-100">

          <button
            type="button"
            onClick={() => setDepositDialog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
          >
            <Banknote className="w-4 h-4" />
            Add Deposit
          </button>

          <button
            type="button"
            onClick={() => setWithdrawDialog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-50 hover:bg-red-100 text-red-700 transition-colors"
          >
            <Wallet className="w-4 h-4" />
            Add Withdrawal
          </button>

          <button
            type="button"
            onClick={() => setProfitDialog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
          >
            <HandCoins className="w-4 h-4" />
            Add Profit
          </button>

          <button
            type="button"
            onClick={() => setBalanceDialog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          >
            <DollarSign className="w-4 h-4 text-sky-500" />
            Balance
          </button>

          <button
            type="button"
            onClick={() => setFreezeDialog(true)}
            disabled={loading || availableBalance <= 0}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors disabled:opacity-40"
          >
            <Snowflake className="w-4 h-4" />
            Freeze
          </button>

          <button
            type="button"
            onClick={() => setUnfreezeDialog(true)}
            disabled={loading || frozenBalance <= 0}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors disabled:opacity-40"
          >
            <Unlock className="w-4 h-4" />
            Unfreeze
          </button>

          <button
            type="button"
            onClick={() => setCreditDialog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          >
            <Scale className="w-4 h-4 text-cyan-500" />
            Credit Score
          </button>

          <button
            type="button"
            onClick={() => {
              setOutcomeChoice(
                u.default_outcome === 'lost'
                  ? 'lost'
                  : 'won'
              );
              setOutcomeDialog(true);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              u.default_outcome === 'lost'
                ? 'bg-red-50 hover:bg-red-100 text-red-700'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
            }`}
          >
            {u.default_outcome === 'lost' ? (
              <TrendingDown className="w-4 h-4" />
            ) : (
              <TrendingUp className="w-4 h-4" />
            )}
            Default:{' '}
            {u.default_outcome === 'lost' ? 'Loss' : 'Win'}
          </button>

          <button
            type="button"
            onClick={() => setLoginPasswordDialog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          >
            <Lock className="w-4 h-4 text-violet-500" />
            Login Password
          </button>

          <button
            type="button"
            onClick={() => setWithdrawPasswordDialog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          >
            <KeyRound className="w-4 h-4 text-amber-500" />
            Withdrawal Password
          </button>
        </div>
      </div>

      {/* BALANCE DIALOG */}
      <Dialog
        open={balanceDialog}
        onClose={() => {
          setBalanceDialog(false);
          setBalanceAmount('');
        }}
        title="Adjust Balance"
      >
        <div className="space-y-4">

          <div>
            <label className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2 block">
              Action
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBalanceAction('add')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  balanceAction === 'add'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-gray-50 border-gray-200 text-gray-400'
                }`}
              >
                Add
              </button>

              <button
                type="button"
                onClick={() => setBalanceAction('deduct')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  balanceAction === 'deduct'
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'bg-gray-50 border-gray-200 text-gray-400'
                }`}
              >
                Deduct
              </button>
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2 block">
              Amount (INR)
            </label>

            <input
              type="number"
              min="0"
              step="1"
              value={balanceAmount}
              onChange={(e) =>
                setBalanceAmount(e.target.value)
              }
              placeholder="0.00"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            />

            {balanceAction === 'deduct' && (
              <p className="text-gray-400 text-[11px] mt-1">
                Available balance:{' '}
                {formatCurrency(availableBalance)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleBalance}
            disabled={loading || !balanceAmount}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white transition-colors disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Confirm'}
          </button>

          <div className="pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={handleZeroAvailableBalance}
              disabled={loading || availableBalance <= 0}
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Set Available Balance to 0'}
            </button>
            <p className="text-[11px] text-gray-400 mt-2 text-center">
              Deducts the full available balance ({formatCurrency(availableBalance)}).
            </p>
          </div>
        </div>
      </Dialog>

      {/* FREEZE */}
      <Dialog
        open={freezeDialog}
        onClose={() => {
          setFreezeDialog(false);
          setFreezeAmount('');
        }}
        title="Freeze User Balance"
      >
        <div className="space-y-4">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Snowflake className="w-5 h-5 text-blue-500 flex-shrink-0" />

              <div>
                <p className="text-blue-700 text-sm font-semibold">
                  Freeze Amount
                </p>

                <p className="text-blue-600 text-xs mt-1">
                  Frozen funds remain in total balance but cannot be used for trading or withdrawal.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-400 text-[10px] uppercase">
                Total Balance
              </p>
              <p className="text-gray-900 font-semibold text-sm mt-1">
                {formatCurrency(totalBalance)}
              </p>
            </div>

            <div className="bg-emerald-50 rounded-lg p-3">
              <p className="text-emerald-600 text-[10px] uppercase">
                Available
              </p>
              <p className="text-emerald-700 font-semibold text-sm mt-1">
                {formatCurrency(availableBalance)}
              </p>
            </div>
          </div>

          <input
            type="number"
            min="0"
            max={usdToInr(availableBalance)}
            step="1"
            value={freezeAmount}
            onChange={(e) =>
              setFreezeAmount(e.target.value)
            }
            placeholder="Freeze amount"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <p className="text-gray-400 text-[11px]">
            Maximum: {formatCurrency(availableBalance)}
          </p>

          <button
            type="button"
            onClick={handleFreeze}
            disabled={loading || !freezeAmount}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Snowflake className="w-4 h-4" />
            )}
            {loading ? 'Freezing...' : 'Freeze Amount'}
          </button>
        </div>
      </Dialog>

      {/* UNFREEZE */}
      <Dialog
        open={unfreezeDialog}
        onClose={() => {
          setUnfreezeDialog(false);
          setUnfreezeAmount('');
        }}
        title="Unfreeze User Balance"
      >
        <div className="space-y-4">

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Unlock className="w-5 h-5 text-amber-500 flex-shrink-0" />

              <div>
                <p className="text-amber-700 text-sm font-semibold">
                  Unfreeze Amount
                </p>

                <p className="text-amber-600 text-xs mt-1">
                  Unfreezing makes the selected amount available again.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-3">
            <p className="text-blue-500 text-[10px] uppercase">
              Currently Frozen
            </p>

            <p className="text-blue-700 font-semibold text-lg mt-1">
              {formatCurrency(frozenBalance)}
            </p>
          </div>

          <input
            type="number"
            min="0"
            max={usdToInr(frozenBalance)}
            step="1"
            value={unfreezeAmount}
            onChange={(e) =>
              setUnfreezeAmount(e.target.value)
            }
            placeholder="Unfreeze amount"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <p className="text-gray-400 text-[11px]">
            Maximum: {formatCurrency(frozenBalance)}
          </p>

          <button
            type="button"
            onClick={handleUnfreeze}
            disabled={loading || !unfreezeAmount}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Unlock className="w-4 h-4" />
            )}
            {loading ? 'Unfreezing...' : 'Unfreeze Amount'}
          </button>
        </div>
      </Dialog>

      {/* LOGIN PASSWORD */}
      <Dialog
        open={loginPasswordDialog}
        onClose={() => {
          setLoginPasswordDialog(false);
          setNewPassword('');
        }}
        title="Set Login Password"
      >
        <div className="space-y-4">
          <input
            type="password"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(e.target.value)
            }
            placeholder="Enter new login password"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          <button
            type="button"
            onClick={handleLoginPassword}
            disabled={loading || !newPassword}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-sky-500 text-white disabled:opacity-50"
          >
            {loading ? 'Setting...' : 'Set Login Password'}
          </button>
        </div>
      </Dialog>

      {/* WITHDRAWAL PASSWORD */}
      <Dialog
        open={withdrawPasswordDialog}
        onClose={() => {
          setWithdrawPasswordDialog(false);
          setWithdrawPassword('');
        }}
        title="Set Withdrawal Password"
      >
        <div className="space-y-4">
          <input
            type="password"
            value={withdrawPassword}
            onChange={(e) =>
              setWithdrawPassword(e.target.value)
            }
            placeholder="Enter new withdrawal password"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          <button
            type="button"
            onClick={handleWithdrawPassword}
            disabled={loading || !withdrawPassword}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-sky-500 text-white disabled:opacity-50"
          >
            {loading
              ? 'Setting...'
              : 'Set Withdrawal Password'}
          </button>
        </div>
      </Dialog>

      {/* DEFAULT TRADE OUTCOME */}
      <Dialog
        open={outcomeDialog}
        onClose={() => setOutcomeDialog(false)}
        title="Default Trade Outcome"
      >
        <div className="space-y-4">

          <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Activity className="w-5 h-5 text-sky-500 flex-shrink-0" />

              <div>
                <p className="text-gray-700 text-sm font-semibold">
                  Auto-resolve default
                </p>

                <p className="text-gray-500 text-xs mt-1">
                  When a trade finishes and no admin outcome is set, it will resolve as this result.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2 block">
              Default Result
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOutcomeChoice('won')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  outcomeChoice === 'won'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-gray-50 border-gray-200 text-gray-400'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                Won
              </button>

              <button
                type="button"
                onClick={() => setOutcomeChoice('lost')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  outcomeChoice === 'lost'
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'bg-gray-50 border-gray-200 text-gray-400'
                }`}
              >
                <TrendingDown className="w-4 h-4" />
                Loss
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDefaultOutcome}
            disabled={loading}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Default Outcome'}
          </button>
        </div>
      </Dialog>

      {/* CREDIT SCORE */}
      <Dialog
        open={creditDialog}
        onClose={() => {
          setCreditDialog(false);
          setCreditScore('');
        }}
        title="Set Credit Score"
      >
        <div className="space-y-4">

          <input
            type="number"
            min="0"
            value={creditScore}
            onChange={(e) =>
              setCreditScore(e.target.value)
            }
            placeholder="100"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-2">
              Tier Thresholds
            </p>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-cyan-600">Platinum</span>
                <span className="text-gray-400">≥ 800</span>
              </div>

              <div className="flex justify-between">
                <span className="text-sky-600">VIP</span>
                <span className="text-gray-400">≥ 600</span>
              </div>

              <div className="flex justify-between">
                <span className="text-emerald-600">Trusted</span>
                <span className="text-gray-400">≥ 400</span>
              </div>

              <div className="flex justify-between">
                <span className="text-blue-600">Regular</span>
                <span className="text-gray-400">≥ 200</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">New</span>
                <span className="text-gray-400">&lt; 200</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCredit}
            disabled={loading || creditScore === ''}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-sky-500 text-white disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Set Credit Score'}
          </button>
        </div>
      </Dialog>

      {/* DEPOSIT */}
      {depositDialog && (
        <AmountDialog
          title="Add to Total Deposited"
          label="Amount (INR)"
          icon={Banknote}
          actionLabel="Add Deposit"
          onClose={() => setDepositDialog(false)}
          onSubmit={async (amount) => {
            await api.post(
              `/users/${userId}/add-deposit`,
              { amount }
            );

            setDepositDialog(false);
            await onRefresh();
          }}
        />
      )}

      {/* WITHDRAWAL */}
      {withdrawDialog && (
        <AmountDialog
          title="Add to Total Withdrawn"
          label="Amount (INR)"
          icon={Wallet}
          actionLabel="Add Withdrawal"
          onClose={() => setWithdrawDialog(false)}
          onSubmit={async (amount) => {
            await api.post(
              `/users/${userId}/add-withdrawal`,
              { amount }
            );

            setWithdrawDialog(false);
            await onRefresh();
          }}
        />
      )}

      {/* PROFIT */}
      {profitDialog && (
        <AmountDialog
          title="Add to Total Profit"
          label="Amount (INR)"
          icon={HandCoins}
          actionLabel="Add Profit"
          onClose={() => setProfitDialog(false)}
          onSubmit={async (amount) => {
            await api.post(
              `/users/${userId}/add-profit`,
              { amount }
            );

            setProfitDialog(false);
            await onRefresh();
          }}
        />
      )}
    </>
  );
}

/* =========================================================
   VERIFY TAB
========================================================= */

function VerifyTab({
  onRefresh,
}) {
  const [subTab, setSubTab] = useState('pending');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const counts = {
    pending: users.filter(
      (u) => u.identity_status === 'pending'
    ).length,

    rejected: users.filter(
      (u) =>
        u.identity_status === 'rejected'
    ).length,

    all: users.length,
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const { data } =
        await api.get('/admin/users');

      setUsers(
        asArray(data, ['users', 'data'])
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function handleVerify(id, status) {
    if (!id) return;

    setActionId(id);

    try {
      await api.post(
        `/users/${id}/verify`,
        { status }
      );

      await fetchUsers();
      await onRefresh();
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Verification action failed.'
        )
      );
    } finally {
      setActionId(null);
    }
  }

  const filtered = users.filter((u) => {
    if (subTab === 'pending') {
      return u.identity_status === 'pending';
    }

    if (subTab === 'rejected') {
      return u.identity_status === 'rejected';
    }

    return true;
  });

  return (
    <div className="space-y-4">

      <div className="flex gap-2 flex-wrap">
        {[
          'pending',
          'rejected',
          'all',
        ].map((tab) => (
          <button
            type="button"
            key={tab}
            onClick={() => setSubTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              subTab === tab
                ? 'bg-sky-50 text-sky-600 border border-sky-200'
                : 'bg-gray-100 text-gray-400 hover:text-gray-600 border border-transparent'
            }`}
          >
            {tab} ({counts[tab]})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <BadgeCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />

          <p className="text-gray-400 text-sm">
            No verification requests
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => {
            const id = getId(u);
            const busy = actionId === id;

            return (
              <div
                key={id}
                className="bg-white rounded-xl shadow-sm border border-sky-100 p-4"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-gray-900 font-semibold text-sm">
                        {u.full_name || 'Unknown User'}
                      </p>

                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          u.identity_status === 'verified'
                            ? 'bg-emerald-50 text-emerald-600'
                            : u.identity_status === 'pending'
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {u.identity_status || 'unverified'}
                      </span>
                    </div>

                    <p className="text-gray-400 text-xs">
                      {u.email || '-'}
                    </p>

                    {(u.dob || u.date_of_birth) && (
                      <p className="text-gray-400 text-xs">
                        DOB: {u.dob || u.date_of_birth}
                      </p>
                    )}

                    {u.mobile && (
                      <p className="text-gray-400 text-xs">
                        Mobile: {u.mobile}
                      </p>
                    )}

                    {u.identity_submitted_at && (
                      <p className="text-gray-400 text-[11px]">
                        Submitted:{' '}
                        {formatDate(
                          u.identity_submitted_at
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleVerify(id, 'verified')
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle className="w-3.5 h-3.5" />
                      )}
                      Verify
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleVerify(id, 'rejected')
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   TRANSACTIONS TAB
========================================================= */

function TransactionsTab() {
  const [subTab, setSubTab] = useState('pending');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);

    try {
      const { data } =
        await api.get('/transactions/all');

      setTransactions(
        asArray(data, [
          'transactions',
          'data',
        ])
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const counts = {
    pending: transactions.filter(
      (t) => t.status === 'pending'
    ).length,

    completed: transactions.filter(
      (t) =>
        t.status === 'completed' ||
        t.status === 'approved'
    ).length,

    rejected: transactions.filter(
      (t) => t.status === 'rejected'
    ).length,
  };

  async function handleApprove(id) {
    if (!id) return;

    setActionId(id);

    try {
      await api.post(
        `/transactions/${id}/approve`
      );

      await fetchTransactions();
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Approval failed.'
        )
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleReject(id) {
    if (!id) return;

    setActionId(id);

    try {
      await api.post(
        `/transactions/${id}/reject`
      );

      await fetchTransactions();
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Reject failed.'
        )
      );
    } finally {
      setActionId(null);
    }
  }

  const filtered = transactions.filter((t) => {
    if (subTab === 'pending') {
      return t.status === 'pending';
    }

    if (subTab === 'completed') {
      return (
        t.status === 'completed' ||
        t.status === 'approved'
      );
    }

    return t.status === 'rejected';
  });

  return (
    <div className="space-y-4">

      <div className="flex gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setSubTab('pending')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            subTab === 'pending'
              ? 'bg-sky-50 text-sky-600 border border-sky-200'
              : 'bg-gray-100 text-gray-400'
          }`}
        >
          Pending ({counts.pending})
        </button>

        <button
          type="button"
          onClick={() => setSubTab('completed')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            subTab === 'completed'
              ? 'bg-sky-50 text-sky-600 border border-sky-200'
              : 'bg-gray-100 text-gray-400'
          }`}
        >
          Completed ({counts.completed})
        </button>

        <button
          type="button"
          onClick={() => setSubTab('rejected')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            subTab === 'rejected'
              ? 'bg-sky-50 text-sky-600 border border-sky-200'
              : 'bg-gray-100 text-gray-400'
          }`}
        >
          Rejected ({counts.rejected})
        </button>

        <button
          type="button"
          onClick={fetchTransactions}
          disabled={loading}
          className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-gray-100 text-gray-500 hover:bg-gray-200 disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${
              loading ? 'animate-spin' : ''
            }`}
          />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />

          <p className="text-gray-400 text-sm">
            No {subTab} transactions
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-sky-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left p-3 text-gray-400 text-xs uppercase">
                    User
                  </th>
                  <th className="text-left p-3 text-gray-400 text-xs uppercase">
                    Type
                  </th>
                  <th className="text-left p-3 text-gray-400 text-xs uppercase">
                    Amount
                  </th>
                  <th className="text-left p-3 text-gray-400 text-xs uppercase">
                    Method
                  </th>
                  <th className="text-left p-3 text-gray-400 text-xs uppercase">
                    Status
                  </th>
                  <th className="text-left p-3 text-gray-400 text-xs uppercase">
                    Date
                  </th>
                  <th className="text-right p-3 text-gray-400 text-xs uppercase">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {filtered.map((t) => {
                  const id = getId(t);
                  const busy = actionId === id;

                  return (
                    <tr
                      key={id}
                      className="hover:bg-gray-50"
                    >
                      <td className="p-3 text-gray-800 text-xs">
                        {t.user?.full_name ||
                          t.user_name ||
                          t.user_email ||
                          'Unknown'}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            t.type === 'deposit'
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {t.type || '-'}
                        </span>
                      </td>

                      <td className="p-3 text-gray-800 text-xs font-medium">
                        {num(t.amount_inr) > 0
                          ? formatInr(Math.round(num(t.amount_inr)))
                          : formatCurrency(num(t.amount))}
                      </td>

                      <td className="p-3">
                        <p className="text-gray-400 text-xs">
                          {t.method || '-'}
                        </p>

                        {t.tx_hash && (
                          <p className="text-[10px] text-gray-300 font-mono mt-0.5">
                            UTR: {t.tx_hash}
                          </p>
                        )}

                        {t.bank_details && (
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            <p>
                              {t.bank_details.bank_name || '-'}
                            </p>

                            <p>
                              {t.bank_details.account_holder || ''}{' '}
                              •{' '}
                              {t.bank_details.account_number || ''}
                            </p>

                            {t.bank_details.ifsc && (
                              <p>
                                IFSC: {t.bank_details.ifsc}
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            t.status === 'pending'
                              ? 'bg-amber-50 text-amber-600'
                              : t.status === 'rejected'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-emerald-50 text-emerald-600'
                          }`}
                        >
                          {t.status || '-'}
                        </span>
                      </td>

                      <td className="p-3 text-gray-400 text-xs">
                        {t.createdAt
                          ? formatDate(t.createdAt)
                          : t.created_at
                          ? formatDate(t.created_at)
                          : '-'}
                      </td>

                      <td className="p-3 text-right">
                        {t.status === 'pending' && (
                          <div className="flex gap-1.5 justify-end">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleApprove(id)
                              }
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              {busy ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Check className="w-3 h-3" />
                              )}
                              Approve
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleReject(id)
                              }
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >
                              <X className="w-3 h-3" />
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   TRADE DATA TAB
========================================================= */

function TradeDataTab() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const fetchTrades = useCallback(async () => {
    setLoading(true);

    try {
      const { data } =
        await api.get('/admin/trades');

      setTrades(
        asArray(data, ['trades', 'data'])
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  async function handleOutcome(id, outcome) {
    if (!id) return;

    setSavingId(id);

    try {
      await api.post(
        `/trades/${id}/admin-outcome`,
        { outcome }
      );

      await fetchTrades();
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Trade update failed.'
        )
      );
    } finally {
      setSavingId(null);
    }
  }

  const counts = {
    all: trades.length,
    active: trades.filter(
      (t) => t.status === 'active'
    ).length,
    won: trades.filter(
      (t) => t.status === 'won'
    ).length,
    lost: trades.filter(
      (t) => t.status === 'lost'
    ).length,
  };

  const totalVolume = trades.reduce(
    (sum, t) =>
      sum + num(t.amount),
    0
  );

  const totalPL = trades.reduce(
    (sum, t) =>
      sum + num(t.profit_loss),
    0
  );

  const filtered = trades.filter((t) => {
    if (
      filter !== 'all' &&
      t.status !== filter
    ) {
      return false;
    }

    if (query.trim()) {
      const q = query.toLowerCase();

      const name =
        t.user_id?.full_name ||
        t.user?.full_name ||
        '';

      const email =
        t.user_email ||
        t.user?.email ||
        '';

      if (
        !String(name)
          .toLowerCase()
          .includes(q) &&
        !String(email)
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
    }

    return true;
  });

  function statusBadge(status) {
    const map = {
      active: 'bg-blue-50 text-blue-600',
      won: 'bg-emerald-50 text-emerald-600',
      lost: 'bg-red-50 text-red-600',
    };

    return (
      <span
        className={`px-1.5 py-0.5 rounded text-[10px] font-medium capitalize ${
          map[status] ||
          'bg-gray-50 text-gray-500'
        }`}
      >
        {status || 'unknown'}
      </span>
    );
  }

  return (
    <div className="space-y-4">

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-3">
          <p className="text-gray-400 text-[10px] uppercase">
            Total Trades
          </p>
          <p className="text-gray-900 font-semibold text-xl">
            {trades.length}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-3">
          <p className="text-gray-400 text-[10px] uppercase">
            Total Volume
          </p>
          <p className="text-gray-900 font-semibold text-xl">
            {formatCurrency(totalVolume)}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-3">
          <p className="text-gray-400 text-[10px] uppercase">
            Total P/L
          </p>

          <p
            className={`font-semibold text-xl ${
              totalPL >= 0
                ? 'text-emerald-600'
                : 'text-red-600'
            }`}
          >
            {totalPL >= 0 ? '+' : '-'}
            {formatCurrency(Math.abs(totalPL))}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {[
          'all',
          'active',
          'won',
          'lost',
        ].map((f) => (
          <button
            type="button"
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
              filter === f
                ? 'bg-sky-50 text-sky-600 border border-sky-200'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {f} ({counts[f]})
          </button>
        ))}

        <button
          type="button"
          onClick={fetchTrades}
          disabled={loading}
          className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-gray-100 text-gray-500 hover:bg-gray-200 disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${
              loading ? 'animate-spin' : ''
            }`}
          />
          Refresh
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

        <input
          type="text"
          value={query}
          onChange={(e) =>
            setQuery(e.target.value)
          }
          placeholder="Search by user email or name..."
          className="w-full bg-white border border-sky-100 rounded-lg pl-10 pr-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <Database className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">
            No trades found
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-sky-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-gray-100">
                  {[
                    'Date',
                    'User',
                    'Crypto',
                    'Direction',
                    'Amount',
                    'Entry',
                    'Exit',
                    'Duration',
                    'Profit %',
                    'P/L',
                    'Status',
                    'Control',
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="text-left p-3 text-gray-400 text-xs uppercase tracking-wider"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {filtered.map((t) => {
                  const id = getId(t);
                  const isWon =
                    t.status === 'won';
                  const isLost =
                    t.status === 'lost';
                  const busy =
                    savingId === id;

                  return (
                    <tr
                      key={id}
                      className="hover:bg-gray-50"
                    >
                      <td className="p-3 text-gray-400 text-xs">
                        {t.createdAt
                          ? formatDate(t.createdAt)
                          : '-'}
                      </td>

                      <td className="p-3">
                        <p className="text-gray-800 text-xs font-medium">
                          {t.user_id?.full_name ||
                            t.user?.full_name ||
                            'Unknown'}
                        </p>

                        <p className="text-gray-400 text-[11px]">
                          {t.user_email ||
                            t.user?.email ||
                            '-'}
                        </p>
                      </td>

                      <td className="p-3 text-gray-800 text-xs font-semibold">
                        {t.crypto || '-'}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            t.direction === 'buy'
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {String(
                            t.direction || 'buy'
                          ).toUpperCase()}
                        </span>
                      </td>

                      <td className="p-3 text-gray-800 text-xs font-medium">
                        {formatCurrency(num(t.amount))}
                      </td>

                      <td className="p-3 text-gray-800 text-xs">
                        {num(t.entry_price) > 0
                          ? formatCurrency(
                              num(t.entry_price)
                            )
                          : '-'}
                      </td>

                      <td className="p-3 text-gray-800 text-xs">
                        {num(t.exit_price) > 0
                          ? formatCurrency(
                              num(t.exit_price)
                            )
                          : '-'}
                      </td>

                      <td className="p-3 text-gray-800 text-xs">
                        {num(t.duration) > 0
                          ? `${num(t.duration)}s`
                          : '-'}
                      </td>

                      <td className="p-3 text-gray-800 text-xs">
                        {t.profit_percent !==
                          undefined &&
                        t.profit_percent !==
                          null
                          ? `${t.profit_percent}%`
                          : '-'}
                      </td>

                      <td className="p-3">
                        <p
                          className={`text-xs font-semibold ${
                            num(t.profit_loss) >= 0
                              ? 'text-emerald-600'
                              : 'text-red-600'
                          }`}
                        >
                          {num(t.profit_loss) >= 0
                            ? '+'
                            : ''}
                          {formatCurrency(
                            num(t.profit_loss)
                          )}
                        </p>
                      </td>

                      <td className="p-3">
                        {statusBadge(t.status)}
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex gap-1.5 justify-end">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleOutcome(
                                id,
                                'won'
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium disabled:opacity-50 ${
                              isWon
                                ? 'bg-emerald-600 text-white'
                                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                            }`}
                          >
                            Won
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleOutcome(
                                id,
                                'lost'
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium disabled:opacity-50 ${
                              isLost
                                ? 'bg-red-600 text-white'
                                : 'bg-red-50 text-red-600 hover:bg-red-100'
                            }`}
                          >
                            Lost
                          </button>
                        </div>

                        {t.admin_outcome && (
                          <p className="text-[10px] text-gray-400 mt-1">
                            Admin: {t.admin_outcome}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   NOTIFICATIONS TAB
========================================================= */

function NotificationsTab({
  users = [],
}) {
  const safeUsers = Array.isArray(users)
    ? users
    : [];

  const [recipient, setRecipient] =
    useState('all');

  const [selectedUser, setSelectedUser] =
    useState('');

  const [title, setTitle] =
    useState('');

  const [message, setMessage] =
    useState('');

  const [type, setType] =
    useState('general');

  const [sending, setSending] =
    useState(false);

  const [msg, setMsg] =
    useState('');

  const [error, setError] =
    useState('');

  const [searchUser, setSearchUser] =
    useState('');

  const filteredUsers =
    safeUsers.filter((u) => {
      if (!searchUser.trim()) return true;

      const q = searchUser.toLowerCase();

      return (
        String(u.full_name || '')
          .toLowerCase()
          .includes(q) ||
        String(u.email || '')
          .toLowerCase()
          .includes(q) ||
        String(u.mobile || '')
          .includes(q)
      );
    });

  const typeOptions = [
    {
      value: 'general',
      label: 'General',
      icon: MessageSquare,
    },
    {
      value: 'announcement',
      label: 'Announcement',
      icon: Megaphone,
    },
    {
      value: 'deposit',
      label: 'Deposit',
      icon: Banknote,
    },
    {
      value: 'withdrawal',
      label: 'Withdrawal',
      icon: Wallet,
    },
    {
      value: 'trade',
      label: 'Trade',
      icon: TrendingUp,
    },
    {
      value: 'security',
      label: 'Security',
      icon: ShieldAlert,
    },
  ];

  function resetForm() {
    setRecipient('all');
    setSelectedUser('');
    setTitle('');
    setMessage('');
    setType('general');
    setSearchUser('');
  }

  async function handleSend() {
    setMsg('');
    setError('');

    if (!title.trim()) {
      setError('Please enter notification title.');
      return;
    }

    if (!message.trim()) {
      setError('Please enter notification message.');
      return;
    }

    if (
      recipient === 'user' &&
      !selectedUser
    ) {
      setError('Please select a user.');
      return;
    }

    setSending(true);

    try {
      const payload = {
        title: title.trim(),
        message: message.trim(),
        type,
        recipient_type: recipient,
      };

      if (recipient === 'user') {
        payload.user_id = selectedUser;
      }

      const response =
        await api.post(
          '/notifications/admin/send',
          payload
        );

      const sentCount =
        response?.data?.count ??
        response?.data?.sent ??
        response?.data?.recipients ??
        null;

      setMsg(
        sentCount !== null
          ? `Notification sent successfully to ${sentCount} user${
              sentCount === 1 ? '' : 's'
            }.`
          : recipient === 'all'
          ? 'Notification sent successfully to all users.'
          : 'Notification sent successfully.'
      );

      resetForm();
    } catch (err) {
      console.error(err);

      setError(
        getApiError(
          err,
          'Failed to send notification.'
        )
      );
    } finally {
      setSending(false);
    }
  }

  const selectedUserData =
    safeUsers.find(
      (u) =>
        String(getId(u)) ===
        String(selectedUser)
    );

  return (
    <div className="space-y-4">

      <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-sky-50 flex items-center justify-center">
            <Bell className="w-5 h-5 text-sky-500" />
          </div>

          <div>
            <h3 className="text-gray-900 font-semibold">
              Send Notification
            </h3>

            <p className="text-gray-400 text-xs mt-1">
              Send an in-app notification to one user or all registered users.
            </p>
          </div>
        </div>
      </div>

      {msg && (
        <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <CheckCircle className="w-5 h-5 text-emerald-600" />

          <div className="flex-1">
            <p className="text-emerald-700 text-sm font-semibold">
              Success
            </p>

            <p className="text-emerald-600 text-xs mt-0.5">
              {msg}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMsg('')}
            className="text-emerald-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
          <AlertTriangle className="w-5 h-5 text-red-600" />

          <div className="flex-1">
            <p className="text-red-700 text-sm font-semibold">
              Error
            </p>

            <p className="text-red-600 text-xs mt-0.5">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setError('')}
            className="text-red-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* FORM */}
        <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-5">
          <div className="space-y-5">

            <div>
              <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                Send To
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRecipient('all');
                    setSelectedUser('');
                  }}
                  className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-sm font-medium ${
                    recipient === 'all'
                      ? 'bg-sky-50 border-sky-200 text-sky-600'
                      : 'bg-gray-50 border-gray-200 text-gray-500'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  All Users
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setRecipient('user')
                  }
                  className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-sm font-medium ${
                    recipient === 'user'
                      ? 'bg-sky-50 border-sky-200 text-sky-600'
                      : 'bg-gray-50 border-gray-200 text-gray-500'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Specific User
                </button>
              </div>
            </div>

            {recipient === 'user' && (
              <div>
                <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                  Select User
                </label>

                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                  <input
                    type="text"
                    value={searchUser}
                    onChange={(e) =>
                      setSearchUser(
                        e.target.value
                      )
                    }
                    placeholder="Search name, email or mobile..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="relative">
                  <select
                    value={selectedUser}
                    onChange={(e) =>
                      setSelectedUser(
                        e.target.value
                      )
                    }
                    className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 pr-9 text-gray-800 text-sm"
                  >
                    <option value="">
                      Select user...
                    </option>

                    {filteredUsers.map((u) => (
                      <option
                        key={getId(u)}
                        value={getId(u)}
                      >
                        {u.full_name || 'User'} —{' '}
                        {u.email || ''}
                      </option>
                    ))}
                  </select>

                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>

                {selectedUserData && (
                  <div className="mt-2 bg-sky-50 border border-sky-100 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white text-xs font-bold">
                        {selectedUserData.full_name?.[0]?.toUpperCase() || 'U'}
                      </div>

                      <div className="min-w-0">
                        <p className="text-gray-800 text-xs font-semibold truncate">
                          {selectedUserData.full_name || 'User'}
                        </p>

                        <p className="text-gray-400 text-[11px] truncate">
                          {selectedUserData.email || '-'}
                        </p>
                      </div>

                      <UserCheck className="w-4 h-4 text-emerald-500 ml-auto" />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                Notification Type
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {typeOptions.map((item) => {
                  const TypeIcon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.value}
                      onClick={() =>
                        setType(item.value)
                      }
                      className={`flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-lg border text-xs font-medium ${
                        type === item.value
                          ? 'bg-sky-50 border-sky-200 text-sky-600'
                          : 'bg-gray-50 border-gray-200 text-gray-500'
                      }`}
                    >
                      <TypeIcon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-gray-400 text-[10px] uppercase">
                  Title
                </label>

                <span className="text-[10px] text-gray-400">
                  {title.length}/100
                </span>
              </div>

              <input
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="Notification title"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-gray-400 text-[10px] uppercase">
                  Message
                </label>

                <span className="text-[10px] text-gray-400">
                  {message.length}/1000
                </span>
              </div>

              <textarea
                maxLength={1000}
                rows={6}
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                placeholder="Write your notification message..."
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 text-sm resize-none"
              />
            </div>

            <button
              type="button"
              onClick={handleSend}
              disabled={
                sending ||
                !title.trim() ||
                !message.trim() ||
                (recipient === 'user' &&
                  !selectedUser)
              }
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white disabled:opacity-50"
            >
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Notification
                </>
              )}
            </button>
          </div>
        </div>

        {/* PREVIEW */}
        <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="w-4 h-4 text-sky-500" />
            <h4 className="text-gray-900 text-sm font-semibold">
              Notification Preview
            </h4>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 min-h-[280px]">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-sky-500" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-gray-900 text-sm font-semibold truncate">
                      {title || 'Notification Title'}
                    </p>

                    <span className="text-[10px] text-gray-400">
                      Now
                    </span>
                  </div>

                  <p className="text-gray-400 text-xs mt-1 capitalize">
                    {type}
                  </p>

                  <p className="text-gray-600 text-sm mt-3 whitespace-pre-wrap break-words">
                    {message ||
                      'Your notification message will appear here.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-[11px] text-gray-400">
              {recipient === 'all' ? (
                <>
                  <Users className="w-3.5 h-3.5" />
                  This notification will be sent to all users.
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5" />
                  This notification will be sent to{' '}
                  {selectedUserData?.full_name ||
                    'selected user'}.
                </>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="bg-sky-50 rounded-lg p-3">
              <p className="text-sky-600 text-[10px] uppercase">
                Recipient
              </p>

              <p className="text-gray-800 text-xs font-semibold mt-1">
                {recipient === 'all'
                  ? `All Users (${safeUsers.length})`
                  : selectedUserData?.full_name ||
                    'Not selected'}
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-400 text-[10px] uppercase">
                Type
              </p>

              <p className="text-gray-800 text-xs font-semibold mt-1 capitalize">
                {type}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   WALLETS TAB
========================================================= */

function WalletsTab({
  users = [],
}) {
  const { refreshRate } = useCurrency();

  const safeUsers = Array.isArray(users)
    ? users
    : [];

  const [wallets, setWallets] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [form, setForm] =
    useState({
      currency: 'USDT_TRC20',
      address: '',
      label: '',
      network: 'TRC20',
    });

  const [adding, setAdding] =
    useState(false);

  const [inrRate, setInrRate] =
    useState(85);

  const [rateSaving, setRateSaving] =
    useState(false);

  const [banks, setBanks] =
    useState([]);

  const [bankForm, setBankForm] =
    useState({
      bank_name: '',
      account_holder: '',
      account_number: '',
      ifsc_code: '',
      upi_id: '',
      branch: '',
      note: '',
    });

  const [bankAdding, setBankAdding] =
    useState(false);

  const [refCode, setRefCode] =
    useState('');

  const [refOwner, setRefOwner] =
    useState('');

  const [refSaving, setRefSaving] =
    useState(false);

  const [refMsg, setRefMsg] =
    useState('');

  const [tgUsername, setTgUsername] =
    useState('');

  const [tgSaving, setTgSaving] =
    useState(false);

  const [tgMsg, setTgMsg] =
    useState('');

  const [walletActionId, setWalletActionId] =
    useState(null);

  const [bankActionId, setBankActionId] =
    useState(null);

  const fetchWallets = useCallback(async () => {
    try {
      const { data } =
        await api.get('/wallets/all');

      setWallets(
        asArray(data, [
          'wallets',
          'data',
        ])
      );
    } catch (err) {
      console.error(err);
      setWallets([]);
    }
  }, []);

  const fetchBanks = useCallback(async () => {
    try {
      const { data } =
        await api.get('/banks/all');

      setBanks(
        asArray(data, [
          'banks',
          'data',
        ])
      );
    } catch (err) {
      console.error(err);
      setBanks([]);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const { data } =
        await api.get('/settings');

      let settings = data;

      if (Array.isArray(data)) {
        settings = {};

        data.forEach((item) => {
          if (
            item?.key
          ) {
            settings[item.key] =
              item.value;
          }
        });
      }

      if (
        settings &&
        typeof settings === 'object'
      ) {
        if (
          settings.inr_rate !==
          undefined
        ) {
          setInrRate(
            num(
              settings.inr_rate,
              85
            )
          );
        }

        if (
          settings.support_telegram
        ) {
          setTgUsername(
            String(
              settings.support_telegram
            ).replace(
              /^@/,
              ''
            )
          );
        }
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchReferral = useCallback(async () => {
    try {
      const { data } =
        await api.get(
          '/referrals/master'
        );

      if (data?.code) {
        setRefCode(
          String(data.code)
        );
      }

      const ownerId =
        data?.owner?._id ||
        data?.owner?.id ||
        data?.owner_id;

      if (ownerId) {
        setRefOwner(
          String(ownerId)
        );
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);

    await Promise.allSettled([
      fetchWallets(),
      fetchBanks(),
      fetchSettings(),
      fetchReferral(),
    ]);

    setLoading(false);
  }, [
    fetchWallets,
    fetchBanks,
    fetchSettings,
    fetchReferral,
  ]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleAdd(e) {
    e.preventDefault();

    if (!form.address.trim()) {
      alert('Enter wallet address.');
      return;
    }

    setAdding(true);

    try {
      await api.post(
        '/wallets',
        {
          ...form,
          address: form.address.trim(),
        }
      );

      setForm({
        currency: 'USDT_TRC20',
        address: '',
        label: '',
        network: 'TRC20',
      });

      await fetchWallets();

      alert('Wallet added successfully.');
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Failed to add wallet.'
        )
      );
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id) {
    if (!id) return;

    const ok = window.confirm(
      'Delete this wallet address?'
    );

    if (!ok) return;

    setWalletActionId(id);

    try {
      await api.delete(
        `/wallets/${id}`
      );

      await fetchWallets();
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Failed to delete wallet.'
        )
      );
    } finally {
      setWalletActionId(null);
    }
  }

  async function handleRateSave() {
    const value = parseFloat(inrRate);

    if (!value || value <= 0) {
      alert('Enter a valid INR rate.');
      return;
    }

    setRateSaving(true);

    try {
      await api.put(
        '/settings',
        {
          key: 'inr_rate',
          value,
        }
      );

      setInrRate(value);
      await refreshRate();

      alert(
        'INR rate saved successfully.'
      );
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Failed to save INR rate.'
        )
      );
    } finally {
      setRateSaving(false);
    }
  }

  async function handleRefSave() {
    if (
      !refCode.trim() ||
      !refOwner
    ) {
      setRefMsg(
        'Enter referral code and select owner.'
      );
      return;
    }

    setRefSaving(true);
    setRefMsg('');

    try {
      const { data } =
        await api.post(
          '/referrals/set-master',
          {
            code: refCode
              .trim()
              .toUpperCase(),
            owner_id: refOwner,
          }
        );

      const savedCode =
        data?.code ||
        refCode
          .trim()
          .toUpperCase();

      setRefCode(savedCode);

      setRefMsg(
        `Saved! Signups now require code ${savedCode}`
      );
    } catch (err) {
      console.error(err);

      setRefMsg(
        getApiError(
          err,
          'Failed to save referral code.'
        )
      );
    } finally {
      setRefSaving(false);
    }
  }

  async function handleTgSave() {
    const username =
      tgUsername
        .trim()
        .replace(/^@/, '');

    if (!username) {
      setTgMsg(
        'Enter Telegram username.'
      );
      return;
    }

    setTgSaving(true);
    setTgMsg('');

    try {
      await api.put(
        '/settings',
        {
          key: 'support_telegram',
          value: username,
        }
      );

      setTgUsername(username);

      setTgMsg(
        'Saved! Support button updated.'
      );
    } catch (err) {
      console.error(err);

      setTgMsg(
        getApiError(
          err,
          'Failed to save Telegram username.'
        )
      );
    } finally {
      setTgSaving(false);
    }
  }

  async function handleBankAdd(e) {
    e.preventDefault();

    if (
      !bankForm.bank_name.trim() ||
      !bankForm.account_holder.trim() ||
      !bankForm.account_number.trim()
    ) {
      alert(
        'Bank name, account holder and account number are required.'
      );
      return;
    }

    setBankAdding(true);

    try {
      await api.post(
        '/banks',
        bankForm
      );

      setBankForm({
        bank_name: '',
        account_holder: '',
        account_number: '',
        ifsc_code: '',
        upi_id: '',
        branch: '',
        note: '',
      });

      await fetchBanks();

      alert(
        'Bank account added successfully.'
      );
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Failed to add bank.'
        )
      );
    } finally {
      setBankAdding(false);
    }
  }

  async function handleBankToggle(bank) {
    const id = getId(bank);

    if (!id) return;

    setBankActionId(id);

    try {
      await api.put(
        `/banks/${id}`,
        {
          is_active:
            bank.is_active === false,
        }
      );

      await fetchBanks();
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Failed to update bank.'
        )
      );
    } finally {
      setBankActionId(null);
    }
  }

  async function handleBankDelete(id) {
    if (!id) return;

    const ok = window.confirm(
      'Delete this bank account?'
    );

    if (!ok) return;

    setBankActionId(id);

    try {
      await api.delete(
        `/banks/${id}`
      );

      await fetchBanks();
    } catch (err) {
      console.error(err);

      alert(
        getApiError(
          err,
          'Failed to delete bank.'
        )
      );
    } finally {
      setBankActionId(null);
    }
  }

  return (
    <div className="space-y-4">

      {/* INR RATE */}
      <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Scale className="w-4 h-4 text-sky-500" />

          <h4 className="text-gray-900 text-sm font-semibold">
            INR Deposit Rate
          </h4>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-32">
            <input
              type="number"
              min="1"
              step="0.01"
              value={inrRate}
              onChange={(e) =>
                setInrRate(e.target.value)
              }
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
            />
          </div>

          <p className="text-gray-400 text-xs">
            INR per 1 USDT
          </p>

          <button
            type="button"
            onClick={handleRateSave}
            disabled={rateSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-600 text-white disabled:opacity-50"
          >
            {rateSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            Save Rate
          </button>
        </div>
      </div>

      {/* REFERRAL */}
      <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Gift className="w-4 h-4 text-sky-500" />

          <h4 className="text-gray-900 text-sm font-semibold">
            Referral Program
          </h4>
        </div>

        <p className="text-gray-400 text-xs mb-3">
          Only the master referral code will be accepted at signup.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

          <div>
            <label className="text-gray-400 text-[10px] uppercase mb-1 block">
              Master Referral Code
            </label>

            <input
              type="text"
              value={refCode}
              onChange={(e) =>
                setRefCode(
                  e.target.value.toUpperCase()
                )
              }
              placeholder="J9115UTT"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm uppercase"
            />
          </div>

          <div>
            <label className="text-gray-400 text-[10px] uppercase mb-1 block">
              Owner Account
            </label>

            <select
              value={refOwner}
              onChange={(e) =>
                setRefOwner(e.target.value)
              }
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
            >
              <option value="">
                Select account
              </option>

              {safeUsers.map((u) => (
                <option
                  key={getId(u)}
                  value={getId(u)}
                >
                  {u.full_name || u.email} (
                  {u.email || ''})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-3 flex-wrap">
          <button
            type="button"
            onClick={handleRefSave}
            disabled={
              refSaving ||
              !refCode.trim() ||
              !refOwner
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-white disabled:opacity-50"
          >
            {refSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            Save Referral Code
          </button>

          {refMsg && (
            <p
              className={`text-xs ${
                refMsg.startsWith('Saved')
                  ? 'text-emerald-600'
                  : 'text-red-500'
              }`}
            >
              {refMsg}
            </p>
          )}
        </div>
      </div>

      {/* TELEGRAM */}
      <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Headphones className="w-4 h-4 text-sky-500" />

          <h4 className="text-gray-900 text-sm font-semibold">
            Customer Support
          </h4>
        </div>

        <p className="text-gray-400 text-xs mb-3">
          The floating support button uses this Telegram username.
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-64">
            <input
              type="text"
              value={tgUsername}
              onChange={(e) =>
                setTgUsername(
                  e.target.value.replace(
                    /^@/,
                    ''
                  )
                )
              }
              placeholder="YourTelegramBot"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
            />
          </div>

          <span className="text-gray-400 text-xs">
            t.me/
            <span className="font-semibold text-gray-600">
              {tgUsername || '...'}
            </span>
          </span>

          <button
            type="button"
            onClick={handleTgSave}
            disabled={
              tgSaving ||
              !tgUsername.trim()
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-white disabled:opacity-50"
          >
            {tgSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            Save
          </button>

          {tgMsg && (
            <p
              className={`text-xs ${
                tgMsg.startsWith('Saved')
                  ? 'text-emerald-600'
                  : 'text-red-500'
              }`}
            >
              {tgMsg}
            </p>
          )}
        </div>
      </div>

      {/* BANK FORM */}
      <form
        onSubmit={handleBankAdd}
        className="bg-white rounded-xl shadow-sm border border-sky-100 p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <Banknote className="w-4 h-4 text-sky-500" />

          <h4 className="text-gray-900 text-sm font-semibold">
            Add Bank Account
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['bank_name', 'Bank Name', 'HDFC Bank'],
            ['account_holder', 'Account Holder', 'Account holder name'],
            ['account_number', 'Account Number', 'Account number'],
            ['ifsc_code', 'IFSC Code', 'HDFC0001234'],
            ['upi_id', 'UPI ID', 'name@upi'],
            ['branch', 'Branch', 'Branch (optional)'],
            ['note', 'Note', 'Instruction note'],
          ].map(
            ([key, label, placeholder]) => (
              <div key={key}>
                <label className="text-gray-400 text-[10px] uppercase mb-1 block">
                  {label}
                </label>

                <input
                  type="text"
                  value={bankForm[key]}
                  onChange={(e) =>
                    setBankForm((prev) => ({
                      ...prev,
                      [key]: e.target.value,
                    }))
                  }
                  placeholder={placeholder}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
                />
              </div>
            )
          )}
        </div>

        <button
          type="submit"
          disabled={
            bankAdding ||
            !bankForm.bank_name.trim() ||
            !bankForm.account_holder.trim() ||
            !bankForm.account_number.trim()
          }
          className="mt-3 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-white disabled:opacity-50"
        >
          {bankAdding ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          {bankAdding ? 'Adding...' : 'Add Bank Account'}
        </button>
      </form>

      {/* BANK LIST */}
      {banks.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Landmark className="w-4 h-4 text-sky-500" />

            <h4 className="text-gray-900 text-sm font-semibold">
              Bank Accounts ({banks.length})
            </h4>
          </div>

          <div className="space-y-2">
            {banks.map((b) => {
              const id = getId(b);
              const busy = bankActionId === id;

              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-gray-800 text-sm font-semibold">
                        {b.bank_name || '-'}
                      </p>

                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          b.is_active === false
                            ? 'bg-red-50 text-red-600'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        {b.is_active === false
                          ? 'Inactive'
                          : 'Active'}
                      </span>
                    </div>

                    <p className="text-gray-400 text-xs mt-0.5">
                      {b.account_holder || ''} •{' '}
                      {b.account_number || ''}
                      {b.ifsc_code
                        ? ` · ${b.ifsc_code}`
                        : ''}
                      {b.upi_id
                        ? ` · ${b.upi_id}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleBankToggle(b)
                      }
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium disabled:opacity-50 ${
                        b.is_active === false
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : b.is_active === false ? (
                        <ToggleRight className="w-3.5 h-3.5" />
                      ) : (
                        <ToggleLeft className="w-3.5 h-3.5" />
                      )}

                      {b.is_active === false
                        ? 'Activate'
                        : 'Deactivate'}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleBankDelete(id)
                      }
                      className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WALLET FORM */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-xl shadow-sm border border-sky-100 p-4"
      >
        <h4 className="text-gray-900 text-sm font-semibold mb-3">
          Add Wallet Address
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">

          <div>
            <label className="text-gray-400 text-[10px] uppercase mb-1 block">
              Currency
            </label>

            <select
              value={form.currency}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  currency: e.target.value,
                }))
              }
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
            >
              <option value="USDT_TRC20">
                USDT (TRC20)
              </option>
              <option value="USDT_ERC20">
                USDT (ERC20)
              </option>
              <option value="BTC">
                Bitcoin (BTC)
              </option>
              <option value="ETH">
                Ethereum (ETH)
              </option>
              <option value="USDC">
                USD Coin (USDC)
              </option>
            </select>
          </div>

          <div>
            <label className="text-gray-400 text-[10px] uppercase mb-1 block">
              Address
            </label>

            <input
              type="text"
              value={form.address}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  address: e.target.value,
                }))
              }
              placeholder="Wallet address"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
            />
          </div>

          <div>
            <label className="text-gray-400 text-[10px] uppercase mb-1 block">
              Label
            </label>

            <input
              type="text"
              value={form.label}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  label: e.target.value,
                }))
              }
              placeholder="Label (optional)"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
            />
          </div>

          <div>
            <label className="text-gray-400 text-[10px] uppercase mb-1 block">
              Network
            </label>

            <select
              value={form.network}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  network: e.target.value,
                }))
              }
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 text-sm"
            >
              <option value="TRC20">TRC20</option>
              <option value="ERC20">ERC20</option>
              <option value="BEP20">BEP20</option>
              <option value="BTC">Bitcoin</option>
              <option value="SPL">SPL</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={
            adding ||
            !form.address.trim()
          }
          className="mt-3 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-white disabled:opacity-50"
        >
          {adding ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          {adding ? 'Adding...' : 'Add Wallet'}
        </button>
      </form>

      {/* WALLET LIST */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
        </div>
      ) : wallets.length === 0 ? (
        <div className="text-center py-12">
          <WalletCards className="w-12 h-12 text-gray-300 mx-auto mb-3" />

          <p className="text-gray-400 text-sm">
            No wallet addresses
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {wallets.map((w) => {
            const id = getId(w);
            const busy =
              walletActionId === id;

            return (
              <div
                key={id}
                className="bg-white rounded-xl shadow-sm border border-sky-100 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-sky-500" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-sky-50 text-sky-600">
                        {w.currency || 'USDT'}
                      </span>

                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500 border border-gray-200">
                        {w.network || 'TRC20'}
                      </span>

                      {w.label && (
                        <span className="text-gray-400 text-xs">
                          {w.label}
                        </span>
                      )}
                    </div>

                    <p className="text-gray-800 text-xs font-mono truncate mt-1">
                      {w.address || '-'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    handleDelete(id)
                  }
                  className="flex-shrink-0 p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 disabled:opacity-50"
                >
                  {busy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   DAILY TASKS TAB
========================================================= */

const EMPTY_TASK_FORM = {
  id: '',
  title: '',
  description: '',
  image: '',
  reward: '',
  is_active: true,
  sort_order: 0,
};

function TasksTab() {
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [reviewingId, setReviewingId] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [expandedTask, setExpandedTask] = useState('');
  const [previewImage, setPreviewImage] = useState('');
  const [form, setForm] = useState(EMPTY_TASK_FORM);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      const [tasksRes, submissionsRes] = await Promise.all([
        api.get('/tasks/admin'),
        api.get('/tasks/admin/submissions'),
      ]);

      setTasks(Array.isArray(tasksRes.data) ? tasksRes.data : []);
      setSubmissions(
        Array.isArray(submissionsRes.data) ? submissionsRes.data : []
      );
    } catch (err) {
      setError(getApiError(err, 'Could not load tasks.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const resetForm = () => {
    setForm(EMPTY_TASK_FORM);
    setShowForm(false);
  };

  const startCreate = () => {
    setMsg('');
    setError('');
    setForm(EMPTY_TASK_FORM);
    setShowForm(true);
  };

  const startEdit = (task) => {
    setMsg('');
    setError('');
    setForm({
      id: getId(task),
      title: task.title || '',
      description: task.description || '',
      image: task.image || '',
      reward: task.reward || '',
      is_active: task.is_active !== false,
      sort_order: Number(task.sort_order) || 0,
    });
    setShowForm(true);
  };

  const handleImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');

    if (file.size > 8 * 1024 * 1024) {
      setError('Image must be smaller than 8MB.');
      return;
    }

    try {
      const image = await compressImage(file);
      setForm((prev) => ({ ...prev, image }));
    } catch (err) {
      setError(err.message || 'Could not upload the image.');
    }
  };

  const handleSave = async () => {
    setMsg('');
    setError('');

    if (!form.title.trim()) {
      setError('Task title likhein.');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        image: form.image,
        reward: form.reward.trim(),
        is_active: form.is_active,
        sort_order: Number(form.sort_order) || 0,
      };

      if (form.id) {
        await api.put(`/tasks/${form.id}`, payload);
        setMsg('Task updated. Users will see the new task.');
      } else {
        await api.post('/tasks', payload);
        setMsg('New task added. It is now visible to users.');
      }

      resetForm();
      await fetchTasks();
    } catch (err) {
      setError(getApiError(err, 'Could not save the task.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (task) => {
    const id = getId(task);

    if (!window.confirm(`Delete task "${task.title}"?`)) {
      return;
    }

    setBusyId(id);
    setError('');
    setMsg('');

    try {
      await api.delete(`/tasks/${id}`);
      setMsg('Task deleted.');
      if (form.id === id) resetForm();
      await fetchTasks();
    } catch (err) {
      setError(getApiError(err, 'Could not delete the task.'));
    } finally {
      setBusyId('');
    }
  };

  const handleToggle = async (task) => {
    const id = getId(task);
    setBusyId(id);
    setError('');
    setMsg('');

    try {
      await api.put(`/tasks/${id}`, { is_active: task.is_active === false });
      await fetchTasks();
    } catch (err) {
      setError(getApiError(err, 'Could not update the task.'));
    } finally {
      setBusyId('');
    }
  };

  const handleReview = async (submission, status) => {
    const id = getId(submission);
    setReviewingId(id);
    setError('');
    setMsg('');

    try {
      await api.put(`/tasks/submissions/${id}/status`, { status });
      setSubmissions((prev) =>
        prev.map((item) => (getId(item) === id ? { ...item, status } : item))
      );
      setMsg(
        status === 'approved'
          ? 'Submission approved.'
          : 'Submission rejected.'
      );
    } catch (err) {
      setError(getApiError(err, 'Could not update the submission.'));
    } finally {
      setReviewingId('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-5 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-sky-50 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-5 h-5 text-sky-500" />
          </div>

          <div>
            <h3 className="text-gray-900 font-semibold">Daily Tasks</h3>
            <p className="text-gray-400 text-xs mt-1">
              Add and update tasks here. Active tasks are shown to all users in
              the app and on the website, and appear in a popup when the app
              opens. Users complete tasks by submitting a screenshot — view
              their submissions below.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={showForm ? resetForm : startCreate}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
            showForm
              ? 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              : 'bg-sky-500 text-white hover:bg-sky-600'
          }`}
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Close' : 'New Task'}
        </button>
      </div>

      {msg && (
        <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-emerald-700 text-sm font-semibold">Success</p>
            <p className="text-emerald-600 text-xs mt-0.5">{msg}</p>
          </div>
          <button type="button" onClick={() => setMsg('')} className="text-emerald-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-red-700 text-sm font-semibold">Error</p>
            <p className="text-red-600 text-xs mt-0.5">{error}</p>
          </div>
          <button type="button" onClick={() => setError('')} className="text-red-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 ${showForm ? 'lg:grid-cols-2' : ''}`}>
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm border border-sky-100 p-5 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h4 className="text-gray-900 font-semibold text-sm">
                {form.id ? 'Edit Task' : 'Add New Task'}
              </h4>
              {form.id && (
                <span className="text-[10px] uppercase tracking-wide text-sky-500 font-semibold">
                  Editing
                </span>
              )}
            </div>

            <div>
              <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                Task Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Complete daily login"
                className="w-full bg-white border border-sky-100 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                rows={3}
                placeholder="Task ki tafseel likhein..."
                className="w-full bg-white border border-sky-100 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                  Reward (optional)
                </label>
                <input
                  type="text"
                  value={form.reward}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, reward: e.target.value }))
                  }
                  placeholder="e.g. ₹20 bonus"
                  className="w-full bg-white border border-sky-100 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sort_order: e.target.value }))
                  }
                  className="w-full bg-white border border-sky-100 rounded-lg px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-400 text-[10px] uppercase mb-2 block">
                Task Image (optional)
              </label>

              {form.image ? (
                <div className="relative rounded-xl overflow-hidden border border-sky-100 bg-sky-50">
                  <img
                    src={form.image}
                    alt="Task preview"
                    className="w-full max-h-48 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, image: '' }))}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                    aria-label="Remove image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 w-full py-6 rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 text-sky-500 cursor-pointer hover:bg-sky-50 transition-colors">
                  <ImageIcon className="w-6 h-6" />
                  <span className="text-xs font-semibold flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Upload image
                  </span>
                  <span className="text-[10px] text-gray-400">
                    JPG / PNG, max 8MB (auto compress)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                }
                className="w-4 h-4 accent-sky-500"
              />
              <span className="text-sm text-gray-600">
                Active (visible to users)
              </span>
            </label>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                {form.id ? 'Update Task' : 'Save Task'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-lg border border-sky-100 bg-white text-gray-500 text-sm font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {loading ? (
            <div className="flex justify-center py-16 bg-white rounded-xl border border-sky-100">
              <Loader2 className="w-6 h-6 text-sky-500 animate-spin" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-sky-100">
              <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No tasks yet</p>
              <p className="text-gray-300 text-xs mt-1">
                Click "New Task" to add your first task
              </p>
            </div>
          ) : (
            tasks.map((task) => {
              const id = getId(task);
              const active = task.is_active !== false;

              const taskSubs = submissions.filter((sub) => {
                const subTaskId =
                  typeof sub.task_id === 'object'
                    ? sub.task_id?._id
                    : sub.task_id;

                return String(subTaskId || '') === String(id);
              });

              const pendingCount = taskSubs.filter(
                (sub) => sub.status === 'pending'
              ).length;

              const isExpanded = expandedTask === id;

              return (
                <div
                  key={id}
                  className="bg-white rounded-xl border border-sky-100 shadow-sm overflow-hidden"
                >
                  <div className="p-3 flex items-start gap-3">
                    {task.image ? (
                      <img
                        src={task.image}
                        alt={task.title}
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-sky-50"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-sky-50 flex items-center justify-center flex-shrink-0">
                        <ClipboardList className="w-6 h-6 text-sky-300" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {task.title}
                        </p>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                            active
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                              : 'bg-gray-100 text-gray-400 border border-gray-200'
                          }`}
                        >
                          {active ? 'Active' : 'Hidden'}
                        </span>
                      </div>

                      {task.description && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2 whitespace-pre-line">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center flex-wrap gap-2 mt-2">
                        {task.reward && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold">
                            {task.reward}
                          </span>
                        )}

                        <span className="text-[10px] text-gray-400">
                          Order: {Number(task.sort_order) || 0}
                        </span>

                        <div className="flex items-center gap-1 ml-auto">
                          <button
                            type="button"
                            onClick={() => startEdit(task)}
                            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-sky-600 bg-sky-50 hover:bg-sky-100 text-[11px] font-semibold transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggle(task)}
                            disabled={busyId === id}
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                              active
                                ? 'text-gray-500 bg-gray-100 hover:bg-gray-200'
                                : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                            }`}
                          >
                            {active ? 'Hide' : 'Show'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(task)}
                            disabled={busyId === id}
                            className="p-1.5 rounded-lg text-red-500 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
                            aria-label="Delete task"
                          >
                            {busyId === id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedTask(isExpanded ? '' : id)}
                        className="mt-2 w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-500 text-[11px] font-semibold transition-colors"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Submissions ({taskSubs.length})

                        {pendingCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">
                            {pendingCount} pending
                          </span>
                        )}

                        <ChevronDown
                          className={`w-3.5 h-3.5 ml-auto transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-sky-100 bg-sky-50/30 p-3 space-y-2">
                      {taskSubs.length === 0 ? (
                        <div className="text-center py-6">
                          <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-xs text-gray-400">
                            No submissions yet
                          </p>
                        </div>
                      ) : (
                        taskSubs.map((sub) => {
                          const subId = getId(sub);
                          const user = sub.user_id || {};
                          const name =
                            user.full_name || sub.user_name || 'User';
                          const email = user.email || sub.user_email || '';
                          const mobile = user.mobile || sub.user_mobile || '';
                          const status = sub.status || 'pending';
                          const isReviewing = reviewingId === subId;

                          return (
                            <div
                              key={subId}
                              className="flex items-start gap-2 rounded-lg border border-sky-100 bg-white p-2"
                            >
                              <button
                                type="button"
                                onClick={() => setPreviewImage(sub.image)}
                                className="w-14 h-14 rounded-lg overflow-hidden bg-sky-50 flex-shrink-0 border border-sky-100"
                                aria-label="View screenshot"
                              >
                                <img
                                  src={sub.image}
                                  alt={`${name} screenshot`}
                                  className="w-full h-full object-cover"
                                />
                              </button>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-xs font-semibold text-gray-900 truncate">
                                    {name}
                                  </p>

                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                                      status === 'approved'
                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                        : status === 'rejected'
                                        ? 'bg-red-50 text-red-600 border border-red-200'
                                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                                    }`}
                                  >
                                    {status === 'approved'
                                      ? 'Approved'
                                      : status === 'rejected'
                                      ? 'Rejected'
                                      : 'Pending'}
                                  </span>
                                </div>

                                <p className="text-[10px] text-gray-400 truncate">
                                  {email}
                                  {mobile ? ` • ${mobile}` : ''}
                                </p>

                                <p className="text-[10px] text-gray-400">
                                  {sub.createdAt
                                    ? new Date(sub.createdAt).toLocaleString(
                                        'en-IN',
                                        {
                                          day: '2-digit',
                                          month: 'short',
                                          year: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        }
                                      )
                                    : ''}
                                </p>

                                {sub.note && (
                                  <p className="text-[11px] text-gray-500 mt-1 whitespace-pre-line">
                                    {sub.note}
                                  </p>
                                )}

                                <div className="flex items-center gap-1 mt-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleReview(sub, 'approved')}
                                    disabled={isReviewing || status === 'approved'}
                                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-[10px] font-bold transition-colors disabled:opacity-50"
                                  >
                                    {isReviewing ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Check className="w-3 h-3" />
                                    )}
                                    Approve
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleReview(sub, 'rejected')}
                                    disabled={isReviewing || status === 'rejected'}
                                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-[10px] font-bold transition-colors disabled:opacity-50"
                                  >
                                    <X className="w-3 h-3" />
                                    Reject
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImage('')}
        >
          <img
            src={previewImage}
            alt="Submission screenshot"
            className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          <button
            type="button"
            onClick={() => setPreviewImage('')}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
            aria-label="Close screenshot"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   ADMIN PAGE
========================================================= */

export default function Admin() {
  const {
    user,
    loading: authLoading,
  } = useAuth();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] =
    useState('users');

  const [stats, setStats] =
    useState(null);

  const [users, setUsers] =
    useState([]);

  const [searchQuery, setSearchQuery] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  const fetchAdminData = useCallback(
    async () => {
      setLoading(true);

      try {
        const [
          statsRes,
          usersRes,
        ] = await Promise.allSettled([
          api.get('/admin/stats'),
          api.get('/admin/users'),
        ]);

        if (
          statsRes.status ===
          'fulfilled'
        ) {
          const statsData =
            statsRes.value?.data;

          setStats(
            statsData &&
              typeof statsData ===
                'object'
              ? statsData
              : {}
          );
        } else {
          setStats({});
        }

        if (
          usersRes.status ===
          'fulfilled'
        ) {
          setUsers(
            asArray(
              usersRes.value?.data,
              ['users', 'data']
            )
          );
        } else {
          setUsers([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (
      !authLoading &&
      user &&
      user.role !== 'admin'
    ) {
      navigate(
        '/dashboard',
        { replace: true }
      );
    }
  }, [
    user,
    authLoading,
    navigate,
  ]);

  useEffect(() => {
    if (
      !authLoading &&
      user?.role === 'admin'
    ) {
      fetchAdminData();
    }
  }, [
    authLoading,
    user,
    fetchAdminData,
  ]);

  if (
    authLoading ||
    !user
  ) {
    return <Spinner />;
  }

  if (
    user.role !== 'admin'
  ) {
    return <Spinner />;
  }

  const safeUsers =
    Array.isArray(users)
      ? users
      : [];

  const filteredUsers =
    safeUsers.filter((u) => {
      if (!searchQuery.trim())
        return true;

      const q =
        searchQuery.toLowerCase();

      return (
        String(
          u.full_name || ''
        )
          .toLowerCase()
          .includes(q) ||
        String(
          u.email || ''
        )
          .toLowerCase()
          .includes(q) ||
        String(
          u.mobile || ''
        ).includes(q)
      );
    });

  const totalUsers =
    stats?.total_users ??
    stats?.totalUsers ??
    safeUsers.length ??
    0;

  const totalTrades =
    stats?.total_trades ??
    stats?.totalTrades ??
    0;

  const activeTrades =
    stats?.active_trades ??
    stats?.activeTrades ??
    0;

  const pendingTransactions =
    stats?.pending_transactions ??
    stats?.pendingTransactions ??
    0;

  const totalDeposits =
    stats?.total_deposits ??
    stats?.totalDeposits ??
    0;

  const totalWithdrawals =
    stats?.total_withdrawals ??
    stats?.totalWithdrawals ??
    0;

  const appInstalls = stats?.appInstalls || {};

  const appInstallsTotal =
    appInstalls.total ??
    stats?.app_installs ??
    0;

  const appInstallsToday =
    appInstalls.activeToday ?? 0;

  const appInstallsWeek =
    appInstalls.activeWeek ?? 0;

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">

      <div className="relative z-10 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex items-center justify-between gap-4 flex-wrap">

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-sky-500" />
            </div>

            <div>
              <h1 className="font-heading text-2xl font-bold text-gray-900">
                Admin Panel
              </h1>

              <p className="text-gray-400 text-sm">
                Manage users, transactions, trades, wallets and notifications
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchAdminData}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-sky-100 text-gray-500 hover:bg-gray-50 text-xs font-medium disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                loading ? 'animate-spin' : ''
              }`}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* STATS */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

              <StatCard
                icon={Users}
                label="Total Users"
                value={totalUsers}
                color="sky"
              />

              <StatCard
                icon={ArrowLeftRight}
                label="Total Trades"
                value={totalTrades}
                color="blue"
              />

              <StatCard
                icon={Activity}
                label="Active Trades"
                value={activeTrades}
                color="violet"
              />

              <StatCard
                icon={Clock}
                label="Pending Txns"
                value={pendingTransactions}
                color="red"
              />

              <StatCard
                icon={TrendingUp}
                label="Total Deposits"
                value={formatCurrency(
                  num(totalDeposits)
                )}
                color="emerald"
              />

              <StatCard
                icon={TrendingDown}
                label="Total Withdrawals"
                value={formatCurrency(
                  num(totalWithdrawals)
                )}
                color="cyan"
              />

              <StatCard
                icon={Smartphone}
                label="App Installs"
                value={appInstallsTotal}
                color="sky"
                sub={`${appInstallsToday} active today · ${appInstallsWeek} this week`}
              />
            </div>

            {/* TABS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 bg-white p-1.5 rounded-xl shadow-sm border border-sky-100">
              {TABS.map((tab) => {
                const TabIcon =
                  tab.icon;

                return (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() =>
                      setActiveTab(
                        tab.id
                      )
                    }
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-sky-50 text-sky-600 shadow-sm'
                        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />

                    <span>
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* CONTENT */}
            <div className="animate-fade-in">

              {/* USERS */}
              {activeTab === 'users' && (
                <div className="space-y-4">

                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) =>
                          setSearchQuery(
                            e.target.value
                          )
                        }
                        placeholder="Search users..."
                        className="w-full bg-white border border-sky-100 rounded-lg pl-10 pr-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
                      />
                    </div>

                    <span className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-500 text-xs font-medium border border-gray-200">
                      {filteredUsers.length} users
                    </span>
                  </div>

                  <div className="space-y-3">
                    {filteredUsers.map(
                      (u) => (
                        <UserCard
                          key={getId(u)}
                          user={u}
                          onRefresh={
                            fetchAdminData
                          }
                        />
                      )
                    )}

                    {filteredUsers.length ===
                      0 && (
                      <div className="text-center py-12">
                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />

                        <p className="text-gray-400 text-sm">
                          No users found
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* VERIFY */}
              {activeTab === 'verify' && (
                <VerifyTab
                  onRefresh={
                    fetchAdminData
                  }
                />
              )}

              {/* TRANSACTIONS */}
              {activeTab === 'txns' && (
                <TransactionsTab />
              )}

              {/* TRADES */}
              {activeTab === 'data' && (
                <TradeDataTab />
              )}

              {/* WALLETS */}
              {activeTab === 'wallets' && (
                <WalletsTab
                  users={safeUsers}
                />
              )}

              {/* NOTIFICATIONS */}
              {activeTab ===
                'notifications' && (
                <NotificationsTab
                  users={safeUsers}
                />
              )}

              {/* DAILY TASKS */}
              {activeTab === 'tasks' && (
                <TasksTab />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
