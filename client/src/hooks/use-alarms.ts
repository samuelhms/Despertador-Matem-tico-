import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type AlarmInput, type AlarmUpdateInput } from "@shared/routes";

export function useAlarms() {
  return useQuery({
    queryKey: [api.alarms.list.path],
    queryFn: async () => {
      const res = await fetch(api.alarms.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Falha ao carregar alarmes");
      const data = await res.json();
      return api.alarms.list.responses[200].parse(data);
    },
  });
}

export function useCreateAlarm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: AlarmInput) => {
      const validated = api.alarms.create.input.parse(data);
      const res = await fetch(api.alarms.create.path, {
        method: api.alarms.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Falha ao criar alarme");
      return api.alarms.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.alarms.list.path] }),
  });
}

export function useUpdateAlarm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & AlarmUpdateInput) => {
      const validated = api.alarms.update.input.parse(updates);
      const url = buildUrl(api.alarms.update.path, { id });
      const res = await fetch(url, {
        method: api.alarms.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Falha ao atualizar alarme");
      return api.alarms.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.alarms.list.path] }),
  });
}

export function useDeleteAlarm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.alarms.delete.path, { id });
      const res = await fetch(url, { 
        method: api.alarms.delete.method, 
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Falha ao deletar alarme");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.alarms.list.path] }),
  });
}
