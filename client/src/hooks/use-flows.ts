import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type UpdateFlowData = {
  nodes?: any[];
  edges?: any[];
  name?: string;
};

export function useFlow(botId: number, flowId: number) {
  return useQuery({
    queryKey: ['/api/bots', botId, 'flows', flowId],
    queryFn: async () => {
      const res = await fetch(`/api/bots/${botId}/flows/${flowId}`, { credentials: "include" });
      if (res.status === 404) return null;
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch flow");
      return res.json();
    },
    enabled: !!botId && !isNaN(botId) && !!flowId && !isNaN(flowId),
  });
}

export function useUpdateFlow(botId: number, flowId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: UpdateFlowData) => {
      const res = await fetch(`/api/bots/${botId}/flows/${flowId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message);
        }
        throw new Error("Failed to update flow");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows', flowId] });
    },
  });
}
