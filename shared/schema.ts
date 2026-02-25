import { pgTable, text, serial, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const alarms = pgTable("alarms", {
  id: serial("id").primaryKey(),
  time: text("time").notNull(), // Format HH:mm
  label: text("label").notNull().default("Alarme"),
  isEnabled: boolean("is_enabled").notNull().default(true),
  ringtone: text("ringtone").notNull().default("classic"),
  mathDifficulty: text("math_difficulty").notNull().default("medium"), // easy, medium, hard
});

export const insertAlarmSchema = createInsertSchema(alarms).omit({ id: true });

export type Alarm = typeof alarms.$inferSelect;
export type InsertAlarm = z.infer<typeof insertAlarmSchema>;

export type CreateAlarmRequest = InsertAlarm;
export type UpdateAlarmRequest = Partial<InsertAlarm>;

export type AlarmResponse = Alarm;
export type AlarmsListResponse = Alarm[];
