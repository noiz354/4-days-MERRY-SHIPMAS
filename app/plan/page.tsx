import type { Metadata } from "next";
import { PlanScreen } from "@/components/plan/PlanScreen";

export const metadata: Metadata = {
  title: "Trip planner — Family Travel Co-Pilot",
};

export default function PlanPage() {
  return <PlanScreen />;
}
