import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ActivityCategory, XPActivityItem } from '../types/level';

export interface UserProgressRecord {
  uid: string;
  displayName: string;
  currentXP: number;
  tasksDone: number;
  streakDays: number;
  streakClaimedToday: boolean;
  xpEarnedToday: number;
  veEarnedToday: number;
  totalVEs: number;
  totalGems: number;
  bestGameScore: number;
  claimedLevelUps: number[];
  lastActivityDate: string;
}

export interface UserPrivateRecord {
  uid: string;
  email: string;
  referralCode: string;
  referredBy: string;
}

export interface LoadedUserAccount {
  progress: UserProgressRecord;
  privateInfo: UserPrivateRecord;
  activities: XPActivityItem[];
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function sanitizeDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 40);
}

export function sanitizeReferralInput(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

function buildReferralCode(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = (clean.slice(-6) || 'MEMBER').padEnd(6, 'X');
  return `VELOOP-${suffix}`;
}

export async function loadUserAccount(
  uid: string
): Promise<LoadedUserAccount | null> {
  const userPath = `users/${uid}`;
  let progressSnap;
  try {
    progressSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!progressSnap.exists()) {
    return null;
  }

  const rawProgress = progressSnap.data();
  const today = getTodayIsoDate();
  const isNewDay = rawProgress.lastActivityDate !== today;

  const progress: UserProgressRecord = {
    uid: String(rawProgress.uid),
    displayName: String(rawProgress.displayName || 'VeLooper'),
    currentXP: Number(rawProgress.currentXP ?? 0),
    tasksDone: isNewDay ? 0 : Number(rawProgress.tasksDone ?? 0),
    streakDays: Number(rawProgress.streakDays ?? 1),
    streakClaimedToday: isNewDay
      ? false
      : Boolean(rawProgress.streakClaimedToday),
    xpEarnedToday: isNewDay ? 0 : Number(rawProgress.xpEarnedToday ?? 0),
    veEarnedToday: isNewDay ? 0 : Number(rawProgress.veEarnedToday ?? 0),
    totalVEs: Number(rawProgress.totalVEs ?? 0),
    totalGems: Number(rawProgress.totalGems ?? 0),
    bestGameScore: Number(rawProgress.bestGameScore ?? 0),
    claimedLevelUps: Array.isArray(rawProgress.claimedLevelUps)
      ? rawProgress.claimedLevelUps.map(Number)
      : [1],
    lastActivityDate: today,
  };

  // Sync daily rollover cleanly if needed
  if (isNewDay) {
    try {
      await updateDoc(doc(db, 'users', uid), {
        tasksDone: 0,
        streakClaimedToday: false,
        xpEarnedToday: 0,
        veEarnedToday: 0,
        lastActivityDate: today,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  // Load isolated PII record
  const privatePath = `users/${uid}/private/info`;
  let privateInfo: UserPrivateRecord = {
    uid,
    email: '',
    referralCode: buildReferralCode(uid),
    referredBy: '',
  };

  try {
    const privateSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (privateSnap.exists()) {
      const pData = privateSnap.data();
      privateInfo = {
        uid: String(pData.uid),
        email: String(pData.email ?? ''),
        referralCode: String(pData.referralCode ?? buildReferralCode(uid)),
        referredBy: String(pData.referredBy ?? ''),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  // Load recent XP activities (scoped by uid without composite index requirement, sorted desc in memory)
  const activitiesPath = `users/${uid}/activities`;
  const rawActivities: { item: XPActivityItem; createdMs: number }[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'activities'),
      where('uid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const createdAtVal = d.createdAt as
        | { toMillis?: () => number }
        | undefined;
      const createdMs =
        createdAtVal && typeof createdAtVal.toMillis === 'function'
          ? createdAtVal.toMillis()
          : 0;
      rawActivities.push({
        createdMs,
        item: {
          id: docSnap.id,
          title: String(d.title),
          category: d.category as Exclude<ActivityCategory, 'all'>,
          xpAmount: Number(d.xpAmount ?? 0),
          veAmount: Number(d.veAmount ?? 0) || undefined,
          timestamp: String(d.timestampLabel ?? 'Recently'),
          isDemo: false,
        },
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, activitiesPath);
  }

  rawActivities.sort((a, b) => b.createdMs - a.createdMs);
  const activities = rawActivities.slice(0, 20).map((entry) => entry.item);

  return {
    progress,
    privateInfo,
    activities,
  };
}

export async function createUserAccount(params: {
  uid: string;
  email: string;
  displayName: string;
  referredBy?: string;
}): Promise<LoadedUserAccount> {
  const { uid, email, displayName, referredBy = '' } = params;
  const cleanName = sanitizeDisplayName(displayName);
  if (cleanName.length < 2) {
    throw new Error('Display name must be at least 2 characters.');
  }

  const cleanReferredBy = sanitizeReferralInput(referredBy);
  const referralCode = buildReferralCode(uid);
  const today = getTodayIsoDate();
  const welcomeXP = cleanReferredBy ? 250 : 150;
  const welcomeVEs = cleanReferredBy ? 25 : 15;

  const progressPayload = {
    uid,
    displayName: cleanName,
    currentXP: welcomeXP,
    tasksDone: 0,
    streakDays: 1,
    streakClaimedToday: false,
    xpEarnedToday: welcomeXP,
    veEarnedToday: welcomeVEs,
    totalVEs: welcomeVEs,
    totalGems: 2,
    bestGameScore: 0,
    claimedLevelUps: [1],
    lastActivityDate: today,
  };

  // Step 1: Create root user progress doc first (satisfies parentUserExists check)
  try {
    await setDoc(doc(db, 'users', uid), {
      ...progressPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
  }

  // Step 2: Create isolated private PII doc
  const safeEmail = email.trim().slice(0, 200) || 'member@veloop.app';
  try {
    await setDoc(doc(db, 'users', uid, 'private', 'info'), {
      uid,
      email: safeEmail,
      referralCode,
      referredBy: cleanReferredBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `users/${uid}/private/info`
    );
  }

  // Step 3: Record Welcome Bonus activity
  const welcomeActivityId = `act_welcome_${Date.now()}`;
  const welcomeTimeLabel = `Today, ${new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
  const welcomeTitle = cleanReferredBy
    ? 'Account Created + Referral Welcome Bonus'
    : 'Account Created · Welcome Bonus';

  try {
    await setDoc(doc(db, 'users', uid, 'activities', welcomeActivityId), {
      uid,
      title: welcomeTitle,
      category: 'referrals',
      xpAmount: welcomeXP,
      veAmount: welcomeVEs,
      timestampLabel: welcomeTimeLabel,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `users/${uid}/activities/${welcomeActivityId}`
    );
  }

  return {
    progress: progressPayload,
    privateInfo: {
      uid,
      email: safeEmail,
      referralCode,
      referredBy: cleanReferredBy,
    },
    activities: [
      {
        id: welcomeActivityId,
        title: welcomeTitle,
        category: 'referrals',
        xpAmount: welcomeXP,
        veAmount: welcomeVEs,
        timestamp: welcomeTimeLabel,
        isDemo: false,
      },
    ],
  };
}

export async function saveUserProgressPatch(
  uid: string,
  patch: Omit<UserProgressRecord, 'uid' | 'displayName'>
): Promise<void> {
  if (uid.startsWith(LOCAL_UID_PREFIX)) {
    const accounts = readLocalAccounts();
    const updated = accounts.map((acc) => {
      if (acc.progress.uid !== uid) return acc;
      return {
        ...acc,
        progress: {
          ...acc.progress,
          currentXP: Math.max(0, Math.round(patch.currentXP)),
          tasksDone: Math.max(0, Math.round(patch.tasksDone)),
          streakDays: Math.max(0, Math.round(patch.streakDays)),
          streakClaimedToday: Boolean(patch.streakClaimedToday),
          xpEarnedToday: Math.max(0, Math.round(patch.xpEarnedToday)),
          veEarnedToday: Math.max(0, Math.round(patch.veEarnedToday)),
          totalVEs: Math.max(0, Math.round(patch.totalVEs)),
          totalGems: Math.max(0, Math.round(patch.totalGems)),
          bestGameScore: Math.max(0, Math.round(patch.bestGameScore)),
          claimedLevelUps: patch.claimedLevelUps.slice(0, 20),
          lastActivityDate: patch.lastActivityDate,
        },
      };
    });
    writeLocalAccounts(updated);
    return;
  }

  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      currentXP: Math.max(0, Math.round(patch.currentXP)),
      tasksDone: Math.max(0, Math.round(patch.tasksDone)),
      streakDays: Math.max(0, Math.round(patch.streakDays)),
      streakClaimedToday: Boolean(patch.streakClaimedToday),
      xpEarnedToday: Math.max(0, Math.round(patch.xpEarnedToday)),
      veEarnedToday: Math.max(0, Math.round(patch.veEarnedToday)),
      totalVEs: Math.max(0, Math.round(patch.totalVEs)),
      totalGems: Math.max(0, Math.round(patch.totalGems)),
      bestGameScore: Math.max(0, Math.round(patch.bestGameScore)),
      claimedLevelUps: patch.claimedLevelUps.slice(0, 20),
      lastActivityDate: patch.lastActivityDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordUserActivity(
  uid: string,
  activity: {
    id: string;
    title: string;
    category: Exclude<ActivityCategory, 'all'>;
    xpAmount: number;
    veAmount: number;
    timestampLabel: string;
  }
): Promise<void> {
  if (uid.startsWith(LOCAL_UID_PREFIX)) {
    const accounts = readLocalAccounts();
    const newItem: XPActivityItem = {
      id: activity.id,
      title: activity.title.slice(0, 80),
      category: activity.category,
      xpAmount: Math.max(0, Math.round(activity.xpAmount)),
      veAmount: Math.max(0, Math.round(activity.veAmount)) || undefined,
      timestamp: activity.timestampLabel.slice(0, 40),
      isDemo: false,
    };
    const updated = accounts.map((acc) => {
      if (acc.progress.uid !== uid) return acc;
      return {
        ...acc,
        activities: [newItem, ...acc.activities].slice(0, 25),
      };
    });
    writeLocalAccounts(updated);
    return;
  }

  const safeId = activity.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${uid}/activities/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'activities', safeId), {
      uid,
      title: activity.title.slice(0, 80),
      category: activity.category,
      xpAmount: Math.max(0, Math.round(activity.xpAmount)),
      veAmount: Math.max(0, Math.round(activity.veAmount)),
      timestampLabel: activity.timestampLabel.slice(0, 40),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ============================================================================
// Local Vault Authentication & Account Store (Reliable fallback + unique auth)
// ============================================================================

export const LOCAL_UID_PREFIX = 'local_';
const LOCAL_ACCOUNTS_KEY = 'veloop_vault_accounts_v1';
const LOCAL_SESSION_KEY = 'veloop_vault_session_v1';

export interface LocalVaultAccount extends LoadedUserAccount {
  veloopId: string;
  password: string;
  pin: string;
  avatarEmblem: string;
  accentTheme: 'gold' | 'purple' | 'cyan';
}

function createDemoVaultAccount(): LocalVaultAccount {
  const today = getTodayIsoDate();
  return {
    veloopId: 'VL-7042',
    password: 'veloop123',
    pin: '1234',
    avatarEmblem: '🏆',
    accentTheme: 'gold',
    progress: {
      uid: `${LOCAL_UID_PREFIX}demo_01`,
      displayName: 'VeLooper Demo',
      currentXP: 6420,
      tasksDone: 4,
      streakDays: 7,
      streakClaimedToday: false,
      xpEarnedToday: 215,
      veEarnedToday: 35,
      totalVEs: 540,
      totalGems: 18,
      bestGameScore: 84,
      claimedLevelUps: [1, 2, 3, 4],
      lastActivityDate: today,
    },
    privateInfo: {
      uid: `${LOCAL_UID_PREFIX}demo_01`,
      email: 'demo@veloop.in',
      referralCode: 'VELOOP-2026-VIP',
      referredBy: '',
    },
    activities: [
      {
        id: 'demo_act_1',
        title: 'XP Catcher High Score Run',
        category: 'games',
        xpAmount: 75,
        veAmount: 15,
        timestamp: 'Today, 09:30 AM',
        isDemo: true,
      },
      {
        id: 'demo_act_2',
        title: 'Daily Mission Completed',
        category: 'tasks',
        xpAmount: 90,
        veAmount: 10,
        timestamp: 'Today, 08:45 AM',
        isDemo: true,
      },
      {
        id: 'demo_act_3',
        title: '7-Day Engagement Streak Bonus',
        category: 'streaks',
        xpAmount: 50,
        veAmount: 10,
        timestamp: 'Today, 08:15 AM',
        isDemo: true,
      },
    ],
  };
}

function readLocalAccounts(): LocalVaultAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) {
      const seed = [createDemoVaultAccount()];
      localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as LocalVaultAccount[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seed = [createDemoVaultAccount()];
      localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return [createDemoVaultAccount()];
  }
}

function writeLocalAccounts(accounts: LocalVaultAccount[]): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota failures
  }
}

export function getLocalAccounts(): LocalVaultAccount[] {
  return readLocalAccounts();
}

export function loadLocalSession(): LocalVaultAccount | null {
  try {
    const uid = localStorage.getItem(LOCAL_SESSION_KEY);
    if (!uid) return null;
    const all = readLocalAccounts();
    return all.find((acc) => acc.progress.uid === uid) || null;
  } catch {
    return null;
  }
}

export function clearLocalSession(): void {
  try {
    localStorage.removeItem(LOCAL_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function loginLocalAccount(
  identifier: string,
  password: string
): { success: true; account: LocalVaultAccount } | { success: false; error: string } {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId || !password) {
    return { success: false, error: 'Please enter both Email / VELOOP ID and Password.' };
  }

  const all = readLocalAccounts();
  const match = all.find(
    (acc) =>
      acc.privateInfo.email.toLowerCase() === cleanId ||
      acc.veloopId.toLowerCase() === cleanId
  );

  if (!match) {
    return { success: false, error: 'No account found with that Email or VELOOP ID.' };
  }
  if (match.password !== password) {
    return { success: false, error: 'Incorrect password. Please try again.' };
  }

  localStorage.setItem(LOCAL_SESSION_KEY, match.progress.uid);
  return { success: true, account: match };
}

export function loginLocalWithPin(
  identifier: string,
  pin: string
): { success: true; account: LocalVaultAccount } | { success: false; error: string } {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPin = pin.trim();
  if (!cleanId || cleanPin.length !== 4) {
    return { success: false, error: 'Enter your Email / VELOOP ID and 4-digit Vault PIN.' };
  }

  const all = readLocalAccounts();
  const match = all.find(
    (acc) =>
      acc.privateInfo.email.toLowerCase() === cleanId ||
      acc.veloopId.toLowerCase() === cleanId
  );

  if (!match) {
    return { success: false, error: 'No VELOOP account found for that Email or ID.' };
  }
  if (match.pin !== cleanPin) {
    return { success: false, error: 'Invalid 4-digit Vault PIN.' };
  }

  localStorage.setItem(LOCAL_SESSION_KEY, match.progress.uid);
  return { success: true, account: match };
}

export function loginDemoLocalAccount(): LocalVaultAccount {
  const all = readLocalAccounts();
  let demo = all.find((acc) => acc.progress.uid === `${LOCAL_UID_PREFIX}demo_01`);
  if (!demo) {
    demo = createDemoVaultAccount();
    writeLocalAccounts([demo, ...all]);
  }
  localStorage.setItem(LOCAL_SESSION_KEY, demo.progress.uid);
  return demo;
}

export function registerLocalAccount(params: {
  displayName: string;
  email: string;
  password: string;
  pin?: string;
  referredBy?: string;
  veloopId?: string;
  avatarEmblem?: string;
  accentTheme?: 'gold' | 'purple' | 'cyan';
}): { success: true; account: LocalVaultAccount } | { success: false; error: string } {
  const cleanName = sanitizeDisplayName(params.displayName);
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanRef = sanitizeReferralInput(params.referredBy || '');

  if (cleanName.length < 2) {
    return { success: false, error: 'Member display name must be at least 2 characters.' };
  }
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!params.password || params.password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters.' };
  }
  if (params.pin && !/^\d{4}$/.test(params.pin)) {
    return { success: false, error: 'Vault PIN must be exactly 4 digits.' };
  }

  const all = readLocalAccounts();
  if (all.some((acc) => acc.privateInfo.email.toLowerCase() === cleanEmail)) {
    return { success: false, error: 'An account with this email already exists. Try signing in!' };
  }

  const uid = `${LOCAL_UID_PREFIX}${Date.now()}`;
  const veloopId = params.veloopId || `VL-${Math.floor(1000 + Math.random() * 9000)}`;
  const today = getTodayIsoDate();
  const welcomeXP = cleanRef ? 250 : 150;
  const welcomeVEs = cleanRef ? 25 : 15;
  const timeLabel = `Today, ${new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;

  const newAccount: LocalVaultAccount = {
    veloopId,
    password: params.password,
    pin: params.pin || '1234',
    avatarEmblem: params.avatarEmblem || '🚀',
    accentTheme: params.accentTheme || 'gold',
    progress: {
      uid,
      displayName: cleanName,
      currentXP: welcomeXP,
      tasksDone: 0,
      streakDays: 1,
      streakClaimedToday: false,
      xpEarnedToday: welcomeXP,
      veEarnedToday: welcomeVEs,
      totalVEs: welcomeVEs,
      totalGems: 2,
      bestGameScore: 0,
      claimedLevelUps: [1],
      lastActivityDate: today,
    },
    privateInfo: {
      uid,
      email: cleanEmail,
      referralCode: buildReferralCode(uid),
      referredBy: cleanRef,
    },
    activities: [
      {
        id: `act_welcome_${Date.now()}`,
        title: cleanRef
          ? 'Account Created + Referral Welcome Bonus'
          : 'Account Created · Welcome Bonus',
        category: 'referrals',
        xpAmount: welcomeXP,
        veAmount: welcomeVEs,
        timestamp: timeLabel,
        isDemo: false,
      },
    ],
  };

  writeLocalAccounts([newAccount, ...all]);
  localStorage.setItem(LOCAL_SESSION_KEY, uid);
  return { success: true, account: newAccount };
}
