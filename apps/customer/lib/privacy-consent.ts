"use client";

import { useSyncExternalStore } from "react";
import { LEGAL_CONFIG } from "@/src/config/legal";

export type AgeGateStatus = "unset" | "adult" | "minor-blocked" | "minor-guardian-consented";

export type DpdpConsentState = {
  dpdpNoticeAccepted: boolean;
  termsAccepted: boolean;
  optionalAnalyticsAccepted: boolean;
  marketingWhatsappAccepted: boolean;
  storageBannerDismissed: boolean;
  consentedAt: string | null;
  policyVersion: string;
};

export type AgeGateState = {
  status: AgeGateStatus;
  dob?: string;
  guardianName?: string;
  guardianPhone?: string;
  verificationMethod?: "phone-otp-demo" | "digilocker-placeholder" | "guardian-booked";
  verifiedAt?: string;
};

export type DataNomineeState = {
  name: string;
  relationship: string;
  contact: string;
  updatedAt: string;
};

const CONSENT_KEY = "mgs-dpdp-consent-v1";
const AGE_KEY = "mgs-age-gate-v1";
const NOMINEE_KEY = "mgs-privacy-nominee-v1";
const PRIVACY_EVENT = "mgs-privacy-store-change";

const defaultConsent: DpdpConsentState = {
  dpdpNoticeAccepted: false,
  termsAccepted: false,
  optionalAnalyticsAccepted: false,
  marketingWhatsappAccepted: false,
  storageBannerDismissed: false,
  consentedAt: null,
  policyVersion: LEGAL_CONFIG.policyVersion,
};

const defaultAgeGate: AgeGateState = {
  status: "unset",
};

const defaultNominee: DataNomineeState | null = null;

let cachedConsentRaw: string | null = null;
let cachedConsentValue: DpdpConsentState = defaultConsent;

let cachedAgeRaw: string | null = null;
let cachedAgeValue: AgeGateState = defaultAgeGate;

let cachedNomineeRaw: string | null = null;
let cachedNomineeValue: DataNomineeState | null = defaultNominee;

function subscribePrivacyStore(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(PRIVACY_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(PRIVACY_EVENT, listener);
  };
}

function emitPrivacyChange() {
  window.dispatchEvent(new Event(PRIVACY_EVENT));
}

export function getConsentSnapshot(): DpdpConsentState {
  if (typeof window === "undefined") return defaultConsent;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (raw === cachedConsentRaw) return cachedConsentValue;
    cachedConsentRaw = raw;
    cachedConsentValue = raw ? { ...defaultConsent, ...JSON.parse(raw) } : defaultConsent;
    return cachedConsentValue;
  } catch {
    return defaultConsent;
  }
}

export function getAgeGateSnapshot(): AgeGateState {
  if (typeof window === "undefined") return defaultAgeGate;
  try {
    const raw = window.localStorage.getItem(AGE_KEY);
    if (raw === cachedAgeRaw) return cachedAgeValue;
    cachedAgeRaw = raw;
    cachedAgeValue = raw ? { ...defaultAgeGate, ...JSON.parse(raw) } : defaultAgeGate;
    return cachedAgeValue;
  } catch {
    return defaultAgeGate;
  }
}

export function getNomineeSnapshot(): DataNomineeState | null {
  if (typeof window === "undefined") return defaultNominee;
  try {
    const raw = window.localStorage.getItem(NOMINEE_KEY);
    if (raw === cachedNomineeRaw) return cachedNomineeValue;
    cachedNomineeRaw = raw;
    cachedNomineeValue = raw ? (JSON.parse(raw) as DataNomineeState) : null;
    return cachedNomineeValue;
  } catch {
    return null;
  }
}

export function updateConsentState(patch: Partial<DpdpConsentState>) {
  const current = getConsentSnapshot();
  const age = getAgeGateSnapshot();
  const isMinor = age.status === "minor-blocked" || age.status === "minor-guardian-consented";
  const next: DpdpConsentState = {
    ...current,
    ...patch,
    // DPDP Act s.9(3): never allow tracking, profiling, or marketing for under-18 users
    optionalAnalyticsAccepted: isMinor ? false : (patch.optionalAnalyticsAccepted ?? current.optionalAnalyticsAccepted),
    marketingWhatsappAccepted: isMinor ? false : (patch.marketingWhatsappAccepted ?? current.marketingWhatsappAccepted),
    consentedAt:
      patch.dpdpNoticeAccepted || patch.termsAccepted
        ? new Date().toISOString()
        : current.consentedAt,
    policyVersion: LEGAL_CONFIG.policyVersion,
  };
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(CONSENT_KEY, serialized);
    cachedConsentRaw = serialized;
    cachedConsentValue = next;
  } catch {
    /* Ignore storage quota errors */
  }
  emitPrivacyChange();
}

export function updateAgeGateState(next: AgeGateState) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(AGE_KEY, serialized);
    cachedAgeRaw = serialized;
    cachedAgeValue = next;
  } catch {
    /* Ignore storage quota errors */
  }
  if (next.status === "minor-blocked" || next.status === "minor-guardian-consented") {
    updateConsentState({ optionalAnalyticsAccepted: false, marketingWhatsappAccepted: false });
  } else {
    emitPrivacyChange();
  }
}

export function saveDataNominee(nominee: Omit<DataNomineeState, "updatedAt"> | null) {
  try {
    if (!nominee) {
      window.localStorage.removeItem(NOMINEE_KEY);
      cachedNomineeRaw = null;
      cachedNomineeValue = null;
    } else {
      const value: DataNomineeState = { ...nominee, updatedAt: new Date().toISOString() };
      const serialized = JSON.stringify(value);
      window.localStorage.setItem(NOMINEE_KEY, serialized);
      cachedNomineeRaw = serialized;
      cachedNomineeValue = value;
    }
  } catch {
    /* Ignore storage quota errors */
  }
  emitPrivacyChange();
}

export function exportAllLocalPlayerData() {
  const payload: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    platform: `${LEGAL_CONFIG.brandName} (${LEGAL_CONFIG.siteUrl})`,
    policyVersion: LEGAL_CONFIG.policyVersion,
    storageKeys: {},
  };
  const keysData: Record<string, unknown> = {};
  if (typeof window !== "undefined") {
    for (const item of LEGAL_CONFIG.localStorageKeys) {
      try {
        const raw = window.localStorage.getItem(item.key);
        if (raw !== null) {
          try {
            keysData[item.key] = JSON.parse(raw);
          } catch {
            keysData[item.key] = raw;
          }
        }
      } catch {
        /* ignore */
      }
    }
  }
  payload.storageKeys = keysData;
  return payload;
}

export function clearAllLocalPlayerData() {
  if (typeof window === "undefined") return;
  for (const item of LEGAL_CONFIG.localStorageKeys) {
    try {
      window.localStorage.removeItem(item.key);
    } catch {
      /* ignore */
    }
  }
  cachedConsentRaw = null;
  cachedConsentValue = defaultConsent;
  cachedAgeRaw = null;
  cachedAgeValue = defaultAgeGate;
  cachedNomineeRaw = null;
  cachedNomineeValue = defaultNominee;
  emitPrivacyChange();
  window.dispatchEvent(new Event("nexus-theme-change"));
}

export function useDpdpConsent() {
  return useSyncExternalStore(subscribePrivacyStore, getConsentSnapshot, () => defaultConsent);
}

export function useAgeGate() {
  return useSyncExternalStore(subscribePrivacyStore, getAgeGateSnapshot, () => defaultAgeGate);
}

export function useDataNominee() {
  return useSyncExternalStore(subscribePrivacyStore, getNomineeSnapshot, () => defaultNominee);
}

export function computeAgeFromDob(dobString: string): number | null {
  if (!dobString) return null;
  const parsed = new Date(`${dobString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsed.getDate())) {
    age--;
  }
  return age;
}
