import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  thumbnail: {
    type: String, 
    required: true,
  },
  video: {
    type: String, 
    required: true,
  },
}, {
  timestamps: true 
});

const Reel = mongoose.model('Reel', reelSchema);

export default Reel;
