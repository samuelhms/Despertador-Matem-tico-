import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed database
  const existingAlarms = await storage.getAlarms();
  if (existingAlarms.length === 0) {
    await storage.createAlarm({
      time: "07:30",
      label: "Acordar",
      isEnabled: true,
      ringtone: "classic",
      mathDifficulty: "medium",
    });
    await storage.createAlarm({
      time: "08:00",
      label: "Reunião Diária",
      isEnabled: true,
      ringtone: "digital",
      mathDifficulty: "easy",
    });
  }

  app.get(api.alarms.list.path, async (req, res) => {
    const alarmsList = await storage.getAlarms();
    res.json(alarmsList);
  });

  app.get(api.alarms.get.path, async (req, res) => {
    const alarm = await storage.getAlarm(Number(req.params.id));
    if (!alarm) {
      return res.status(404).json({ message: "Alarme não encontrado" });
    }
    res.json(alarm);
  });

  app.post(api.alarms.create.path, async (req, res) => {
    try {
      const input = api.alarms.create.input.parse(req.body);
      const alarm = await storage.createAlarm(input);
      res.status(201).json(alarm);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.alarms.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.alarms.update.input.parse(req.body);
      const alarm = await storage.updateAlarm(id, input);
      if (!alarm) {
        return res.status(404).json({ message: "Alarme não encontrado" });
      }
      res.json(alarm);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.alarms.delete.path, async (req, res) => {
    const deleted = await storage.deleteAlarm(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ message: "Alarme não encontrado" });
    }
    res.status(204).end();
  });

  return httpServer;
}