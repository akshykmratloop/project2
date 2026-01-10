import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type UpdateFlowRequest } from "@shared/routes";

export function useFlow(botId: number) {
  return useQuery({
    queryKey: [api.flows.get.path, botId],
    queryFn: async () => {
      const url = buildUrl(api.flows.get.path, { botId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch flow");
      return api.flows.get.responses[200].parse(await res.json());
    },
    enabled: !!botId && !isNaN(botId),
  });
}

export function useUpdateFlow(botId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: UpdateFlowRequest) => {
      const url = buildUrl(api.flows.update.path, { botId });
      const res = await fetch(url, {
        method: api.flows.update.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        if (res.status === 400) {
          const error = api.flows.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to update flow");
      }
      return api.flows.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.flows.get.path, botId] });
    },
  });
}
