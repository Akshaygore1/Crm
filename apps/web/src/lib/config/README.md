# Clinic Configuration

This directory contains configuration files for your clinic/healthcare facility.

## Customizing Clinic Details

Edit `clinic.ts` to update your clinic information that appears on PDF invoices:

### Basic Information

- **name**: Your clinic/business name
- **address**: Street address
- **city**: City, State, and ZIP code
- **phone**: Contact phone number
- **email**: Billing/contact email address
- **website**: Your website URL (optional)

### Payment & Legal

- **paymentTerms**: Payment terms text that appears on invoices
- **footerNote**: Thank you message at the bottom of invoices
- **taxId**: Your Tax ID/EIN number

## Adding a Logo

To add your clinic logo to PDF invoices:

1. Place your logo image in `apps/web/public/` (e.g., `logo.png`)
2. Uncomment and modify the logo section in `InvoicePDF.tsx` component
3. Use the `Image` component from `@react-pdf/renderer`:

```tsx
import { Image } from "@react-pdf/renderer";

// In the header section:
<View style={styles.header}>
  <Image src="/logo.png" style={{ width: 100, height: 50, marginBottom: 10 }} />
  <Text style={styles.clinicName}>{clinicConfig.name}</Text>
  ...
</View>;
```

## PDF Styling

To customize the PDF appearance, edit the `styles` object in `InvoicePDF.tsx`. The styles use React Native StyleSheet syntax.

Common customizations:

- Colors: Change `#6B8E7F` (sage green) to your brand color
- Fonts: Add custom fonts using `Font.register()` from `@react-pdf/renderer`
- Layout: Adjust padding, margins, and spacing in the `styles` object
