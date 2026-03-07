import { useMemo } from "react";
import { useAuthStore } from "../store/authStore";
import {
  hasRouteAccess,
  getNavigationForRole,
  getFeaturePermissions,
  type NavItem,
  type FeaturePermissions,
} from "../config/permissions";
import type { UserRole } from "@/types";

interface UsePermissionsReturn {
  role: UserRole | null;
  canAccessRoute: (route: string) => boolean;
  navigation: NavItem[];
  permissions: FeaturePermissions;
  isAdmin: boolean;
  isDoctor: boolean;
  isReceptionist: boolean;
  isBilling: boolean;
  isNurse: boolean;
}

const defaultPermissions: FeaturePermissions = {
  canViewPatients: false,
  canEditPatients: false,
  canDeletePatients: false,
  canViewAppointments: false,
  canEditAppointments: false,
  canViewTreatments: false,
  canEditTreatments: false,
  canViewPrescriptions: false,
  canEditPrescriptions: false,
  canViewMedicines: false,
  canEditMedicines: false,
  canViewInvoices: false,
  canEditInvoices: false,
  canRecordPayments: false,
  canManageStaff: false,
  canManageDepartments: false,
  canViewReports: false,
};

export const usePermissions = (): UsePermissionsReturn => {
  const { user } = useAuthStore();
  const role = user?.role ?? null;

  const canAccessRoute = useMemo(() => {
    return (route: string): boolean => {
      if (!role) return false;
      return hasRouteAccess(role, route);
    };
  }, [role]);

  const navigation = useMemo(() => {
    if (!role) return [];
    return getNavigationForRole(role);
  }, [role]);

  const permissions = useMemo(() => {
    if (!role) return defaultPermissions;
    return getFeaturePermissions(role);
  }, [role]);

  return {
    role,
    canAccessRoute,
    navigation,
    permissions,
    isAdmin: role === "admin",
    isDoctor: role === "doctor",
    isReceptionist: role === "receptionist",
    isBilling: role === "billing",
    isNurse: role === "nurse",
  };
};
