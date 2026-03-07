import type { UserRole } from "@/types";

// Define which routes each role can access
export const rolePermissions: Record<UserRole, string[]> = {
  admin: [
    "/dashboard",
    "/patients",
    "/appointments",
    "/treatments",
    "/prescriptions",
    "/medicines",
    "/invoices",
    "/staff",
    "/departments",
    "/reports",
    "/settings",
  ],
  doctor: [
    "/dashboard",
    "/patients",
    "/appointments",
    "/treatments",
    "/prescriptions",
    "/reports",
  ],
  receptionist: ["/dashboard", "/patients", "/appointments"],
  billing: ["/dashboard", "/patients", "/invoices", "/reports"],
  nurse: ["/dashboard", "/patients", "/appointments"],
  staff: ["/dashboard", "/patients"],
};

// Navigation items with their required permissions
export interface NavItem {
  name: string;
  href: string;
  icon: string;
  roles: UserRole[];
}

export const navigationConfig: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: "Home",
    roles: ["admin", "doctor", "receptionist", "billing", "nurse", "staff"],
  },
  {
    name: "Patients",
    href: "/patients",
    icon: "Users",
    roles: ["admin", "doctor", "receptionist", "billing", "nurse", "staff"],
  },
  {
    name: "Appointments",
    href: "/appointments",
    icon: "Calendar",
    roles: ["admin", "doctor", "receptionist", "nurse"],
  },
  {
    name: "Treatments",
    href: "/treatments",
    icon: "Stethoscope",
    roles: ["admin", "doctor"],
  },
  {
    name: "Prescriptions",
    href: "/prescriptions",
    icon: "FileText",
    roles: ["admin", "doctor"],
  },
  {
    name: "Medicines",
    href: "/medicines",
    icon: "Pill",
    roles: ["admin"],
  },
  {
    name: "Invoices",
    href: "/invoices",
    icon: "FileText",
    roles: ["admin", "billing"],
  },
  {
    name: "Staff",
    href: "/staff",
    icon: "UserCog",
    roles: ["admin"],
  },
  {
    name: "Departments",
    href: "/departments",
    icon: "Building2",
    roles: ["admin"],
  },
  // {
  //   name: "Reports",
  //   href: "/reports",
  //   icon: "BarChart3",
  //   roles: ["admin", "doctor", "billing"],
  // },
];

// Check if a role has access to a specific route
export const hasRouteAccess = (role: UserRole, route: string): boolean => {
  const permissions = rolePermissions[role];
  if (!permissions) return false;

  // Check for exact match or if route starts with a permitted path
  return permissions.some(
    (permittedRoute) =>
      route === permittedRoute || route.startsWith(`${permittedRoute}/`),
  );
};

// Get navigation items for a specific role
export const getNavigationForRole = (role: UserRole): NavItem[] => {
  return navigationConfig.filter((item) => item.roles.includes(role));
};

// Feature-based permissions for more granular control
export interface FeaturePermissions {
  canViewPatients: boolean;
  canEditPatients: boolean;
  canDeletePatients: boolean;
  canViewAppointments: boolean;
  canEditAppointments: boolean;
  canViewTreatments: boolean;
  canEditTreatments: boolean;
  canViewPrescriptions: boolean;
  canEditPrescriptions: boolean;
  canViewMedicines: boolean;
  canEditMedicines: boolean;
  canViewInvoices: boolean;
  canEditInvoices: boolean;
  canRecordPayments: boolean;
  canManageStaff: boolean;
  canManageDepartments: boolean;
  canViewReports: boolean;
}

export const getFeaturePermissions = (role: UserRole): FeaturePermissions => {
  const basePermissions: FeaturePermissions = {
    canViewPatients: true,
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

  switch (role) {
    case "admin":
      return {
        canViewPatients: true,
        canEditPatients: true,
        canDeletePatients: true,
        canViewAppointments: true,
        canEditAppointments: true,
        canViewTreatments: true,
        canEditTreatments: true,
        canViewPrescriptions: true,
        canEditPrescriptions: true,
        canViewMedicines: true,
        canEditMedicines: true,
        canViewInvoices: true,
        canEditInvoices: true,
        canRecordPayments: true,
        canManageStaff: true,
        canManageDepartments: true,
        canViewReports: true,
      };
    case "doctor":
      return {
        ...basePermissions,
        canEditPatients: true,
        canViewAppointments: true,
        canEditAppointments: true,
        canViewTreatments: true,
        canEditTreatments: true,
        canViewPrescriptions: true,
        canEditPrescriptions: true,
        canViewMedicines: true,
        canViewReports: true,
      };
    case "receptionist":
      return {
        ...basePermissions,
        canEditPatients: true,
        canViewAppointments: true,
        canEditAppointments: true,
      };
    case "billing":
      return {
        ...basePermissions,
        canViewTreatments: true,
        canViewInvoices: true,
        canEditInvoices: true,
        canRecordPayments: true,
        canViewReports: true,
      };
    case "nurse":
      return {
        ...basePermissions,
        canViewAppointments: true,
      };
    case "staff":
    default:
      return basePermissions;
  }
};
