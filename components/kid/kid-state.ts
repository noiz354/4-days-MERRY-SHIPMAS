import type { Item, Member, TripBundle } from "@/lib/types";

/** Shared `/kid` client state (type-only module). */

export type KidMe = Pick<Member, "id" | "displayName" | "role" | "ageGroup">;

export type KidReady = {
  status: "ready";
  tripId: string;
  token: string;
  bundle: TripBundle | null;
  me: KidMe;
  items: Item[];
};

export type KidState = { status: "loading" } | { status: "error" } | KidReady;

export type CommitKid = (updater: (prev: KidReady) => KidReady) => void;
