import { model, models, Schema, Types, type InferSchemaType } from "mongoose";
import { CLINIC_TYPES } from "@/lib/constants";

const workingHourSchema = new Schema(
  {
    day: { type: String, required: true },
    openTime: { type: String, required: true },
    closeTime: { type: String, required: true },
    isClosed: { type: Boolean, default: false },
  },
  { _id: false },
);

const clinicSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    address: {
      street: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      lga: String,
    },
    type: { type: String, enum: CLINIC_TYPES, default: "general" },
    description: String,
    logo: String,
    coverImage: String,
    gallery: [{ type: String }],
    services: [{ type: String }],
    workingHours: [workingHourSchema],
    socialLinks: {
      facebook: String,
      instagram: String,
      twitter: String,
      website: String,
    },
    isProfileComplete: { type: Boolean, default: false },
    onboardingAnswers: { type: Schema.Types.Mixed, default: {} },
    subscriptionPlan: { type: String, default: "trial" },
    subscriptionStatus: { type: String, default: "trial" },
    selectedPlanKey: String,
    trialStartDate: Date,
    trialEndDate: Date,
    subscriptionExpiry: Date,
    paystackCustomerId: String,
    paystackSubscriptionId: String,
    isVerified: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false },
    landingPageSettings: { type: Schema.Types.Mixed, default: {} },
    notificationPreferences: {
      emailBooking: { type: Boolean, default: true },
      emailCancellation: { type: Boolean, default: true },
      emailReminder: { type: Boolean, default: true },
      smsBooking: { type: Boolean, default: false },
      smsReminder: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

export type ClinicDocument = InferSchemaType<typeof clinicSchema>;

export const Clinic = models.Clinic || model("Clinic", clinicSchema);
