import mongoose from "mongoose"

const appointmentSchema = new mongoose.Schema({
    appointmentDate: {
        type: Date,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    department: {
        type: String,
        enum: ["Dentist", "Eye"],
        required: true
    },
    doctor: {
        type: mongoose.Schema.ObjectId,
        ref: "Doctor"
    },
    createdAt: {
        type: Date,
        required: true,
        default: Date.now
    }
})

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;