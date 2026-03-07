import { useEffect, useRef } from "react";
import { format } from "date-fns";
import type { PrescriptionWithDetails } from "@/types";

interface PrescriptionPrintViewProps {
  prescription: PrescriptionWithDetails;
  onClose: () => void;
}

// Helper to format timing display (Indian format: 1-0-1-0)
const formatTimingDisplay = (
  morning: boolean,
  afternoon: boolean,
  evening: boolean,
  night: boolean
): string => {
  return `${morning ? "1" : "0"}-${afternoon ? "1" : "0"}-${evening ? "1" : "0"}-${night ? "1" : "0"}`;
};

export function PrescriptionPrintView({
  prescription,
  onClose,
}: PrescriptionPrintViewProps) {
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Trigger print dialog when component mounts
    const timer = setTimeout(() => {
      window.print();
    }, 100);

    // Listen for after print to close
    const handleAfterPrint = () => {
      onClose();
    };
    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [onClose]);

  const prescriptionDate = prescription.prescriptionDate
    ? format(new Date(prescription.prescriptionDate), "dd/MM/yyyy")
    : format(new Date(), "dd/MM/yyyy");

  return (
    <>
      {/* Print-only styles */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .prescription-print-view,
            .prescription-print-view * {
              visibility: visible;
            }
            .prescription-print-view {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 0;
              margin: 0;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>

      {/* Overlay for screen view */}
      <div className="fixed inset-0 bg-black/50 z-50 no-print" onClick={onClose} />

      {/* Print View */}
      <div
        ref={printRef}
        className="prescription-print-view fixed inset-4 z-50 bg-white overflow-auto print:static print:inset-0"
      >
        <div className="max-w-[800px] mx-auto p-8 print:p-4">
          {/* Close button (screen only) */}
          <button
            onClick={onClose}
            className="no-print absolute top-2 right-2 p-2 text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Header - Clinic Information */}
          <div className="text-center border-b-2 border-gray-800 pb-4 mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              City Hospital & Clinic
            </h1>
            <p className="text-gray-600">123 MG Road, Mumbai - 400001</p>
            <p className="text-gray-600">Phone: +91 22 1234 5678</p>
          </div>

          {/* Doctor Information */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="font-bold text-lg text-gray-900">
                Dr. {prescription.doctorName || "Unknown"}
              </p>
              {prescription.doctorSpecialization && (
                <p className="text-gray-600">{prescription.doctorSpecialization}</p>
              )}
              {prescription.doctorRegistrationNumber && (
                <p className="text-sm text-gray-500">
                  Reg. No: {prescription.doctorRegistrationNumber}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="font-semibold text-gray-900">
                Rx No: {prescription.prescriptionNumber}
              </p>
              <p className="text-gray-600">Date: {prescriptionDate}</p>
            </div>
          </div>

          {/* Patient Information */}
          <div className="bg-gray-50 p-4 rounded mb-6 border border-gray-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-gray-500 text-sm">Patient Name:</span>
                <p className="font-semibold text-gray-900">
                  {prescription.patientName || "Unknown"}
                </p>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Age/Gender:</span>
                <p className="font-semibold text-gray-900">
                  {prescription.patientAge ? `${prescription.patientAge} years` : "-"} / {" "}
                  {prescription.patientGender || "-"}
                </p>
              </div>
              {prescription.patientPhone && (
                <div>
                  <span className="text-gray-500 text-sm">Phone:</span>
                  <p className="font-semibold text-gray-900">
                    {prescription.patientPhone}
                  </p>
                </div>
              )}
              <div>
                <span className="text-gray-500 text-sm">Diagnosis:</span>
                <p className="font-semibold text-gray-900">
                  {prescription.diagnosis || prescription.treatmentName || "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Rx Symbol */}
          <div className="mb-4">
            <span className="text-4xl font-serif italic text-gray-700">Rx</span>
          </div>

          {/* Medicines Table */}
          <table className="w-full mb-6 border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-2 text-gray-700 font-semibold">#</th>
                <th className="text-left py-2 text-gray-700 font-semibold">Medicine</th>
                <th className="text-left py-2 text-gray-700 font-semibold">Dosage</th>
                <th className="text-center py-2 text-gray-700 font-semibold">
                  <div className="flex flex-col items-center">
                    <span>Timing</span>
                    <span className="text-xs font-normal text-gray-500">(M-A-E-N)</span>
                  </div>
                </th>
                <th className="text-center py-2 text-gray-700 font-semibold">Duration</th>
                <th className="text-left py-2 text-gray-700 font-semibold">Instructions</th>
              </tr>
            </thead>
            <tbody>
              {prescription.medicines?.map((medicine, index) => (
                <tr key={medicine.id || index} className="border-b border-gray-200">
                  <td className="py-3 text-gray-600">{index + 1}</td>
                  <td className="py-3">
                    <p className="font-medium text-gray-900">{medicine.medicineName}</p>
                  </td>
                  <td className="py-3 text-gray-700">{medicine.dosage}</td>
                  <td className="py-3 text-center">
                    <span className="font-mono text-lg font-semibold text-gray-900">
                      {formatTimingDisplay(
                        medicine.morning,
                        medicine.afternoon,
                        medicine.evening,
                        medicine.night
                      )}
                    </span>
                  </td>
                  <td className="py-3 text-center text-gray-700">
                    {medicine.durationDays} days
                  </td>
                  <td className="py-3 text-gray-600 text-sm">
                    {medicine.beforeFood ? "Before food" : "After food"}
                    {medicine.instructions && `, ${medicine.instructions}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Timing Legend */}
          <div className="bg-gray-50 p-3 rounded mb-6 text-sm text-gray-600 border border-gray-200">
            <p className="font-semibold text-gray-700 mb-1">Timing Guide (M-A-E-N):</p>
            <p>
              <strong>M</strong> = Morning (8 AM) | 
              <strong> A</strong> = Afternoon (1 PM) | 
              <strong> E</strong> = Evening (6 PM) | 
              <strong> N</strong> = Night (10 PM)
            </p>
            <p className="mt-1">
              <strong>1</strong> = Take medicine | <strong>0</strong> = Skip
            </p>
          </div>

          {/* Additional Notes */}
          {prescription.notes && (
            <div className="mb-6">
              <p className="font-semibold text-gray-700 mb-1">Additional Notes:</p>
              <p className="text-gray-600">{prescription.notes}</p>
            </div>
          )}

          {/* General Advice */}
          <div className="border-t border-gray-300 pt-4 mb-8">
            <p className="font-semibold text-gray-700 mb-2">General Advice:</p>
            <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
              <li>Take medicines as prescribed</li>
              <li>Complete the full course of medication</li>
              <li>Drink plenty of fluids and take adequate rest</li>
              <li>Follow up if symptoms persist or worsen</li>
            </ul>
          </div>

          {/* Footer - Signature */}
          <div className="flex justify-between items-end">
            <div className="text-sm text-gray-500">
              <p>Next Visit: ________________</p>
            </div>
            <div className="text-center">
              <div className="border-t border-gray-400 w-48 pt-2">
                <p className="font-semibold text-gray-700">
                  Dr. {prescription.doctorName || "Unknown"}
                </p>
                <p className="text-sm text-gray-500">Signature & Stamp</p>
              </div>
            </div>
          </div>

          {/* Print Button (screen only) */}
          <div className="no-print mt-8 flex justify-center gap-4">
            <button
              onClick={() => window.print()}
              className="px-6 py-2 bg-sage-600 text-white rounded-md hover:bg-sage-700 transition-colors"
            >
              Print Prescription
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
