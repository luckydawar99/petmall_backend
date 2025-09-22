import mongoose from 'mongoose';

const unitSchema = new mongoose.Schema(
  {
   name: { type: String, required: true, unique: true },
  shortName: { type: String, required: true, unique: true },
    status: { type: Boolean, default: true },
    orderIndex: { type: Number, default: 0 }
  },
  { timestamps: true }
);


export default mongoose.model('Unit', unitSchema);
