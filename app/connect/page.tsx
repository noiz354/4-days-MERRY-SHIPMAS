import type { Metadata } from "next";
import { ConnectScreen } from "@/components/connect/ConnectScreen";

export const metadata: Metadata = {
  title: "Connect your family — Family Travel Co-Pilot",
};

export default function ConnectPage() {
  return <ConnectScreen />;
}
