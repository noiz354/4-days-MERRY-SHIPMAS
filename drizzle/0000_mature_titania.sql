CREATE TYPE "public"."age_group" AS ENUM('ADULT', 'KID', 'TODDLER', 'SENIOR');--> statement-breakpoint
CREATE TYPE "public"."item_priority" AS ENUM('CRITICAL', 'HIGH', 'NORMAL');--> statement-breakpoint
CREATE TYPE "public"."item_status" AS ENUM('PENDING', 'PACKED');--> statement-breakpoint
CREATE TYPE "public"."memory_scope" AS ENUM('TRIP_ACTIVE', 'FAMILY_EPISODE');--> statement-breakpoint
CREATE TYPE "public"."offload_policy" AS ENUM('MUST_OFFLOAD', 'STAY_IN_VEHICLE', 'CHECKOUT_ONLY');--> statement-breakpoint
CREATE TYPE "public"."push_sub_status" AS ENUM('ACTIVE', 'SUSPENDED');--> statement-breakpoint
CREATE TYPE "public"."stop_status" AS ENUM('PLANNED', 'ACTIVE', 'COMPLETED');--> statement-breakpoint
CREATE TYPE "public"."stop_type" AS ENUM('REST_AREA', 'FUEL', 'FOOD', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."storage_zone" AS ENUM('CABIN', 'TRUNK', 'PERSONAL_BAG', 'ROOM');--> statement-breakpoint
CREATE TYPE "public"."trip_phase" AS ENUM('DRAFT', 'PRE_DEPARTURE', 'TRANSIT', 'ARRIVAL_OFFLOADING', 'STAY', 'PRE_CHECKOUT', 'FINAL_SWEEP', 'COMPLETED');--> statement-breakpoint
CREATE TYPE "public"."vision_context" AS ENUM('VEHICLE_OFFLOAD', 'ROOM_CHECKOUT');--> statement-breakpoint
CREATE TYPE "public"."vision_status" AS ENUM('CLEAN', 'WARNING', 'NEEDS_CONFIRMATION');--> statement-breakpoint
CREATE TABLE "action_dedupes" (
	"trip_id" text NOT NULL,
	"client_action_id" text NOT NULL,
	"item_id" text,
	"action" text NOT NULL,
	"response_json" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "action_dedupes_trip_id_client_action_id_pk" PRIMARY KEY("trip_id","client_action_id"),
	CONSTRAINT "action_dedupes_action_chk" CHECK ("action_dedupes"."action" IN ('DONE','LATER'))
);
--> statement-breakpoint
CREATE TABLE "escalation_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"trip_id" text NOT NULL,
	"alert_key" text NOT NULL,
	"level" smallint NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"item_id" text,
	"triggered_by" text NOT NULL,
	"payload_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "escalation_logs_level_chk" CHECK ("escalation_logs"."level" IN (1,2,3))
);
--> statement-breakpoint
CREATE TABLE "items" (
	"id" text PRIMARY KEY NOT NULL,
	"trip_id" text NOT NULL,
	"assigned_to" text NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"storage_zone" "storage_zone" NOT NULL,
	"offload_policy" "offload_policy" NOT NULL,
	"is_perishable" boolean DEFAULT false NOT NULL,
	"priority" "item_priority" DEFAULT 'NORMAL' NOT NULL,
	"icon_key" text DEFAULT 'box' NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"status" "item_status" DEFAULT 'PENDING' NOT NULL,
	"location_note" text,
	"remind_count" integer DEFAULT 0 NOT NULL,
	"is_core_must_have" boolean DEFAULT false NOT NULL,
	"from_past_trip" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "items_quantity_chk" CHECK ("items"."quantity" >= 1 AND "items"."quantity" <= 99),
	CONSTRAINT "items_remind_nonneg_chk" CHECK ("items"."remind_count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" text PRIMARY KEY NOT NULL,
	"trip_id" text NOT NULL,
	"display_name" text NOT NULL,
	"role" text NOT NULL,
	"age_group" "age_group" NOT NULL,
	"role_tag" text DEFAULT 'PASSENGER' NOT NULL,
	"special_needs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "memories" (
	"id" text PRIMARY KEY NOT NULL,
	"family_key" text NOT NULL,
	"trip_id" text,
	"member_id" text,
	"scope" "memory_scope" NOT NULL,
	"content" text NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"similarity" double precision DEFAULT 0.9 NOT NULL,
	"lightrag_track_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "push_subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"trip_id" text,
	"member_id" text,
	"endpoint" text NOT NULL,
	"keys" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "push_sub_status" DEFAULT 'ACTIVE' NOT NULL,
	"last_error_code" integer,
	"last_success_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token" text PRIMARY KEY NOT NULL,
	"trip_id" text NOT NULL,
	"member_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "trip_debriefs" (
	"id" text PRIMARY KEY NOT NULL,
	"trip_id" text NOT NULL,
	"distance_km" integer DEFAULT 0 NOT NULL,
	"duration_min" integer DEFAULT 0 NOT NULL,
	"stops_count" integer DEFAULT 0 NOT NULL,
	"readiness_score" integer DEFAULT 0 NOT NULL,
	"saved_items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"learnings" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"route" jsonb NOT NULL,
	"phases" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trip_debriefs_trip_id_unique" UNIQUE("trip_id"),
	CONSTRAINT "trip_debriefs_readiness_chk" CHECK ("trip_debriefs"."readiness_score" >= 0 AND "trip_debriefs"."readiness_score" <= 100)
);
--> statement-breakpoint
CREATE TABLE "trip_stops" (
	"id" text PRIMARY KEY NOT NULL,
	"trip_id" text NOT NULL,
	"place" jsonb NOT NULL,
	"stop_type" "stop_type" DEFAULT 'REST_AREA' NOT NULL,
	"planned_duration_min" integer DEFAULT 20 NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"status" "stop_status" DEFAULT 'PLANNED' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trip_stops_duration_chk" CHECK ("trip_stops"."planned_duration_min" > 0)
);
--> statement-breakpoint
CREATE TABLE "trips" (
	"id" text PRIMARY KEY NOT NULL,
	"family_key" text NOT NULL,
	"family_name" text NOT NULL,
	"code" varchar(6) NOT NULL,
	"origin" jsonb NOT NULL,
	"destination" jsonb NOT NULL,
	"departure_at" timestamp with time zone NOT NULL,
	"checkout_at" timestamp with time zone NOT NULL,
	"vehicle_type" text NOT NULL,
	"phase" "trip_phase" DEFAULT 'DRAFT' NOT NULL,
	"distance_km" integer DEFAULT 0 NOT NULL,
	"telegram_connected" boolean DEFAULT false NOT NULL,
	"miband_enabled" boolean DEFAULT false NOT NULL,
	"plan_generated" boolean DEFAULT false NOT NULL,
	"phase_history" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "trips_code_digits_chk" CHECK ("trips"."code" ~ '^[0-9]{6}$'),
	CONSTRAINT "trips_distance_nonneg_chk" CHECK ("trips"."distance_km" >= 0)
);
--> statement-breakpoint
CREATE TABLE "vision_scans" (
	"id" text PRIMARY KEY NOT NULL,
	"trip_id" text NOT NULL,
	"member_id" text,
	"scan_context" "vision_context" NOT NULL,
	"status" "vision_status" NOT NULL,
	"detections" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "action_dedupes" ADD CONSTRAINT "action_dedupes_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "action_dedupes" ADD CONSTRAINT "action_dedupes_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escalation_logs" ADD CONSTRAINT "escalation_logs_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escalation_logs" ADD CONSTRAINT "escalation_logs_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_assigned_to_members_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memories" ADD CONSTRAINT "memories_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memories" ADD CONSTRAINT "memories_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_debriefs" ADD CONSTRAINT "trip_debriefs_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_stops" ADD CONSTRAINT "trip_stops_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vision_scans" ADD CONSTRAINT "vision_scans_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vision_scans" ADD CONSTRAINT "vision_scans_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "action_dedupes_item_id_idx" ON "action_dedupes" USING btree ("item_id");--> statement-breakpoint
CREATE UNIQUE INDEX "escalation_logs_trip_alert_key_uidx" ON "escalation_logs" USING btree ("trip_id","alert_key");--> statement-breakpoint
CREATE INDEX "escalation_logs_trip_created_idx" ON "escalation_logs" USING btree ("trip_id","created_at");--> statement-breakpoint
CREATE INDEX "escalation_logs_item_id_idx" ON "escalation_logs" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "items_trip_status_idx" ON "items" USING btree ("trip_id","status");--> statement-breakpoint
CREATE INDEX "items_assigned_to_idx" ON "items" USING btree ("assigned_to");--> statement-breakpoint
CREATE INDEX "members_trip_id_idx" ON "members" USING btree ("trip_id","created_at");--> statement-breakpoint
CREATE INDEX "memories_trip_id_idx" ON "memories" USING btree ("trip_id");--> statement-breakpoint
CREATE INDEX "memories_family_scope_idx" ON "memories" USING btree ("family_key","scope","created_at");--> statement-breakpoint
CREATE INDEX "memories_member_id_idx" ON "memories" USING btree ("member_id");--> statement-breakpoint
CREATE UNIQUE INDEX "push_subscriptions_endpoint_uidx" ON "push_subscriptions" USING btree ("endpoint");--> statement-breakpoint
CREATE INDEX "push_subscriptions_trip_active_idx" ON "push_subscriptions" USING btree ("trip_id") WHERE "push_subscriptions"."status" = 'ACTIVE';--> statement-breakpoint
CREATE INDEX "push_subscriptions_member_id_idx" ON "push_subscriptions" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "sessions_trip_member_idx" ON "sessions" USING btree ("trip_id","member_id");--> statement-breakpoint
CREATE INDEX "trip_stops_trip_started_idx" ON "trip_stops" USING btree ("trip_id","started_at");--> statement-breakpoint
CREATE INDEX "trip_stops_active_idx" ON "trip_stops" USING btree ("trip_id","started_at") WHERE "trip_stops"."status" = 'ACTIVE';--> statement-breakpoint
CREATE UNIQUE INDEX "trips_code_uidx" ON "trips" USING btree ("code");--> statement-breakpoint
CREATE INDEX "trips_family_key_idx" ON "trips" USING btree ("family_key");--> statement-breakpoint
CREATE INDEX "trips_active_monitor_idx" ON "trips" USING btree ("phase","checkout_at") WHERE "trips"."phase" IN ('PRE_DEPARTURE','TRANSIT','PRE_CHECKOUT','FINAL_SWEEP');--> statement-breakpoint
CREATE INDEX "vision_scans_trip_created_idx" ON "vision_scans" USING btree ("trip_id","created_at");--> statement-breakpoint
CREATE INDEX "vision_scans_member_id_idx" ON "vision_scans" USING btree ("member_id");