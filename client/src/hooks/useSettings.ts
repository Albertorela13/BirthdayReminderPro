import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export interface EmailSettings {
  notificationEmail: string;
  reminderDays: string;
  reminderTime: string;
}

export function useSettings() {
  const {
    data: settings,
    isLoading,
    error,
  } = useQuery<EmailSettings>({
    queryKey: ["/api/settings"],
    retry: false,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<EmailSettings>) => {
      const res = await apiRequest("PATCH", "/api/settings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  return {
    settings,
    isLoading,
    error,
    updateSettings: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}
