import mongoose from 'mongoose';

const DEFAULT_CLOSURE_MESSAGE =
  'Registrations are temporarily closed. Please check back later.';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'registration_control',
    },
    registrationOpen: {
      type: Boolean,
      default: false,
    },
    closureMessage: {
      type: String,
      trim: true,
      default: DEFAULT_CLOSURE_MESSAGE,
    },
    updatedBy: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
export { DEFAULT_CLOSURE_MESSAGE };
