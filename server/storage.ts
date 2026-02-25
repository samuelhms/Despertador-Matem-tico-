import { alarms, type Alarm, type InsertAlarm } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getAlarms(): Promise<Alarm[]>;
  getAlarm(id: number): Promise<Alarm | undefined>;
  createAlarm(alarm: InsertAlarm): Promise<Alarm>;
  updateAlarm(id: number, alarm: Partial<InsertAlarm>): Promise<Alarm | undefined>;
  deleteAlarm(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getAlarms(): Promise<Alarm[]> {
    return await db.select().from(alarms);
  }

  async getAlarm(id: number): Promise<Alarm | undefined> {
    const [alarm] = await db.select().from(alarms).where(eq(alarms.id, id));
    return alarm;
  }

  async createAlarm(insertAlarm: InsertAlarm): Promise<Alarm> {
    const [alarm] = await db.insert(alarms).values(insertAlarm).returning();
    return alarm;
  }

  async updateAlarm(id: number, update: Partial<InsertAlarm>): Promise<Alarm | undefined> {
    const [alarm] = await db.update(alarms).set(update).where(eq(alarms.id, id)).returning();
    return alarm;
  }

  async deleteAlarm(id: number): Promise<boolean> {
    const [deleted] = await db.delete(alarms).where(eq(alarms.id, id)).returning();
    return !!deleted;
  }
}

export const storage = new DatabaseStorage();