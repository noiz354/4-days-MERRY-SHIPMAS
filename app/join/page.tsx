import type { Metadata } from "next";
import { JoinScreen } from "@/components/join/JoinScreen";

export const metadata: Metadata = {
  title: "Join a family trip — Family Travel Co-Pilot",
};

export default function JoinPage() {
  return <JoinScreen />;
}
