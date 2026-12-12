"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "id";

type Dict = {
  title: string;
  subtitle: string;
  badge: string;
  ctaDemo: string;
  ctaStart: string;
  ctaJoin: string;
  loading: string;
  error: string;
  retry: string;
  staleError: string;
  staleLink: string;
  overlayTitle: string;
  overlayBody: string;
  overlayBodyNoDestination: string;
  overlayContinue: string;
  overlayLater: string;
  offline: string;
  footnote: string;
  busyDemo: string;
  actionError: string;
  language: string;
  brand: string;
  installed: string;
  installTitle: string;
  installBody: string;
  installCta: string;
  dismiss: string;
  prev: string;
  next: string;
  stepperLabel: string;
  step1Title: string;
  familyNameLabel: string;
  familyNamePlaceholder: string;
  yourNameLabel: string;
  yourNamePlaceholder: string;
  roleLabel: string;
  roleDad: string;
  roleMom: string;
  roleOther: string;
  voiceIdle: string;
  voiceRecording: string;
  voiceFilling: string;
  voiceSuccess: string;
  voiceDenied: string;
  voiceFailed: string;
  voiceOffline: string;
  errorRequired: string;
  errorMin: string;
  errorMax: string;
};

export const DICT: Record<Lang, Dict> = {
  en: {
    title: "Your family trip, one card at a time.",
    subtitle: "Pick a way to start. No typing, no long lists.",
    badge: "Jury demo",
    ctaDemo: "Start Jury Demo Mode",
    ctaStart: "Start a new trip",
    ctaJoin: "Join with a 6-digit code",
    loading: "Checking your last trip…",
    error: "Couldn't check your last trip.",
    retry: "Try again",
    staleError: "That trip is gone.",
    staleLink: "Enter a code",
    overlayTitle: "Continue your trip?",
    overlayBody: "{destination} — {phase}. Pick up where your family stopped.",
    overlayBodyNoDestination: "{phase}. Pick up where your family stopped.",
    overlayContinue: "Continue",
    overlayLater: "Not now",
    offline: "Offline — saved on this phone",
    footnote: "After the trip starts, this screen keeps working without signal.",
    busyDemo: "Opening demo…",
    actionError: "Didn't go through. Try once more.",
    language: "Language",
    brand: "Family Travel Co-Pilot",
    installed: "App installed.",
    installTitle: "Keep this on your phone",
    installBody: "Open it like an app, even with no signal.",
    installCta: "Install",
    dismiss: "Dismiss",
    prev: "Prev",
    next: "Next",
    stepperLabel: "Step {step} of 4",
    step1Title: "Your name and family",
    familyNameLabel: "Family name",
    familyNamePlaceholder: "Pratama family",
    yourNameLabel: "Your name",
    yourNamePlaceholder: "First name",
    roleLabel: "Your role",
    roleDad: "Dad",
    roleMom: "Mom",
    roleOther: "Other adult",
    voiceIdle: "Hold to fill by voice",
    voiceRecording: "Listening… release to fill",
    voiceFilling: "Filling…",
    voiceSuccess:
      "Voice filled your trip details. Change anything you like.",
    voiceDenied: "Microphone blocked. You can type your details below.",
    voiceFailed: "Voice fill didn't work. Type your details below.",
    voiceOffline: "No signal for voice. Type your details below.",
    errorRequired: "Enter a name.",
    errorMin: "Use at least 2 characters.",
    errorMax: "Use 40 characters or fewer.",
  },
  id: {
    title: "Perjalanan keluarga, satu kartu sekali waktu.",
    subtitle: "Pilih cara mulai. Tanpa mengetik, tanpa daftar panjang.",
    badge: "Demo juri",
    ctaDemo: "Mulai Mode Demo Juri",
    ctaStart: "Mulai perjalanan baru",
    ctaJoin: "Gabung dengan kode 6 digit",
    loading: "Memeriksa perjalanan terakhir…",
    error: "Gagal memeriksa perjalanan terakhir.",
    retry: "Coba lagi",
    staleError: "Perjalanan itu sudah tidak ada.",
    staleLink: "Masukkan kode",
    overlayTitle: "Lanjutkan perjalanan?",
    overlayBody: "{destination} — {phase}. Lanjutkan dari titik terakhir keluarga.",
    overlayBodyNoDestination: "{phase}. Lanjutkan dari titik terakhir keluarga.",
    overlayContinue: "Lanjutkan",
    overlayLater: "Nanti saja",
    offline: "Mode Offline — tersimpan di HP ini",
    footnote: "Setelah perjalanan mulai, layar ini tetap jalan tanpa sinyal.",
    busyDemo: "Membuka demo…",
    actionError: "Belum berhasil. Coba sekali lagi.",
    language: "Bahasa",
    brand: "Family Travel Co-Pilot",
    installed: "Aplikasi terpasang.",
    installTitle: "Simpan di HP ini",
    installBody: "Buka seperti aplikasi, walau tanpa sinyal.",
    installCta: "Pasang",
    dismiss: "Tutup",
    prev: "Prev",
    next: "Next",
    stepperLabel: "Langkah {step} dari 4",
    step1Title: "Nama kamu dan keluarga",
    familyNameLabel: "Nama keluarga",
    familyNamePlaceholder: "Keluarga Pratama",
    yourNameLabel: "Nama kamu",
    yourNamePlaceholder: "Nama panggilan",
    roleLabel: "Peran kamu",
    roleDad: "Ayah",
    roleMom: "Ibu",
    roleOther: "Dewasa Lainnya",
    voiceIdle: "Tahan untuk isi via Suara",
    voiceRecording: "Mendengarkan… lepas untuk isi",
    voiceFilling: "Mengisi…",
    voiceSuccess: "Suara sudah mengisi data perjalanan. Ubah bila perlu.",
    voiceDenied: "Izin mikrofon ditolak. Isi manual di bawah.",
    voiceFailed: "Isi via suara belum berhasil. Isi manual di bawah.",
    voiceOffline: "Tidak ada sinyal untuk suara. Isi manual di bawah.",
    errorRequired: "Isi nama.",
    errorMin: "Minimal 2 karakter.",
    errorMax: "Maksimal 40 karakter.",
  },
};

const KEY = "pb.lang";
const listeners = new Set<() => void>();
let cached: Lang | null = null;

function readLang(): Lang {
  if (cached) return cached;
  try {
    cached = window.localStorage.getItem(KEY) === "id" ? "id" : "en";
  } catch {
    cached = "en";
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLang(): Lang {
  return readLang();
}

export function setLang(lang: Lang) {
  cached = lang;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    /* storage unavailable: keep in-memory language */
  }
  listeners.forEach((listener) => listener());
}

export function translate(
  lang: Lang,
  key: keyof Dict,
  vars?: Record<string, string>,
) {
  const template = DICT[lang][key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    vars[name] ?? match,
  );
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);
  return {
    lang,
    setLang,
    t: (key: keyof Dict, vars?: Record<string, string>) =>
      translate(lang, key, vars),
  };
}
