import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Admin name is required'],
      trim: true,
    },
    userId: {
      type: String,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 14,
    },
    // 'super_admin' can manage all events; 'coordinator' restricted to assigned events
    role: {
      type: String,
      enum: ['super_admin', 'coordinator'],
      default: 'coordinator',
    },
    // Array of event codes this admin can manage (only used for coordinators)
    assignedEvents: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: Date,
    sessionHash: { type: String, select: false },
    lastOtpStep: { type: Number, select: false },
  },
  { timestamps: true }
);

// Hash password before save
adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
adminSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Never return password in JSON
adminSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.sessionHash;
  delete obj.lastOtpStep;
  return obj;
};

export const Admin = mongoose.model('Admin', adminSchema);
