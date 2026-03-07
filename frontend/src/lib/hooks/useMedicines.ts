import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { medicinesApi } from "../api/medicines";
import type {
  CreateMedicineDTO,
  UpdateMedicineDTO,
  MedicineListQuery,
} from "@/types";

export const useMedicines = (query?: MedicineListQuery) => {
  return useQuery({
    queryKey: ["medicines", query],
    queryFn: () => medicinesApi.getMedicines(query),
  });
};

export const useMedicine = (id: string) => {
  return useQuery({
    queryKey: ["medicines", id],
    queryFn: () => medicinesApi.getMedicine(id),
    enabled: !!id,
  });
};

export const useCreateMedicine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMedicineDTO) => medicinesApi.createMedicine(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
    },
  });
};

export const useUpdateMedicine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMedicineDTO }) =>
      medicinesApi.updateMedicine(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["medicines", variables.id] });
    },
  });
};

export const useDeleteMedicine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => medicinesApi.deleteMedicine(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
    },
  });
};

export const useMedicineCategories = () => {
  return useQuery({
    queryKey: ["medicines", "categories"],
    queryFn: () => medicinesApi.getCategories(),
  });
};
