// SOURCE: written new — skema Drizzle mengikuti DATABASE-SPEC (indeks kanonik B1-01); tanpa padanan adopt/*.
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import type { DebriefPhase, Item, Place } from "@/lib/types";

export const tripPhaseEnum = pgEnum("trip_phase", [
  "DRAFT", "PRE_DEPARTURE", "TRANSIT", "ARRIVAL_OFFLOADING",
  "STAY", "PRE_CHECKOUT", "FINAL_SWEEP", "COMPLETED",
]);
export const ageGroupEnum = pgEnum("age_group", ["ADULT", "KID", "TODDLER", "SENIOR"]);
export const storageZoneEnum = pgEnum("storage_zone", ["CABIN", "TRUNK", "PERSONAL_BAG", "ROOM"]);
export const offloadPolicyEnum = pgEnum("offload_policy", ["MUST_OFFLOAD", "STAY_IN_VEHICLE", "CHECKOUT_ONLY"]);
export const itemPriorityEnum = pgEnum("item_priority", ["CRITICAL", "HIGH", "NORMAL"]);
export const itemStatusEnum = pgEnum("item_status", ["PENDING", "PACKED"]);
export const stopTypeEnum = pgEnum("stop_type", ["REST_AREA", "FUEL", "FOOD", "OTHER"]);
export const stopStatusEnum = pgEnum("stop_status", ["PLANNED", "ACTIVE", "COMPLETED"]);
export const memoryScopeEnum = pgEnum("memory_scope", ["TRIP_ACTIVE", "FAMILY_EPISODE"]);
export const visionContextEnum = pgEnum("vision_context", ["VEHICLE_OFFLOAD", "ROOM_CHECKOUT"]);
export const visionStatusEnum = pgEnum("vision_status", ["CLEAN", "WARNING", "NEEDS_CONFIRMATION"]);
export const pushSubStatusEnum = pgEnum("push_sub_status", ["ACTIVE", "SUSPENDED"]);

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export const trips = pgTable("trips", {
  id: text("id").primaryKey(),
  familyKey: text("family_key").notNull(),
  familyName: text("family_name").notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  origin: jsonb("origin").$type<Place>().notNull(),
  destination: jsonb("destination").$type<Place>().notNull(),
  departureAt: ts("departure_at").notNull(),
  checkoutAt: ts("checkout_at").notNull(),
  vehicleType: text("vehicle_type").notNull(),
  phase: tripPhaseEnum("phase").notNull().default("DRAFT"),
  distanceKm: integer("distance_km").notNull().default(0),
  telegramConnected: boolean("telegram_connected").notNull().default(false),
  mibandEnabled: boolean("miband_enabled").notNull().default(false),
  planGenerated: boolean("plan_generated").notNull().default(false),
  phaseHistory: jsonb("phase_history").$type<DebriefPhase[]>().notNull().default([]),
  createdAt: ts("created_at").notNull().defaultNow(),
  completedAt: ts("completed_at"),
}, (t) => [
  uniqueIndex("trips_code_uidx").on(t.code),
  index("trips_family_key_idx").on(t.familyKey),
  index("trips_active_monitor_idx").on(t.phase, t.checkoutAt)
    .where(sql`${t.phase} IN ('PRE_DEPARTURE','TRANSIT','PRE_CHECKOUT','FINAL_SWEEP')`),
  check("trips_code_digits_chk", sql`${t.code} ~ '^[0-9]{6}$'`),
  check("trips_distance_nonneg_chk", sql`${t.distanceKm} >= 0`),
]);

export const members = pgTable("members", {
  id: text("id").primaryKey(),
  tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull(),
  role: text("role").notNull(),
  ageGroup: ageGroupEnum("age_group").notNull(),
  roleTag: text("role_tag").notNull().default("PASSENGER"),
  specialNeeds: jsonb("special_needs").$type<string[]>().notNull().default([]),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [index("members_trip_id_idx").on(t.tripId, t.createdAt)]);

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  memberId: text("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
  createdAt: ts("created_at").notNull().defaultNow(),
  expiresAt: ts("expires_at"),
}, (t) => [index("sessions_trip_member_idx").on(t.tripId, t.memberId)]);

export const items = pgTable("items", {
  id: text("id").primaryKey(),
  tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  assignedTo: text("assigned_to").notNull().references(() => members.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  storageZone: storageZoneEnum("storage_zone").notNull(),
  offloadPolicy: offloadPolicyEnum("offload_policy").notNull(),
  isPerishable: boolean("is_perishable").notNull().default(false),
  priority: itemPriorityEnum("priority").notNull().default("NORMAL"),
  iconKey: text("icon_key").notNull().default("box"),
  quantity: integer("quantity").notNull().default(1),
  status: itemStatusEnum("status").notNull().default("PENDING"),
  locationNote: text("location_note"),
  remindCount: integer("remind_count").notNull().default(0),
  isCoreMustHave: boolean("is_core_must_have").notNull().default(false),
  fromPastTrip: boolean("from_past_trip").notNull().default(false),
  updatedAt: ts("updated_at").notNull().defaultNow(),
}, (t) => [
  index("items_trip_status_idx").on(t.tripId, t.status),
  index("items_assigned_to_idx").on(t.assignedTo),
  check("items_quantity_chk", sql`${t.quantity} >= 1 AND ${t.quantity} <= 99`),
  check("items_remind_nonneg_chk", sql`${t.remindCount} >= 0`),
]);

export const actionDedupes = pgTable("action_dedupes", {
  tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  clientActionId: text("client_action_id").notNull(),
  itemId: text("item_id").references(() => items.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  responseJson: jsonb("response_json").$type<{ item: Item }>().notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  primaryKey({ columns: [t.tripId, t.clientActionId] }),
  index("action_dedupes_item_id_idx").on(t.itemId),
  check("action_dedupes_action_chk", sql`${t.action} IN ('DONE','LATER')`),
]);

export const tripStops = pgTable("trip_stops", {
  id: text("id").primaryKey(),
  tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  place: jsonb("place").$type<Place>().notNull(),
  stopType: stopTypeEnum("stop_type").notNull().default("REST_AREA"),
  plannedDurationMin: integer("planned_duration_min").notNull().default(20),
  startedAt: ts("started_at"),
  completedAt: ts("completed_at"),
  status: stopStatusEnum("status").notNull().default("PLANNED"),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  index("trip_stops_trip_started_idx").on(t.tripId, t.startedAt),
  index("trip_stops_active_idx").on(t.tripId, t.startedAt).where(sql`${t.status} = 'ACTIVE'`),
  check("trip_stops_duration_chk", sql`${t.plannedDurationMin} > 0`),
]);

export const memories = pgTable("memories", {
  id: text("id").primaryKey(),
  familyKey: text("family_key").notNull(),
  tripId: text("trip_id").references(() => trips.id, { onDelete: "set null" }),
  memberId: text("member_id").references(() => members.id, { onDelete: "set null" }),
  scope: memoryScopeEnum("scope").notNull(),
  content: text("content").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  similarity: doublePrecision("similarity").notNull().default(0.9),
  lightragTrackId: text("lightrag_track_id"),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  index("memories_trip_id_idx").on(t.tripId),
  index("memories_family_scope_idx").on(t.familyKey, t.scope, t.createdAt),
  index("memories_member_id_idx").on(t.memberId),
]);

export const visionScans = pgTable("vision_scans", {
  id: text("id").primaryKey(),
  tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  memberId: text("member_id").references(() => members.id, { onDelete: "set null" }),
  scanContext: visionContextEnum("scan_context").notNull(),
  status: visionStatusEnum("status").notNull(),
  detections: jsonb("detections").notNull().default([]),
  isSample: boolean("is_sample").notNull().default(false),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  index("vision_scans_trip_created_idx").on(t.tripId, t.createdAt),
  index("vision_scans_member_id_idx").on(t.memberId),
]);

export const tripDebriefs = pgTable("trip_debriefs", {
  id: text("id").primaryKey(),
  tripId: text("trip_id").notNull().unique().references(() => trips.id, { onDelete: "cascade" }),
  distanceKm: integer("distance_km").notNull().default(0),
  durationMin: integer("duration_min").notNull().default(0),
  stopsCount: integer("stops_count").notNull().default(0),
  readinessScore: integer("readiness_score").notNull().default(0),
  savedItems: jsonb("saved_items").$type<string[]>().notNull().default([]),
  learnings: jsonb("learnings").$type<string[]>().notNull().default([]),
  route: jsonb("route").$type<{ origin: Place; destination: Place; stops: Place[] }>().notNull(),
  phases: jsonb("phases").$type<DebriefPhase[]>().notNull().default([]),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  check("trip_debriefs_readiness_chk", sql`${t.readinessScore} >= 0 AND ${t.readinessScore} <= 100`),
]);

export const escalationLogs = pgTable("escalation_logs", {
  id: text("id").primaryKey(),
  tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  alertKey: text("alert_key").notNull(),
  level: smallint("level").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  itemId: text("item_id").references(() => items.id, { onDelete: "set null" }),
  triggeredBy: text("triggered_by").notNull(),
  payloadJson: jsonb("payload_json"),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  uniqueIndex("escalation_logs_trip_alert_key_uidx").on(t.tripId, t.alertKey),
  index("escalation_logs_trip_created_idx").on(t.tripId, t.createdAt),
  index("escalation_logs_item_id_idx").on(t.itemId),
  check("escalation_logs_level_chk", sql`${t.level} IN (1,2,3)`),
]);

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: text("id").primaryKey(),
  tripId: text("trip_id").references(() => trips.id, { onDelete: "cascade" }),
  memberId: text("member_id").references(() => members.id, { onDelete: "set null" }),
  endpoint: text("endpoint").notNull(),
  keys: jsonb("keys").$type<Record<string, string>>().notNull().default({}),
  status: pushSubStatusEnum("status").notNull().default("ACTIVE"),
  lastErrorCode: integer("last_error_code"),
  lastSuccessAt: ts("last_success_at"),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  uniqueIndex("push_subscriptions_endpoint_uidx").on(t.endpoint),
  index("push_subscriptions_trip_active_idx").on(t.tripId).where(sql`${t.status} = 'ACTIVE'`),
  index("push_subscriptions_member_id_idx").on(t.memberId),
]);

export type TripRow = typeof trips.$inferSelect;
export type MemberRow = typeof members.$inferSelect;
export type ItemRow = typeof items.$inferSelect;
