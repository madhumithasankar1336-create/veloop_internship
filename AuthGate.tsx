import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  Gift,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  User as UserIcon,
  UserPlus,
  Zap,
} from 'lucide-react';
import { auth, googleProvider } from '../../firebase';
import {
  clearLocalSession,
  createUserAccount,
  getLocalAccounts,
  LoadedUserAccount,
  loadLocalSession,
  loadUserAccount,
  LocalVaultAccount,
  loginDemoLocalAccount,
  loginLocalAccount,
  loginLocalWithPin,
  registerLocalAccount,
  sanitizeDisplayName,
} from '../../services/userAccountService';
import {
  LevelHexBadge,
  TreasureVaultChest,
  VECoinIcon,
} from '../CustomBadges/CustomBadges';
import { UniqueBackground } from '../UniqueBackground/UniqueBackground';

type AuthTab = 'login' | 'create';
type LoginMethod = 'password' | 'pin';
type PassTheme = 'gold' | 'purple' | 'cyan';

const EMBLEMS = ['🚀', '👑', '💎', '🛡️', '🔥', '⚡'];
const PASS_THEMES: { id: PassTheme; label: string; dot: string; cardClass: string }[] = [
  {
    id: 'gold',
    label: 'Vault',
    dot: '#fad87a',
    cardClass: 'border-amber-400/40 bg-gradient-to-br from-amber-500/20 via-[#1a1d32] to-indigo-500/10',
  },
  {
    id: 'purple',
    label: 'Nebula',
    dot: '#818cf8',
    cardClass: 'border-indigo-400/40 bg-gradient-to-br from-indigo-500/25 via-[#1a1d32] to-purple-500/15',
  },
  {
    id: 'cyan',
    label: 'Cyber',
    dot: '#22d3ee',
    cardClass: 'border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 via-[#1a1d32] to-emerald-500/10',
  },
];

function generateVeloopId(): string {
  return `VL-${Math.floor(1000 + Math.random() * 9000)}`;
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'transparent' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 25, label: 'Weak', color: '#fb7185' };
  if (score === 2) return { score: 55, label: 'Fair', color: '#fbbf24' };
  if (score === 3) return { score: 80, label: 'Good', color: '#22d3ee' };
  return { score: 100, label: 'Strong', color: '#34d399' };
}

function formatFriendlyAuthError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (raw.includes('popup-closed-by-user')) {
    return 'Google sign-in popup was closed. You can also sign in using Password, Vault PIN, or Instant Demo.';
  }
  if (raw.includes('popup-blocked')) {
    return 'Popup blocked by browser. Use Email/Password, Vault PIN, or Instant Demo below.';
  }
  if (raw.includes('unauthorized-domain')) {
    return 'Google OAuth is not whitelisted on this domain — use Password, 4-Digit Vault PIN, or Create Account below!';
  }
  if (raw.includes('Missing or insufficient permissions')) {
    return 'Account permission check failed. Please use Vault Login or Instant Demo.';
  }
  if (raw.startsWith('{') && raw.includes('"error"')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      if (parsed.error) return parsed.error;
    } catch {
      // ignore JSON parse failure
    }
  }
  return raw || fallback;
}

interface AuthGateProps {
  children: (ctx: {
    user: User;
    initialAccount: LoadedUserAccount;
    onSignOut: () => Promise<void>;
  }) => React.ReactNode;
}

export const AuthGate: React.FC<AuthGateProps> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<LoadedUserAccount | null>(null);
  const [localAccount, setLocalAccount] = useState<LocalVaultAccount | null>(() => loadLocalSession());
  const [savedAccounts, setSavedAccounts] = useState<LocalVaultAccount[]>(() => getLocalAccounts());
  const [checkingAccount, setCheckingAccount] = useState(false);

  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password');
  const [showPassword, setShowPassword] = useState(false);

  // Sign-In state
  const [identifier, setIdentifier] = useState('demo@veloop.in');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginPin, setLoginPin] = useState('');

  // Create-Account state
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [regPin, setRegPin] = useState('');
  const [referralInput, setReferralInput] = useState('');
  const [veloopId, setVeloopId] = useState(() => generateVeloopId());
  const [avatarEmblem, setAvatarEmblem] = useState('🚀');
  const [accentTheme, setAccentTheme] = useState<PassTheme>('gold');
  const [termsAccepted, setTermsAccepted] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pendingCreateDraftRef = useRef<{
    displayName: string;
    referralInput: string;
  } | null>(null);

  const passwordStrength = useMemo(() => getPasswordStrength(regPassword), [regPassword]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setErrorMsg(null);

      if (!nextUser) {
        setAccount(null);
        setAuthReady(true);
        setCheckingAccount(false);
        return;
      }

      setAuthReady(true);
      setCheckingAccount(true);

      try {
        const existing = await loadUserAccount(nextUser.uid);
        const draft = pendingCreateDraftRef.current;
        if (existing) {
          setAccount(existing);
          pendingCreateDraftRef.current = null;
        } else if (draft) {
          const created = await createUserAccount({
            uid: nextUser.uid,
            email: nextUser.email || 'member@veloop.app',
            displayName: draft.displayName || nextUser.displayName || 'VeLooper',
            referredBy: draft.referralInput,
          });
          setAccount(created);
          pendingCreateDraftRef.current = null;
        } else {
          setAccount(null);
          setDisplayName((prev) => prev || sanitizeDisplayName(nextUser.displayName || ''));
        }
      } catch (err) {
        setErrorMsg(formatFriendlyAuthError(err, 'Unable to load your VELOOP account.'));
      } finally {
        setCheckingAccount(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLocalLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const res =
      loginMethod === 'password'
        ? loginLocalAccount(identifier, loginPassword)
        : loginLocalWithPin(identifier, loginPin);

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    setSavedAccounts(getLocalAccounts());
    setLocalAccount(res.account);
  };

  const handleDemoLogin = () => {
    setErrorMsg(null);
    const demo = loginDemoLocalAccount();
    setSavedAccounts(getLocalAccounts());
    setLocalAccount(demo);
  };

  const handleCreateLocalAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (regPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter carefully.');
      return;
    }
    if (!termsAccepted) {
      setErrorMsg('Please confirm account creation to continue.');
      return;
    }

    const res = registerLocalAccount({
      displayName,
      email,
      password: regPassword,
      pin: regPin || '1234',
      referredBy: referralInput,
      veloopId,
      avatarEmblem,
      accentTheme,
    });

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    setSavedAccounts(getLocalAccounts());
    setLocalAccount(res.account);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(
        formatFriendlyAuthError(
          err,
          'Could not sign in with Google. Use Password, Vault PIN, or Instant Demo instead.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteOnboardingProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);

    const cleanName = sanitizeDisplayName(displayName);
    if (cleanName.length < 2) {
      setErrorMsg('Please enter a display name (at least 2 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createUserAccount({
        uid: user.uid,
        email: user.email || 'member@veloop.app',
        displayName: cleanName,
        referredBy: referralInput,
      });
      setAccount(created);
    } catch (err) {
      setErrorMsg(
        formatFriendlyAuthError(err, 'Failed to create your VELOOP account. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    clearLocalSession();
    setLocalAccount(null);
    setSavedAccounts(getLocalAccounts());
    if (user) {
      try {
        await signOut(auth);
      } catch {
        // ignore Firebase signOut errors for local sessions
      }
    }
    setAccount(null);
    pendingCreateDraftRef.current = null;
    setErrorMsg(null);
  };

  // Active Local Vault session -> render full LevelDashboard immediately
  if (localAccount) {
    const pseudoUser = {
      uid: localAccount.progress.uid,
      email: localAccount.privateInfo.email,
      displayName: localAccount.progress.displayName,
    } as User;

    return (
      <>
        {children({
          user: pseudoUser,
          initialAccount: localAccount,
          onSignOut: handleSignOut,
        })}
      </>
    );
  }

  // Loading gate while checking Firebase Auth or Firestore profile
  if (!authReady || checkingAccount) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#161827] p-4 text-slate-100">
        <UniqueBackground />
        <div className="veloop-card-gold relative z-10 flex flex-col items-center rounded-2xl px-8 py-10 text-center">
          <Loader2 className="h-9 w-9 animate-spin text-amber-300" />
          <p className="mt-4 font-display text-base font-bold text-white">
            {checkingAccount ? 'Loading Your VELOOP Account...' : 'Checking Authentication...'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Syncing your level progression and vault balance
          </p>
        </div>
      </div>
    );
  }

  // Authenticated with Google, but first-time user -> Complete Account Creation
  if (user && account) {
    return (
      <>
        {children({
          user,
          initialAccount: account,
          onSignOut: handleSignOut,
        })}
      </>
    );
  }

  if (user && !account) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#161827] p-4 text-slate-100">
        <UniqueBackground />
        <div className="veloop-card-gold relative z-10 w-full max-w-md rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display text-base font-extrabold text-white">
              VELOOP Rewards
            </span>
            <span className="text-xs text-amber-300">Step 2 of 2</span>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <LevelHexBadge levelCode="01" size="sm" accent="gold" />
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Create Your VELOOP Account
              </h1>
              <p className="mt-0.5 truncate text-xs text-slate-400">
                Signed in as {user.email}
              </p>
            </div>
          </div>

          <form onSubmit={handleCompleteOnboardingProfile} className="mt-6 space-y-4">
            <div>
              <label htmlFor="onboarding-name" className="block text-xs font-semibold text-slate-200">
                Display Name / VeLooper Handle
              </label>
              <input
                id="onboarding-name"
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Madhu"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#121524] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="onboarding-referral" className="block text-xs font-semibold text-slate-200">
                Referral Code (Optional)
              </label>
              <input
                id="onboarding-referral"
                type="text"
                maxLength={32}
                value={referralInput}
                onChange={(e) => setReferralInput(e.target.value)}
                placeholder="e.g. VELOOP-2026-VIP (+100 Bonus XP)"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#121524] px-3.5 py-2.5 font-mono-tabular text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="veloop-gold-btn flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              Create Account &amp; Enter Dashboard
            </button>
          </form>

          <button
            type="button"
            onClick={handleSignOut}
            className="mt-4 w-full text-center text-xs font-medium text-slate-400 hover:text-white"
          >
            Use a different account
          </button>
        </div>
      </div>
    );
  }

  // Live preview values for the VELOOP Vault Pass card on the left column
  const matchedSaved = savedAccounts.find(
    (a) =>
      a.privateInfo.email.toLowerCase() === identifier.trim().toLowerCase() ||
      a.veloopId.toLowerCase() === identifier.trim().toLowerCase()
  );

  const passName =
    activeTab === 'create'
      ? displayName.trim() || 'New VeLooper'
      : matchedSaved?.progress.displayName || 'VELOOP Member';
  const passId =
    activeTab === 'create' ? veloopId : matchedSaved?.veloopId || 'VL-XXXX';
  const passEmblem =
    activeTab === 'create' ? avatarEmblem : matchedSaved?.avatarEmblem || '🏆';
  const passThemeId: PassTheme =
    activeTab === 'create' ? accentTheme : matchedSaved?.accentTheme || 'gold';
  const passThemeObj = PASS_THEMES.find((t) => t.id === passThemeId) || PASS_THEMES[0];

  const hasReferral = referralInput.trim().length >= 3;
  const welcomeBonusXP = hasReferral ? '+250 XP · +25 VEs' : '+150 XP · +15 VEs';

  return (
    <div className="relative min-h-screen bg-[#161827] text-slate-100">
      <UniqueBackground />

      {/* Header */}
      <header className="relative z-10 border-b border-white/8 bg-[#161827]/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <span className="font-display text-lg font-extrabold tracking-tight text-white">
            VELOOP Rewards
          </span>
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="hidden sm:inline">Level-Up Progression Hub</span>
            <button
              type="button"
              onClick={() => {
                setActiveTab(activeTab === 'login' ? 'create' : 'login');
                setErrorMsg(null);
              }}
              className="font-semibold text-amber-300 hover:text-amber-200"
            >
              {activeTab === 'login' ? 'Create Account' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
        {/* Left Showcase Column */}
        <div className="space-y-5 lg:col-span-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
              VELOOP Member Portal
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl text-balance">
              {activeTab === 'create'
                ? 'Forge your unique VELOOP Vault Pass.'
                : 'Sign in to unlock your Level-Up Dashboard.'}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Create your unique VELOOP ID or sign in with Password, 4-Digit Vault PIN, or Instant Demo to save XP progress, unlock rewards, and play XP Catcher.
            </p>
          </div>

          {/* Live VELOOP Vault Pass Preview Card */}
          <div className={`rounded-2xl border p-5 shadow-xl backdrop-blur-md transition-all ${passThemeObj.cardClass}`}>
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-cyan-300">
                VELOOP Vault Pass
              </span>
              <span className="font-mono-tabular text-xs font-bold tracking-wider text-amber-300">
                {passId}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-[#121524]/80 text-3xl shadow-inner">
                {passEmblem}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-lg font-bold text-white">
                  {passName}
                </div>
                <div className="mt-0.5 text-xs text-slate-300">
                  {activeTab === 'create'
                    ? `Level 01 · Starter Member${hasReferral ? ' · Referral Applied' : ''}`
                    : matchedSaved
                      ? `${matchedSaved.progress.currentXP.toLocaleString()} XP · ${matchedSaved.progress.totalVEs} VEs · ${matchedSaved.progress.totalGems} Gems`
                      : 'Sign in to sync your rewards'}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <span className="font-semibold text-emerald-300">
                {activeTab === 'create' ? `⚡ ${welcomeBonusXP} · 2 Gems` : '⚡ Vault Sync Active'}
              </span>
              <span className="text-amber-200">🏅 First Login Badge</span>
            </div>
          </div>

          {/* Welcome Bonus Strip */}
          <div className="veloop-card-gold flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
            <div className="flex items-center gap-3.5">
              <LevelHexBadge levelCode="01" size="sm" accent="gold" />
              <div>
                <div className="text-xs text-amber-200">New Member Welcome Bonus</div>
                <div className="mt-0.5 font-display text-base font-bold text-white">
                  +150 XP · +15 VEs · 2 Gems
                </div>
                <div className="text-[11px] text-slate-400">
                  Credited automatically when you create an account
                </div>
              </div>
            </div>
            <TreasureVaultChest className="h-14 w-18 shrink-0" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="veloop-card rounded-xl p-3.5">
              <Trophy className="h-5 w-5 text-amber-300" />
              <div className="mt-2 font-display text-sm font-bold text-white">8 Level Tiers</div>
              <p className="mt-0.5 text-xs text-slate-400">
                Track milestones from Starter to Velox Luminary
              </p>
            </div>
            <div className="veloop-card rounded-xl p-3.5">
              <Gamepad2 className="h-5 w-5 text-indigo-300" />
              <div className="mt-2 font-display text-sm font-bold text-white">XP Catcher</div>
              <p className="mt-0.5 text-xs text-slate-400">
                20s skill rounds with 2X boosters and best scores
              </p>
            </div>
            <div className="veloop-card rounded-xl p-3.5">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <div className="mt-2 font-display text-sm font-bold text-white">Vault Synced</div>
              <p className="mt-0.5 text-xs text-slate-400">
                Progress &amp; rewards saved directly to your profile
              </p>
            </div>
          </div>
        </div>

        {/* Right Auth Card Column */}
        <div className="lg:col-span-6 lg:pl-6">
          <div className="veloop-card-gold mx-auto w-full max-w-md rounded-2xl p-6 sm:p-7">
            {/* Segmented Mode Tabs: Sign In / Create Account */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 rounded-xl bg-[#121524] p-1 ring-1 ring-white/10"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'login'}
                onClick={() => {
                  setActiveTab('login');
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 font-display text-xs font-bold transition-colors ${
                  activeTab === 'login'
                    ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'create'}
                onClick={() => {
                  setActiveTab('create');
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 font-display text-xs font-bold transition-colors ${
                  activeTab === 'create'
                    ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserPlus className="h-4 w-4" />
                Create Account
              </button>
            </div>

            {activeTab === 'login' ? (
              <div className="mt-5 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Welcome Back</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Sign in with your Email / VELOOP ID, 4-Digit Vault PIN, or jump straight into the Demo Dashboard.
                  </p>
                </div>

                {/* Quick-Select Saved Accounts */}
                {savedAccounts.length > 0 && (
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Quick Select Saved Account
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {savedAccounts.slice(0, 4).map((acc) => (
                        <button
                          key={acc.progress.uid}
                          type="button"
                          onClick={() => {
                            setIdentifier(acc.privateInfo.email);
                            setErrorMsg(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121524] px-2.5 py-1 text-xs text-slate-200 transition hover:border-amber-400/50"
                        >
                          <span>{acc.avatarEmblem || '🏆'}</span>
                          <span>{acc.progress.displayName.split(' ')[0]}</span>
                          <span className="font-mono-tabular text-[10px] text-amber-300">
                            {acc.veloopId}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Password vs 4-Digit Vault PIN Switch */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod('password');
                      setErrorMsg(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                      loginMethod === 'password'
                        ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-300'
                        : 'border-white/10 bg-[#121524] text-slate-400 hover:text-white'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" /> Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod('pin');
                      setErrorMsg(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                      loginMethod === 'pin'
                        ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-300'
                        : 'border-white/10 bg-[#121524] text-slate-400 hover:text-white'
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" /> 4-Digit Vault PIN
                  </button>
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {errorMsg}
                  </p>
                )}

                <form onSubmit={handleLocalLoginSubmit} className="space-y-3.5">
                  <div>
                    <label htmlFor="login-identifier" className="block text-xs font-semibold text-slate-200">
                      Email Address or VELOOP ID
                    </label>
                    <div className="relative mt-1">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="login-identifier"
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="demo@veloop.in or VL-7042"
                        className="w-full rounded-xl border border-white/15 bg-[#121524] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {loginMethod === 'password' ? (
                    <div>
                      <label htmlFor="login-password" className="block text-xs font-semibold text-slate-200">
                        Password
                      </label>
                      <div className="relative mt-1">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full rounded-xl border border-white/15 bg-[#121524] py-2.5 pl-9 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label="Toggle password visibility"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="login-pin" className="block text-xs font-semibold text-slate-200">
                        4-Digit Vault PIN
                      </label>
                      <div className="relative mt-1">
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="login-pin"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          required
                          value={loginPin}
                          onChange={(e) => setLoginPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="e.g. 1234"
                          className="w-full rounded-xl border border-white/15 bg-[#121524] py-2.5 pl-9 pr-3.5 font-mono-tabular text-sm tracking-widest text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="veloop-gold-btn flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold"
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <div className="h-px flex-1 bg-white/10" />
                  <span>or</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 font-display text-xs font-bold text-amber-200 transition hover:bg-amber-400/20"
                  >
                    <Zap className="h-4 w-4 text-amber-300" />
                    Instant Demo Login (Level 05 · 6,420 XP)
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleGoogleSignIn}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#121524] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-white/30 disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <GoogleMark />}
                    Continue with Google (Optional)
                  </button>
                </div>

                <p className="text-center text-[11px] text-slate-400">
                  Demo: <code className="rounded bg-white/5 px-1.5 py-0.5 text-cyan-300">demo@veloop.in</code> · Pass:{' '}
                  <code className="rounded bg-white/5 px-1.5 py-0.5 text-cyan-300">veloop123</code> · PIN:{' '}
                  <code className="rounded bg-white/5 px-1.5 py-0.5 text-cyan-300">1234</code>
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateLocalAccount} className="mt-5 space-y-3.5">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Create Your Account</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Customize your unique VELOOP ID &amp; Vault Pass and claim your instant welcome bonus.
                  </p>
                </div>

                {/* Unique VELOOP ID Generator */}
                <div>
                  <span className="block text-xs font-semibold text-slate-200">Your Unique VELOOP ID</span>
                  <div className="mt-1 flex items-center justify-between rounded-xl border border-dashed border-amber-400/40 bg-amber-400/5 px-3.5 py-2">
                    <span className="font-mono-tabular text-sm font-extrabold tracking-wider text-amber-300">
                      {veloopId}
                    </span>
                    <button
                      type="button"
                      onClick={() => setVeloopId(generateVeloopId())}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#121524] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-400/50"
                    >
                      <RefreshCw className="h-3 w-3" /> Shuffle ID
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="signup-display-name" className="block text-xs font-semibold text-slate-200">
                      Display Name
                    </label>
                    <div className="relative mt-1">
                      <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-display-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={40}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-white/15 bg-[#121524] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-200">
                      Email Address
                    </label>
                    <div className="relative mt-1">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/15 bg-[#121524] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-200">
                      Password (6+ chars)
                    </label>
                    <div className="relative mt-1">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Create password"
                        className="w-full rounded-xl border border-white/15 bg-[#121524] py-2 pl-9 pr-8 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    {regPassword && (
                      <div className="mt-1 flex items-center gap-2">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${passwordStrength.score}%`, background: passwordStrength.color }}
                          />
                        </div>
                        <span className="text-[10px] font-bold" style={{ color: passwordStrength.color }}>
                          {passwordStrength.label}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="signup-confirm-password" className="block text-xs font-semibold text-slate-200">
                      Confirm Password
                    </label>
                    <div className="relative mt-1">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full rounded-xl border border-white/15 bg-[#121524] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="signup-pin" className="block text-xs font-semibold text-slate-200">
                      4-Digit PIN (Optional)
                    </label>
                    <div className="relative mt-1">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-pin"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={regPin}
                        onChange={(e) => setRegPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="Default: 1234"
                        className="w-full rounded-xl border border-white/15 bg-[#121524] py-2 pl-9 pr-3 font-mono-tabular text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-referral-code" className="block text-xs font-semibold text-slate-200">
                      Referral Code (Optional)
                    </label>
                    <div className="relative mt-1">
                      <Gift className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-referral-code"
                        type="text"
                        maxLength={32}
                        value={referralInput}
                        onChange={(e) => setReferralInput(e.target.value)}
                        placeholder="VELOOP-2026 (+100 XP)"
                        className="w-full rounded-xl border border-white/15 bg-[#121524] py-2 pl-9 pr-3 font-mono-tabular text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Emblem & Pass Theme Pickers */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <span className="block text-xs font-semibold text-slate-200">Avatar Emblem</span>
                    <div className="mt-1 grid grid-cols-6 gap-1">
                      {EMBLEMS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setAvatarEmblem(em)}
                          className={`rounded-lg border py-1.5 text-base transition ${
                            avatarEmblem === em
                              ? 'border-amber-400 bg-amber-400/20 scale-105'
                              : 'border-white/10 bg-[#121524] hover:border-white/30'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-200">Vault Pass Theme</span>
                    <div className="mt-1 grid grid-cols-3 gap-1.5">
                      {PASS_THEMES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setAccentTheme(t.id)}
                          className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[11px] font-semibold transition ${
                            accentTheme === t.id
                              ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                              : 'border-white/10 bg-[#121524] text-slate-400 hover:text-white'
                          }`}
                        >
                          <span className="h-2 w-2 rounded-full" style={{ background: t.dot }} />
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#121524] accent-amber-400"
                  />
                  <span>
                    Save my VELOOP level progression, earned VEs, and activity history to my account.
                  </span>
                </label>

                {errorMsg && (
                  <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="veloop-gold-btn flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold"
                >
                  <Sparkles className="h-4 w-4" />
                  Create Account &amp; Claim {hasReferral ? '+250 XP' : '+150 XP'}
                </button>

                <div className="flex items-center justify-center gap-2 pt-0.5 text-[11px] text-slate-400">
                  <VECoinIcon className="h-4 w-4" />
                  <span>Instant welcome bonus + VELOOP Vault Pass included</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
    <path
      fill="currentColor"
      d="M21.35 11.1H12.18V13.83H18.69C18.36 17.64 15.19 19.27 12.19 19.27C8.36 19.27 5.03 16.25 5.03 12C5.03 7.75 8.36 4.73 12.19 4.73C15.29 4.73 17.1 6.7 17.1 6.7L19 4.72C19 4.72 16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12C2.03 17.2 6.42 22 12.1 22C17.35 22 21.5 18.33 21.5 12.91C21.5 11.76 21.35 11.1 21.35 11.1Z"
    />
  </svg>
);
