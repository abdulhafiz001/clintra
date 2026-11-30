import { model, models, Schema, Types, type InferSchemaType } from "mongoose";

const qualificationSchema = new Schema(
  {
    degree: String,
    institution: String,
    year: Number,
  },
  { _id: false },
);

const availabilitySchema = new Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    slots: [
      {
        startTime: String,
        endTime: String,
        isBooked: { type: Boolean, default: false },
      },
    ],
    isAvailable: { type: Boolean, default: true },
  },
  { _id: false },
);

const doctorSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    clinicId: { type: Types.ObjectId, ref: "Clinic", default: null },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    specialty: { type: String, required: true },
    subspecialties: [{ type: String }],
    bio: String,
    qualifications: [qualificationSchema],
    experience: { type: Number, default: 0 },
    photo: String,
    languages: [{ type: String }],
    consultationFee: { type: Number, default: 0 },
    availability: [availabilitySchema],
    appointmentDuration: { type: Number, default: 30 },
    services: [{ type: String }],
    isActive: { type: Boolean, default: true },
    isProfileComplete: { type: Boolean, default: false },
    isSolo: { type: Boolean, default: false },
    address: {
      street: String,
      city: String,
      state: String,
    },
    clinicName: String,
    subscriptionPlan: { type: String, default: "trial" },
    subscriptionStatus: { type: String, default: "trial" },
    selectedPlanKey: String,
    trialStartDate: Date,
    trialEndDate: Date,
    subscriptionExpiry: Date,
    paystackCustomerId: String,
    paystackSubscriptionId: String,
    onboardingAnswers: { type: Schema.Types.Mixed, default: {} },
    landingPageSettings: { type: Schema.Types.Mixed, default: {} },
    blockedDates: [
      {
        date: { type: Date, required: true },
        reason: { type: String, default: "" },
      },
    ],
    notificationPreferences: {
      emailBooking: { type: Boolean, default: true },
      emailCancellation: { type: Boolean, default: true },
      emailReminder: { type: Boolean, default: true },
      smsBooking: { type: Boolean, default: false },
      smsReminder: { type: Boolean, default: false },
    },
    aiPersona: {
      tone: { type: String, enum: ["professional", "friendly", "casual"], default: "professional" },
      practiceDescription: { type: String, default: "" },
      faqs: [
        {
          question: { type: String, required: true },
          answer: { type: String, required: true },
        },
      ],
    },
  },
  { timestamps: true },
);

export type DoctorDocument = InferSchemaType<typeof doctorSchema>;

export const Doctor = models.Doctor || model("Doctor", doctorSchema);
