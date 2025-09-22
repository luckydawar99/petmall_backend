import mongoose from 'mongoose';

const rejectedPartnerSchema = new mongoose.Schema({
  partnerData: {
    type: Object,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  rejectedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('RejectedPartner', rejectedPartnerSchema);
