import mongoose from 'mongoose';
import Application from '../models/Application.js';
import asyncHandler from '../utils/asyncHandler.js';

const allowedStatuses = ['Applied', 'Interview', 'Offer', 'Rejected'];
const writableFields = ['company', 'role', 'location', 'jobType', 'status', 'appliedDate', 'jobUrl', 'notes'];

function pickWritableFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {};
  return Object.fromEntries(
    Object.entries(body).filter(([key]) => writableFields.includes(key))
  );
}

export const getApplications = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status && status !== 'All') {
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Unsupported application status.' });
    }
    filter.status = status;
  }

  if (search?.trim()) {
    const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { company: { $regex: safeSearch, $options: 'i' } },
      { role: { $regex: safeSearch, $options: 'i' } },
      { location: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const applications = await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 });
  res.json({ count: applications.length, applications });
});

export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create(pickWritableFields(req.body));
  res.status(201).json({ message: 'Application created successfully.', application });
});

export const updateApplication = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application ID.' });
  }

  const updates = pickWritableFields(req.body);
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Provide at least one supported field to update.' });
  }

  const application = await Application.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
    omitUndefined: true,
  });

  if (!application) {
    return res.status(404).json({ message: 'Application not found.' });
  }

  res.json({ message: 'Application updated successfully.', application });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application ID.' });
  }

  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) {
    return res.status(404).json({ message: 'Application not found.' });
  }

  res.json({ message: 'Application deleted successfully.', id: application.id });
});
