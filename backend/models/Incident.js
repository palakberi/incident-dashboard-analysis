import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'investigating', 'identified', 'monitoring', 'resolved'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  serviceName: {
    type: String,
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date
  },
  impact: {
    type: String,
    enum: ['minor', 'major', 'outage'],
    default: 'minor'
  },
  // For analytics calculations
  mttr: {
    type: Number, // Mean Time To Recovery in minutes
    default: null
  },
  tags: [{
    type: String,
    trim: true
  }],
  publicVisible: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Calculate MTTR when incident is resolved
incidentSchema.pre('save', function(next) {
  if (this.status === 'resolved' && this.resolvedAt && !this.mttr) {
    const startTime = this.startedAt.getTime();
    const resolveTime = this.resolvedAt.getTime();
    this.mttr = Math.round((resolveTime - startTime) / (1000 * 60)); // in minutes
  }
  next();
});

// Index for analytics queries
incidentSchema.index({ serviceId: 1, createdAt: -1 });
incidentSchema.index({ status: 1 });
incidentSchema.index({ priority: 1 });

export default mongoose.model('Incident', incidentSchema);
