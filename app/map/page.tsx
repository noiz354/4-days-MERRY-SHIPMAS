import { MapPickerScreen } from "@/components/map/MapPickerScreen";

/** `/map` stays a thin Server Component; the picker is client-only. */
export default function MapPage() {
  return <MapPickerScreen />;
}
