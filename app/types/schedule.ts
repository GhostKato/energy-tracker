export type HourStatus = "yes" | "no" | "first" | "second" | "inactive";

export interface GroupSchedule {
  id: string;
  name: string;
  hours: HourStatus[];
}

export interface DaySchedule {
  dateLabel: string;
  schedules: GroupSchedule[];
}
