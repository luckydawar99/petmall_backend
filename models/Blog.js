import mongoose from 'mongoose';


const blogSchema = new mongoose.Schema({
  title: String,
  category: String,
  tags: [String],
  description: String,
  blogImage: String,
  status: { type: Boolean, default: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      name: String,
      comment: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  shares: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Blog', blogSchema);
