import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const clientSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // ✅ ADD THIS
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, lowercase: true },  // ✅ remove unique:true (explained below)
  company:   { type: String, trim: true },
  phone:     { type: String },
  status:    { type: String, enum: ['active', 'inactive', 'at-risk'], default: 'active' },
  riskScore: { type: Number, default: 0, min: 0, max: 100 },
  tags:      [String],
  notes:     { type: String },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

// ✅ Compound unique index — same email allowed for different users, but not same user
clientSchema.index({ userId: 1, email: 1 }, { unique: true });

clientSchema.plugin(mongoosePaginate);
export default mongoose.model('Client', clientSchema);