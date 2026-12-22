export type HourStatus = "yes" | "no" | "first" | "second";

export interface GroupSchedule {
  id: string;
  name: string;
  hours: HourStatus[];
}
