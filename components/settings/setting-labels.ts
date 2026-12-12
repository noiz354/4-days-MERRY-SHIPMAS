/** Small display helpers shared by the settings rows (no JSX, no effects). */
export function booleanLabel(on: boolean, demoLabel: string): string {
  void demoLabel;
  return on ? "ON" : "OFF";
}
