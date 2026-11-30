import type { PublicServiceItem } from "@/components/booking/PublicBookingForm";

export type ClinicBookingDoctor = {
  id: string;
  firstName: string;
  lastName: string;
  photo?: string;
  specialty: string;
  phone?: string;
  appointmentDuration: number;
  serviceItems: PublicServiceItem[];
  legacyServiceLabels: string[];
};
