import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { treatmentsApi } from "../api/treatments";
import type {
  CreateTreatmentDTO,
  UpdateTreatmentDTO,
  TreatmentListQuery,
} from "@repo/types";

export const useTreatments = (query?: TreatmentListQuery) => {
  return useQuery({
    queryKey: ["treatments", query],
    queryFn: () => treatmentsApi.getTreatments(query),
  });
};

export const useTreatment = (id: string) => {
  return useQuery({
    queryKey: ["treatments", id],
    queryFn: () => treatmentsApi.getTreatment(id),
    enabled: !!id,
  });
};

export const useCreateTreatment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTreatmentDTO) =>
      treatmentsApi.createTreatment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["treatments"] });
    },
  });
};

export const useUpdateTreatment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTreatmentDTO }) =>
      treatmentsApi.updateTreatment(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["treatments"] });
      queryClient.invalidateQueries({ queryKey: ["treatments", variables.id] });
    },
  });
};

export const useDeleteTreatment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => treatmentsApi.deleteTreatment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["treatments"] });
    },
  });
};
