import {
  Activity,
  BarChart2,
  CalendarDays,
  FileText,
  HeartPulse,
  LineChart,
  MonitorSmartphone,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";

export const BRAND = {
  name: "Clintra",
  tagline: "Care. Connect. Clintra.",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "https://clintra.com",
} as const;

/** Public contact details. Empty values hide the link rather than showing a dead "#". */
export const CONTACT = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "",
  whatsappUrl: process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim() || "",
} as const;

export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT (Abuja)",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
] as const;

export const MEDICAL_SPECIALTIES = [
  "Allergy & Immunology",
  "Anesthesiology",
  "Cardiology",
  "Cardiothoracic Surgery",
  "Colorectal Surgery",
  "Dermatology",
  "Diagnostic Radiology",
  "Emergency Medicine",
  "Endocrinology",
  "ENT (Ear, Nose & Throat)",
  "Family Medicine",
  "Gastroenterology",
  "General Practice",
  "General Surgery",
  "Geriatrics",
  "Gynecology",
  "Hematology",
  "Hepatology",
  "Infectious Disease",
  "Internal Medicine",
  "Neonatology",
  "Nephrology",
  "Neurology",
  "Neurosurgery",
  "Obstetrics & Gynecology",
  "Oncology",
  "Ophthalmology",
  "Oral & Maxillofacial Surgery",
  "Orthopedic Surgery",
  "Pediatrics",
  "Plastic Surgery",
  "Psychiatry",
  "Pulmonology",
  "Rheumatology",
  "Sports Medicine",
  "Urology",
  "Vascular Surgery",
  "Other",
] as const;

export const CLINIC_TYPES = [
  "general",
  "specialist",
  "dental",
  "maternity",
  "eye",
  "pediatric",
  "other",
] as const;

export const MARKETING_FEATURES = [
  {
    title: "Smart Appointment Booking",
    description: "Patients choose available dates and slots without endless calls.",
    icon: CalendarDays,
  },
  {
    title: "AI-Assisted Scheduling",
    description: "Offer the best three appointment times from live availability.",
    icon: Sparkles,
  },
  {
    title: "Patient Management",
    description: "Keep patient profiles, visits, notes, and history organized.",
    icon: Users,
  },
  {
    title: "Beautiful Landing Page",
    description: "Launch a professional clinic or doctor page instantly.",
    icon: MonitorSmartphone,
  },
  {
    title: "Analytics & Reports",
    description: "Track appointment trends, patient growth, and team workload.",
    icon: BarChart2,
  },
  {
    title: "Multi-Doctor Support",
    description: "Invite doctors, manage availability, and route bookings clearly.",
    icon: Stethoscope,
  },
] as const;

export const QUICK_ACTIONS = [
  { label: "Add New Patient", icon: Users },
  { label: "Schedule Appointment", icon: CalendarDays },
  { label: "Add Doctor", icon: Stethoscope },
  { label: "View Analytics", icon: LineChart },
] as const;

export const SERVICE_CHIPS = [
  "General Consultation",
  "Emergency Care",
  "Lab Tests",
  "Surgery",
  "Maternity",
  "Dental",
  "Eye Care",
  "Pediatrics",
  "Pharmacy",
  "Physiotherapy",
  "X-Ray/Imaging",
  "Other",
] as const;

export const PUBLIC_SERVICE_ICONS = [HeartPulse, Activity, FileText] as const;
