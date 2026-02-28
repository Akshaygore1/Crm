import { format, parseISO, isValid } from "date-fns";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { usePatient } from "@/lib/hooks/usePatients";
import type { Patient } from "@repo/types";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Heart,
  AlertTriangle,
  CreditCard,
  FileText,
  Clock,
  Edit,
  Loader2,
  Building,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface PatientDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string | null;
  onEdit?: (patient: Patient) => void;
}

interface InfoRowProps {
  icon: React.ElementType;
  label: string;
  value?: string | null;
  className?: string;
}

function InfoRow({ icon: Icon, label, value, className }: InfoRowProps) {
  if (!value) return null;
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <Icon className="h-4 w-4 text-sage-500 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-xs text-sage-500">{label}</p>
        <p className="text-sm text-sage-900">{value}</p>
      </div>
    </div>
  );
}

function InfoSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = parseISO(dateOfBirth);
  if (!isValid(birthDate)) return 0;
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
}

function formatDate(
  dateString: string | undefined,
  formatStr: string = "MMMM d, yyyy"
): string {
  if (!dateString) return "N/A";
  const date = parseISO(dateString);
  return isValid(date) ? format(date, formatStr) : "Invalid Date";
}

function formatGender(gender: string): string {
  return gender.charAt(0).toUpperCase() + gender.slice(1);
}

function formatMaritalStatus(status?: string): string | undefined {
  if (!status) return undefined;
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatContactMethod(method?: string): string | undefined {
  if (!method) return undefined;
  const methods: Record<string, string> = {
    phone: "Phone",
    email: "Email",
    sms: "SMS",
    whatsapp: "WhatsApp",
  };
  return methods[method] || method;
}

export function PatientDetailSheet({
  open,
  onOpenChange,
  patientId,
  onEdit,
}: PatientDetailSheetProps) {
  const { data: patient, isLoading } = usePatient(patientId || "");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-sage-600" />
          </div>
        ) : !patient ? (
          <div className="flex flex-col items-center justify-center h-full">
            <User className="h-12 w-12 text-sage-300 mb-4" />
            <p className="text-sage-500">Patient not found</p>
          </div>
        ) : (
          <>
            <SheetHeader className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-sage-100 flex items-center justify-center">
                    <User className="h-8 w-8 text-sage-600" />
                  </div>
                  <div>
                    <SheetTitle className="text-xl">{patient.name}</SheetTitle>
                    <SheetDescription>
                      {patient.medicalRecordNumber && (
                        <span className="text-sage-500 text-sm">
                          MRN: {patient.medicalRecordNumber}
                        </span>
                      )}
                    </SheetDescription>
                  </div>
                </div>
                {onEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(patient)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                )}
              </div>

              {/* Quick Info Badges */}
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sage-100 text-sage-800">
                  {formatGender(patient.gender)},{" "}
                  {calculateAge(patient.dateOfBirth)} years
                </span>
                {patient.bloodGroup && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {patient.bloodGroup}
                  </span>
                )}
                {patient.isActive ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Inactive
                  </span>
                )}
              </div>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              {/* Contact Information */}
              <InfoSection title="Contact Information">
                <InfoRow icon={Phone} label="Phone" value={patient.phone} />
                <InfoRow icon={Mail} label="Email" value={patient.email} />
                <InfoRow
                  icon={MapPin}
                  label="Address"
                  value={patient.address}
                />
                <InfoRow
                  icon={MessageSquare}
                  label="Preferred Contact"
                  value={formatContactMethod(patient.preferredContactMethod)}
                />
              </InfoSection>

              {/* Personal Information */}
              <InfoSection title="Personal Information">
                <InfoRow
                  icon={Calendar}
                  label="Date of Birth"
                  value={formatDate(patient.dateOfBirth)}
                />
                <InfoRow
                  icon={User}
                  label="Marital Status"
                  value={formatMaritalStatus(patient.maritalStatus)}
                />
                <InfoRow
                  icon={Building}
                  label="Occupation"
                  value={patient.occupation}
                />
                <InfoRow
                  icon={MessageSquare}
                  label="Preferred Language"
                  value={patient.preferredLanguage}
                />
              </InfoSection>

              {/* Medical Information */}
              <InfoSection title="Medical Information">
                <InfoRow
                  icon={Heart}
                  label="Blood Group"
                  value={patient.bloodGroup}
                />
                {patient.allergies && (
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-sage-500">Allergies</p>
                      <p className="text-sm text-amber-700 font-medium">
                        {patient.allergies}
                      </p>
                    </div>
                  </div>
                )}
              </InfoSection>

              {/* Insurance Information */}
              {(patient.insuranceProvider ||
                patient.insuranceId ||
                patient.insuranceGroupNumber) && (
                <InfoSection title="Insurance Information">
                  <InfoRow
                    icon={CreditCard}
                    label="Provider"
                    value={patient.insuranceProvider}
                  />
                  <InfoRow
                    icon={FileText}
                    label="Insurance ID"
                    value={patient.insuranceId}
                  />
                  <InfoRow
                    icon={FileText}
                    label="Group Number"
                    value={patient.insuranceGroupNumber}
                  />
                </InfoSection>
              )}

              {/* Emergency Contact */}
              <InfoSection title="Emergency Contact">
                <InfoRow
                  icon={User}
                  label="Name"
                  value={patient.emergencyContactName}
                />
                <InfoRow
                  icon={Phone}
                  label="Phone"
                  value={patient.emergencyContactPhone}
                />
              </InfoSection>

              {/* Notes */}
              {patient.notes && (
                <InfoSection title="Notes">
                  <p className="text-sm text-sage-700">{patient.notes}</p>
                </InfoSection>
              )}

              {/* Quick Actions */}
              <div className="pt-4 border-t border-sage-200 space-y-3">
                <h3 className="text-sm font-semibold text-sage-900">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="justify-start">
                    <Calendar className="h-4 w-4 mr-2" />
                    Appointments
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    Treatments
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Invoices
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    <Clock className="h-4 w-4 mr-2" />
                    History
                  </Button>
                </div>
              </div>

              {/* Metadata */}
              <div className="pt-4 border-t border-sage-200 text-xs text-sage-400">
                <p>
                  Created:{" "}
                  {formatDate(patient.createdAt, "MMM d, yyyy 'at' h:mm a")}
                </p>
                <p>
                  Last updated:{" "}
                  {formatDate(patient.updatedAt, "MMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
