import mongoose from "mongoose"

const doctorSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    department: {
        type: String,
        enum: ["Dentist", "Eye"],
        required: true
    },
    sessionDuration: {
        type: Number,
        required: true
    },
    image: {
        type: String
    },
    jobTitle: {
        type: String,
        required: true
    }
})

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;