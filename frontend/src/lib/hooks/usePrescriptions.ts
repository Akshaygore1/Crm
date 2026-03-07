import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { prescriptionsApi } from "../api/prescriptions";
import type {
  CreatePrescriptionDTO,
  UpdatePrescriptionDTO,
  PrescriptionListQuery,
} from "@/types";

export const usePrescriptions = (query?: PrescriptionListQuery) => {
  return useQuery({
    queryKey: ["prescriptions", query],
    queryFn: () => prescriptionsApi.getPrescriptions(query),
  });
};

export const usePrescription = (id: string) => {
  return useQuery({
    queryKey: ["prescriptions", id],
    queryFn: () => prescriptionsApi.getPrescription(id),
    enabled: !!id,
  });
};

export const usePatientPrescriptions = (patientId: string) => {
  return useQuery({
    queryKey: ["prescriptions", "patient", patientId],
    queryFn: () => prescriptionsApi.getPatientPrescriptions(patientId),
    enabled: !!patientId,
  });
};

export const useCreatePrescription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePrescriptionDTO) =>
      prescriptionsApi.createPrescription(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prescriptions"] });
    },
  });
};

export const useUpdatePrescription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePrescriptionDTO }) =>
      prescriptionsApi.updatePrescription(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["prescriptions"] });
      queryClient.invalidateQueries({
        queryKey: ["prescriptions", variables.id],
      });
    },
  });
};

export const useDeletePrescription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => prescriptionsApi.deletePrescription(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prescriptions"] });
    },
  });
};
