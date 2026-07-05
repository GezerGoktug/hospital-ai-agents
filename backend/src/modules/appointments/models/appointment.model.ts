import mongoose from "mongoose"

const appointmentSchema = new mongoose.Schema({
    appointmentDate: {
        type: Date,
        required: true
    },
    appointmentData: {
        fullname: {
            firstName: {
                type: String,
                required: true
            },
            lastName: {
                type: String,
                required: true
            }
        },
        email: {
            type: String,
            required: true,
            match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Invalid email"],
        },
        phoneNumber: {
            type: String,
            required: true,
            match: [/^[0-9]{10}$/, "Phone number must be '999 999 99 99' format."],
        }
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