"use client";

import { BookingForm, type PublicServiceItem } from "@/components/public/BookingForm";

export type { PublicServiceItem };

export function PublicBookingForm({
  doctorId,
  doctorSlug,
  doctorDisplayName,
  doctorPhone,
  appointmentDuration,
  serviceItems,
  legacyServiceLabels,
}: {
  doctorId: string;
  doctorSlug: string;
  doctorDisplayName: string;
  doctorPhone?: string;
  appointmentDuration: number;
  serviceItems: PublicServiceItem[];
  legacyServiceLabels: string[];
}) {
  return (
    <BookingForm
      doctorId={doctorId}
      doctorSlug={doctorSlug}
      doctorDisplayName={doctorDisplayName}
      doctorPhone={doctorPhone}
      appointmentDuration={appointmentDuration}
      serviceItems={serviceItems}
      legacyServiceLabels={legacyServiceLabels}
    />
  );
}
