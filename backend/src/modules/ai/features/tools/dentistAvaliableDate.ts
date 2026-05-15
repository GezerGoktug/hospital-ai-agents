import { tool } from "langchain"
import Appointment from "../../models/appointment.model";
import mongoose from "mongoose";

interface IDentistAvailableDateToolInput {
    doctorId: string
}

const dentistFullAppointmentDatesByDoctorTool = tool(
    async (input) => {
        console.log("doctor date tool");

        const { doctorId } = input as IDentistAvailableDateToolInput;

        const availableAppointments = await Appointment.find({
            doctor: new mongoose.Types.ObjectId(doctorId),
            appointmentDate: { $lt: new Date() }
        }).populate("doctor")

        return JSON.stringify(availableAppointments);
    },
    {
        name: "dentist_full_appointment_dates_doctor",
        description: "Get full dates of doctors for appointment at dentist department",
        schema: {
            type: "object",
            properties: {
                doctorId: { type: "string" }
            },
            required: ["doctorId"],
        }
    }
)

export default dentistFullAppointmentDatesByDoctorTool;