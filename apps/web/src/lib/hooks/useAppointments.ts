import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsApi } from "../api/appointments";
import type {
  CreateAppointmentDTO,
  UpdateAppointmentDTO,
  AppointmentListQuery,
} from "@repo/types";

export const useAppointments = (query?: AppointmentListQuery) => {
  return useQuery({
    queryKey: ["appointments", query],
    queryFn: () => appointmentsApi.getAppointments(query),
  });
};

export const useAppointment = (id: string) => {
  return useQuery({
    queryKey: ["appointments", id],
    queryFn: () => appointmentsApi.getAppointment(id),
    enabled: !!id,
  });
};

export const useCreateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAppointmentDTO) =>
      appointmentsApi.createAppointment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });
};

export const useUpdateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAppointmentDTO }) =>
      appointmentsApi.updateAppointment(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({
        queryKey: ["appointments", variables.id],
      });
    },
  });
};

export const useDeleteAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsApi.deleteAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });
};
