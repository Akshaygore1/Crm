import { motion } from "framer-motion";
import { UserPlus, Calendar, FileText, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      label: "New Patient",
      icon: UserPlus,
      color: "bg-emerald-500 hover:bg-emerald-600",
      onClick: () => navigate("/patients?action=new"),
    },
    {
      label: "Book Appointment",
      icon: Calendar,
      color: "bg-blue-500 hover:bg-blue-600",
      onClick: () => navigate("/appointments?action=new"),
    },
    {
      label: "New Treatment",
      icon: FileText,
      color: "bg-purple-500 hover:bg-purple-600",
      onClick: () => navigate("/treatments?action=new"),
    },
    {
      label: "Create Invoice",
      icon: CreditCard,
      color: "bg-amber-500 hover:bg-amber-600",
      onClick: () => navigate("/invoices?action=new"),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-wrap gap-3"
    >
      {actions.map((action, index) => (
        <motion.div
          key={action.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: index * 0.05 }}
        >
          <Button
            onClick={action.onClick}
            className={`${action.color} text-white gap-2`}
          >
            <action.icon className="h-4 w-4" />
            {action.label}
          </Button>
        </motion.div>
      ))}
    </motion.div>
  );
}
