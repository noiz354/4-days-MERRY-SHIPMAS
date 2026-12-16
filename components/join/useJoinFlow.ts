"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, type TripLookup } from "@/lib/api";
import { resolveJoinRedirect } from "@/lib/join-utils";
import { withTripId } from "@/lib/trip-url";
import { saveSession } from "@/lib/session";
import { normalizeTripCode } from "@/lib/trip-code";
import { useOnlineStatus } from "@/lib/use-online-status";

export type JoinLookup =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; trip: TripLookup }
  | { status: "code-error" }
  | { status: "network" };

import type { JoinMode } from "./JoinAsNewMember";

export type UseJoinFlow = {
  code: string;
  memberId: string | null;
  mode: JoinMode | null;
  onboarding: boolean;
  lookup: JoinLookup;
  joining: boolean;
  memberError: boolean;
  online: boolean;
  otpRef: RefObject<HTMLInputElement | null>;
  onCodeChange: (next: string) => void;
  selectMember: (id: string) => void;
  setMode: (mode: JoinMode | null) => void;
  join: () => void;
  retry: () => void;
};

const subscribeLocation = (): (() => void) => () => undefined;

/** `?join=` is an external store: SSR/hydration read `""`, then the URL wins. */
const readJoinQuery = (): string =>
  normalizeTripCode(new URLSearchParams(window.location.search).get("join") ?? "");

/**
 * `/join` side effects: `?join=` mount read, one lookup per 6-digit code,
 * offline → online auto-lookup, focus reset on `CODE_NOT_FOUND`, join guard.
 */
export function useJoinFlow(): UseJoinFlow {
  const router = useRouter();
  const online = useOnlineStatus();
  const otpRef = useRef<HTMLInputElement | null>(null);
  const lastLookupRef = useRef<string | null>(null);
  const joinRef = useRef(false);
  const mountedRef = useRef(true);
  const queryCode = useSyncExternalStore(subscribeLocation, readJoinQuery, () => "");
  const [editedCode, setEditedCode] = useState<string | null>(null);
  const code = editedCode ?? queryCode;
  const onboarding = queryCode.length === 6;
  const [memberId, setMemberId] = useState<string | null>(null);
  const [mode, setModeState] = useState<JoinMode | null>(null);
  const [lookup, setLookup] = useState<JoinLookup>({ status: "idle" });
  const [joining, setJoining] = useState(false);
  const [memberError, setMemberError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const focusCodeStart = useCallback(() => {
    requestAnimationFrame(() => {
      const input = otpRef.current;
      if (!input) return;
      input.focus();
      input.setSelectionRange(0, 0);
    });
  }, []);

  useEffect(() => {
    otpRef.current?.focus();
  }, []);

  const lookupCode = useCallback(
    (value: string) => {
      lastLookupRef.current = value;
      setMemberId(null);
      setLookup({ status: "loading" });
      void api.getTripByCode(value).then(
        (trip) => {
          if (!mountedRef.current || lastLookupRef.current !== value) return;
          setLookup({ status: "ready", trip });
        },
        (error: unknown) => {
          if (!mountedRef.current || lastLookupRef.current !== value) return;
          if (error instanceof ApiError && error.code === "CODE_NOT_FOUND") {
            setLookup({ status: "code-error" });
            focusCodeStart();
            return;
          }
          setLookup({ status: "network" });
        },
      );
    },
    [focusCodeStart],
  );

  useEffect(() => {
    if (code.length < 6) {
      lastLookupRef.current = null;
      return;
    }
    if (!online || code === lastLookupRef.current) return;
    lookupCode(code);
  }, [attempt, code, lookupCode, online]);

  const onCodeChange = useCallback((next: string) => {
    const digits = normalizeTripCode(next);
    setEditedCode(digits);
    setMemberId(null);
    setMemberError(false);
    if (digits.length < 6) {
      lastLookupRef.current = null;
      setLookup({ status: "idle" });
    }
  }, []);
  const selectMember = useCallback((id: string) => {
    setMemberId(id);
    setModeState({ kind: "existing", memberId: id });
    setMemberError(false);
  }, []);
  const setMode = useCallback((next: JoinMode | null) => {
    setModeState(next);
    if (next?.kind === "new") setMemberId(null);
    setMemberError(false);
  }, []);

  const join = useCallback(() => {
    const newMember = mode?.kind === "new" ? mode : null;
    const targetId = mode?.kind === "existing" ? mode.memberId : memberId;
    if (!online || joinRef.current) return;
    if (!targetId && !(newMember && newMember.displayName.trim().length >= 2)) return;
    joinRef.current = true;
    setJoining(true);
    setMemberError(false);
    void api
      .joinTrip(
        newMember && !targetId
          ? { code, displayName: newMember.displayName, role: newMember.role, ageGroup: newMember.ageGroup }
          : { code, memberId: targetId as string },
      )
      .then(
        (result) => {
          saveSession({ tripId: result.tripId, code, token: result.token });
          router.replace(
            withTripId(resolveJoinRedirect(result.member.ageGroup, result.phase), result.tripId),
          );
        },
        (error: unknown) => {
          if (!mountedRef.current) return;
          if (error instanceof ApiError && error.code === "MEMBER_NOT_FOUND") {
            setMemberError(true);
            setMemberId(null);
            setModeState(null);
            return;
          }
          setLookup({ status: "network" });
        },
      )
      .finally(() => {
        joinRef.current = false;
        if (mountedRef.current) setJoining(false);
      });
  }, [code, memberId, mode, online, router]);

  const retry = useCallback(() => {
    if (!online) return;
    lastLookupRef.current = null;
    setLookup({ status: "loading" });
    setAttempt((value) => value + 1);
  }, [online]);

  return {
    code,
    memberId,
    mode,
    onboarding,
    lookup,
    joining,
    memberError,
    online,
    otpRef,
    onCodeChange,
    selectMember,
    setMode,
    join,
    retry,
  };
}
