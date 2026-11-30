import { model, models, Schema, type InferSchemaType } from "mongoose";

export const userRoles = ["clinic_admin", "solo_doctor", "clinic_doctor", "super_admin"] as const;

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: userRoles, required: true },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String },
    emailVerificationExpiry: { type: Date },
    passwordResetToken: { type: String },
    passwordResetExpiry: { type: Date },
    /** Invited accounts must set a password before they can sign in. */
    mustChangePassword: { type: Boolean, default: false },
    passwordSetupToken: { type: String },
    passwordSetupExpiry: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type UserDocument = InferSchemaType<typeof userSchema>;

export const User = models.User || model("User", userSchema);
