import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BirthdayTag } from "@shared/schema";

export interface Birthday {
  id: string;
  userId: string;
  name: string;
  birthDate: string;
  tag: BirthdayTag;
  createdAt: string | null;
}

export function useBirthdays() {
  const {
    data: birthdays = [],
    isLoading,
    error,
  } = useQuery<Birthday[]>({
    queryKey: ["/api/birthdays"],
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; birthDate: string; tag: BirthdayTag }) => {
      const res = await apiRequest("POST", "/api/birthdays", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/birthdays"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: string; name?: string; birthDate?: string; tag?: BirthdayTag }) => {
      const res = await apiRequest("PATCH", `/api/birthdays/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/birthdays"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/birthdays/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/birthdays"] });
    },
  });

  const importMutation = useMutation({
    mutationFn: async (birthdaysData: Array<{ name: string; birthDate: string; tag: BirthdayTag }>) => {
      const res = await apiRequest("POST", "/api/birthdays/import", birthdaysData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/birthdays"] });
    },
  });

  return {
    birthdays,
    isLoading,
    error,
    createBirthday: createMutation.mutateAsync,
    updateBirthday: updateMutation.mutateAsync,
    deleteBirthday: deleteMutation.mutateAsync,
    importBirthdays: importMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isImporting: importMutation.isPending,
  };
}
