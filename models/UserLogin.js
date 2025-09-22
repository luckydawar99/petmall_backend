import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  otp: { type: String },
  isVerified: { type: Boolean, default: false },
  name: String,
  email: String,
  age: Number,

  location: {
    type: {
      type: String,
      enum: ["Point"], 
      default: "Point",
    },
    coordinates: {
      type: [Number], 
      default: [0, 0],
    },
  },
});

UserSchema.index({ location: "2dsphere" });

const UserLogin = mongoose.model("UserLogin", UserSchema);
export default UserLogin;


// import mongoose from "mongoose";

// const UserSchema = new mongoose.Schema({
//   phone: { type: String, required: true, unique: true },
//   otp: { type: String },
//   isVerified: { type: Boolean, default: false },
//   name: String,
//   email: String,
//   age: Number,
// });

// const UserLogin = mongoose.model("UserLogin", UserSchema);
// export default UserLogin;
