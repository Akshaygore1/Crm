import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { InvoiceWithDetails } from "@repo/types";
import { clinicConfig } from "../../lib/config/clinic";
import { format } from "date-fns";

// Register fonts (optional - for better typography)
// Font.register({
//   family: 'Inter',
//   src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2',
// });

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#333",
  },
  header: {
    marginBottom: 30,
    borderBottom: 2,
    borderBottomColor: "#6B8E7F",
    paddingBottom: 15,
  },
  clinicName: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: "#6B8E7F",
    marginBottom: 8,
  },
  clinicDetails: {
    fontSize: 9,
    color: "#666",
    lineHeight: 1.4,
  },
  invoiceTitle: {
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    color: "#6B8E7F",
    marginBottom: 20,
    textAlign: "center",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#6B8E7F",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  twoColumns: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  column: {
    width: "48%",
  },
  label: {
    fontSize: 9,
    color: "#666",
    marginBottom: 3,
  },
  value: {
    fontSize: 10,
    color: "#333",
    marginBottom: 8,
  },
  valueBold: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#333",
  },
  table: {
    marginTop: 15,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#6B8E7F",
    color: "#fff",
    padding: 8,
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: 1,
    borderBottomColor: "#e0e0e0",
    padding: 8,
    fontSize: 9,
  },
  tableRowAlt: {
    flexDirection: "row",
    borderBottom: 1,
    borderBottomColor: "#e0e0e0",
    padding: 8,
    backgroundColor: "#f9f9f9",
    fontSize: 9,
  },
  col1: { width: "50%" },
  col2: { width: "15%", textAlign: "right" },
  col3: { width: "15%", textAlign: "right" },
  col4: { width: "20%", textAlign: "right" },
  totalsSection: {
    marginLeft: "auto",
    width: "50%",
    marginTop: 15,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    fontSize: 10,
  },
  totalRowFinal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTop: 2,
    borderTopColor: "#6B8E7F",
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    alignSelf: "flex-start",
  },
  statusPaid: {
    backgroundColor: "#D4F4DD",
    color: "#0F5132",
  },
  statusPending: {
    backgroundColor: "#FFF4CC",
    color: "#856404",
  },
  statusOverdue: {
    backgroundColor: "#F8D7DA",
    color: "#842029",
  },
  statusPartial: {
    backgroundColor: "#D1ECF1",
    color: "#0C5460",
  },
  statusDraft: {
    backgroundColor: "#E2E3E5",
    color: "#383D41",
  },
  footer: {
    marginTop: 30,
    paddingTop: 15,
    borderTop: 1,
    borderTopColor: "#e0e0e0",
    fontSize: 8,
    color: "#666",
  },
  footerNote: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 10,
    color: "#6B8E7F",
    fontFamily: "Helvetica-Bold",
  },
});

interface InvoicePDFProps {
  invoice: InvoiceWithDetails;
}

export const InvoicePDF = ({ invoice }: InvoicePDFProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "MMM dd, yyyy");
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "paid":
        return styles.statusPaid;
      case "pending":
        return styles.statusPending;
      case "overdue":
        return styles.statusOverdue;
      case "partial":
        return styles.statusPartial;
      default:
        return styles.statusDraft;
    }
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.clinicName}>{clinicConfig.name}</Text>
          <Text style={styles.clinicDetails}>{clinicConfig.address}</Text>
          <Text style={styles.clinicDetails}>{clinicConfig.city}</Text>
          <Text style={styles.clinicDetails}>
            Phone: {clinicConfig.phone} | Email: {clinicConfig.email}
          </Text>
          {clinicConfig.website && (
            <Text style={styles.clinicDetails}>
              Website: {clinicConfig.website}
            </Text>
          )}
          {clinicConfig.taxId && (
            <Text style={styles.clinicDetails}>
              Tax ID: {clinicConfig.taxId}
            </Text>
          )}
        </View>

        {/* Invoice Title */}
        <Text style={styles.invoiceTitle}>INVOICE</Text>

        {/* Invoice Info and Patient Info - Two Columns */}
        <View style={styles.twoColumns}>
          {/* Invoice Details */}
          <View style={styles.column}>
            <Text style={styles.sectionTitle}>Invoice Details</Text>
            <Text style={styles.label}>Invoice Number</Text>
            <Text style={styles.valueBold}>{invoice.invoiceNumber}</Text>

            <Text style={styles.label}>Issue Date</Text>
            <Text style={styles.value}>{formatDate(invoice.issueDate)}</Text>

            <Text style={styles.label}>Due Date</Text>
            <Text style={styles.value}>{formatDate(invoice.dueDate)}</Text>

            <Text style={styles.label}>Status</Text>
            <View style={[styles.statusBadge, getStatusStyle(invoice.status)]}>
              <Text>{invoice.status}</Text>
            </View>
          </View>

          {/* Patient Details */}
          <View style={styles.column}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text style={styles.valueBold}>{invoice.patientName || "N/A"}</Text>
            {invoice.patientEmail && (
              <Text style={styles.value}>{invoice.patientEmail}</Text>
            )}
            {invoice.patientPhone && (
              <Text style={styles.value}>{invoice.patientPhone}</Text>
            )}
            <Text style={[styles.label, { marginTop: 8 }]}>Patient ID</Text>
            <Text style={styles.value}>{invoice.patientId}</Text>
          </View>
        </View>

        {/* Invoice Items Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          <View style={styles.table}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={styles.col1}>Description</Text>
              <Text style={styles.col2}>Quantity</Text>
              <Text style={styles.col3}>Unit Price</Text>
              <Text style={styles.col4}>Total</Text>
            </View>

            {/* Table Rows */}
            {invoice.items && invoice.items.length > 0 ? (
              invoice.items.map((item, index) => (
                <View
                  key={item.id}
                  style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
                >
                  <Text style={styles.col1}>{item.description}</Text>
                  <Text style={styles.col2}>{item.quantity}</Text>
                  <Text style={styles.col3}>
                    {formatCurrency(item.unitPrice)}
                  </Text>
                  <Text style={styles.col4}>{formatCurrency(item.total)}</Text>
                </View>
              ))
            ) : (
              <View style={styles.tableRow}>
                <Text style={styles.col1}>No items</Text>
                <Text style={styles.col2}>-</Text>
                <Text style={styles.col3}>-</Text>
                <Text style={styles.col4}>-</Text>
              </View>
            )}
          </View>
        </View>

        {/* Totals Section */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{formatCurrency(invoice.subtotal)}</Text>
          </View>

          {invoice.discountAmount > 0 && (
            <View style={styles.totalRow}>
              <Text>Discount</Text>
              <Text>-{formatCurrency(invoice.discountAmount)}</Text>
            </View>
          )}

          <View style={styles.totalRow}>
            <Text>Tax ({(invoice.taxRate * 100).toFixed(2)}%)</Text>
            <Text>{formatCurrency(invoice.taxAmount)}</Text>
          </View>

          {invoice.insuranceAmount > 0 && (
            <View style={styles.totalRow}>
              <Text>Insurance Coverage</Text>
              <Text>-{formatCurrency(invoice.insuranceAmount)}</Text>
            </View>
          )}

          <View style={styles.totalRowFinal}>
            <Text>Total Amount</Text>
            <Text>{formatCurrency(invoice.totalAmount)}</Text>
          </View>
        </View>

        {/* Payment Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Information</Text>

          <View style={styles.row}>
            <View style={{ width: "48%" }}>
              <Text style={styles.label}>Paid Amount</Text>
              <Text style={styles.valueBold}>
                {formatCurrency(invoice.paidAmount)}
              </Text>
            </View>
            <View style={{ width: "48%" }}>
              <Text style={styles.label}>Balance Due</Text>
              <Text
                style={[
                  styles.valueBold,
                  { color: invoice.balance > 0 ? "#DC2626" : "#059669" },
                ]}
              >
                {formatCurrency(invoice.balance)}
              </Text>
            </View>
          </View>

          {invoice.paymentMethod && (
            <View style={styles.row}>
              <View style={{ width: "48%" }}>
                <Text style={styles.label}>Payment Method</Text>
                <Text style={styles.value}>
                  {invoice.paymentMethod.replace("_", " ").toUpperCase()}
                </Text>
              </View>
              {invoice.paidDate && (
                <View style={{ width: "48%" }}>
                  <Text style={styles.label}>Payment Date</Text>
                  <Text style={styles.value}>
                    {formatDate(invoice.paidDate)}
                  </Text>
                </View>
              )}
            </View>
          )}

          {invoice.paymentReference && (
            <View>
              <Text style={styles.label}>Payment Reference</Text>
              <Text style={styles.value}>{invoice.paymentReference}</Text>
            </View>
          )}

          {invoice.insuranceClaimId && (
            <View>
              <Text style={styles.label}>Insurance Claim ID</Text>
              <Text style={styles.value}>{invoice.insuranceClaimId}</Text>
            </View>
          )}
        </View>

        {/* Notes Section */}
        {invoice.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.value}>{invoice.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.sectionTitle}>Payment Terms</Text>
          <Text>{clinicConfig.paymentTerms}</Text>
          <Text style={styles.footerNote}>{clinicConfig.footerNote}</Text>
        </View>
      </Page>
    </Document>
  );
};
