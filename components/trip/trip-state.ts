import type { Item, PhaseT, Stop, TripBundle } from "@/lib/types";

/** Shared `/trip` client state (type-only module). */

export type TripReady = {
  status: "ready";
  tripId: string;
  token: string;
  bundle: TripBundle;
  items: Item[];
  stops: Stop[];
  phase: PhaseT;
};

export type TripState =
  | { status: "loading" }
  | { status: "error" }
  | TripReady;

export type CommitTrip = (updater: (prev: TripReady) => TripReady) => void;
