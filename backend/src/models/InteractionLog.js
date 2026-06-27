import mongoose from 'mongoose';

const interactionLogSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // ✅ ADD
  clientId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  type:            { type: String, enum: ['email', 'call', 'meeting', 'note'], required: true },
  direction:       { type: String, enum: ['inbound', 'outbound'] },
  content:         { type: String, required: true },
  sentiment:       { type: String, enum: ['positive', 'neutral', 'risk'], default: 'neutral' },
  sentimentReason: { type: String },
  loggedAt:        { type: Date, default: Date.now },
}, { timestamps: true });

// ✅ Prevent OverwriteModelError
export default mongoose.models.InteractionLog || mongoose.model('InteractionLog', interactionLogSchema);