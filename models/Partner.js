import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    phone: { type: String, unique: true },
    password: String,
    gender: String,
    idProof: String,
    profilePicture: String,
    otp: { type: String },
    roles: [String], 

    doctor: {
      doctorProfessional: {
        docSpecialization: String,
        docYearsOfExpience: String,
        docMedicalRegistraction: String,
        docRegistrationNumber: String,
        docMedicalCouncil: String,
        docRegistractionYear: String,
        docLicenseNumber: String,
        docDegree: String,
      },
      doctorClinic: {
        clinicName: String,
        clinicAddress: String,
        consultationFee: Number,
        availableDays: [String],
        videoConsultationFee: Number,
        timings: {
          start: String,
          end: String,
        },
        location: {
          doctorClinicLatitude: Number,
          doctorClinicLongitude: Number,
        },
      },
      doctorVerification: {
        docDegree: String,
        docMedicalRegistractionProof: String,
        docExperienceCertificate: String,
        additionalDocuments: [String],
      },
      doctorServices: {
        services: [String],
      },
    },

    vendor: {
      business: {
        storeType: String,
        gstNumber: String,
        registrationNumber: String,
      },
      store: {
        storeName: String,
        storeAddress: String,
        website: String,
        categories: [String],
        storeBanner: [String],
        storeLogo: String,
        storeImages: [String],
        storeDescription: String,
        location: {
          latitude: Number,
          longitude: Number,
        },
      },
      vendorVerification: {
        registractionDocument: [String],
        additionalDocuments: [String],
      },
    },

    veterinary: {
      veterinaryProfessional: {
        vetRegistrationNumber: String,
        registrationYear: Number,
        university: String,
        vetDegreeName: String,
        experience: Number,
        vetMedicalCouncil: String,
        vetSpecialization: String,
        gstNumber: String,
      },
      veterinaryClinic: {
        clinicName: String,
        clinicAddress: String,
        operatingHours: String,
        availableDays: [String],
        vetConsultationFee: Number,
        vetVideoConsultationFee: Number,
        location: {
          latitude: Number,
          longitude: Number,
        },
      },
      veterinaryVerification: {
        vetDegree: String,
        vetRegistractionDocument: [String],
        additionalDocuments: [String],
      },
    },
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
    isApproved: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    isRejected: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true, 
  }
);

export default mongoose.model("Partner", userSchema);
