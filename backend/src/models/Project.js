import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const projectSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // ✅ ADD
  clientId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  title:        { type: String, required: true },
  description:  { type: String },
  budget:       { type: Number },
  currency:     { type: String, default: 'USD' },
  status:       { type: String, enum: ['lead', 'active', 'completed', 'paused'], default: 'lead' },
  startDate:    { type: Date },
  endDate:      { type: Date },
  deliverables: [String],
}, { timestamps: true });

projectSchema.plugin(mongoosePaginate); // ✅ ADD for pagination
export default mongoose.model('Project', projectSchema);