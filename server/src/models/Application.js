import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      minlength: [2, 'Company name must contain at least 2 characters.'],
      maxlength: [80, 'Company name cannot exceed 80 characters.'],
    },
    role: {
      type: String,
      required: [true, 'Job title is required.'],
      trim: true,
      minlength: [2, 'Job title must contain at least 2 characters.'],
      maxlength: [100, 'Job title cannot exceed 100 characters.'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters.'],
      default: 'Not specified',
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Internship', 'Part-time', 'Contract'],
      default: 'Full-time',
    },
    status: {
      type: String,
      enum: ['Applied', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      required: [true, 'Application date is required.'],
      default: Date.now,
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL cannot exceed 500 characters.'],
      default: '',
      validate: {
        validator(value) {
          if (!value) return true;
          try {
            const url = new URL(value);
            return ['http:', 'https:'].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: 'Job URL must be a valid http or https URL.',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2,000 characters.'],
      default: '',
    },
  },
  { timestamps: true }
);

applicationSchema.index({ appliedDate: -1, createdAt: -1 });
applicationSchema.index({ company: 1, role: 1 });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
