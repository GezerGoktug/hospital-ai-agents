import { tool } from "langchain"
import mongoose from "mongoose";
import { appointmentRepository } from "../../../../appointments";

// alakasız doctor seçtikten sonra saat ayarlıyor filan kesinlikle istemeli
// saat kullanıcı tarafından kesinlikle belirtilmeli 
//

interface ICheckAvailabilityAppointmentToolToolInput {
    appointmentDate: Date,
    appointmentDoctorId: string,
}

const checkAvailabilityAppointmentTool = tool(
    async (input) => {
        const { appointmentDate, appointmentDoctorId } = input as ICheckAvailabilityAppointmentToolToolInput;

        const isExistAppointment = await appointmentRepository.findOne({
            appointmentDate,
            doctor: new mongoose.Types.ObjectId(appointmentDoctorId)
        })

        if (isExistAppointment) {
            return {
                message: "There is an appointment with the doctor on the specified date. Please choose a different date.",
                isError: true
            }
        }

        return {
            message: "There are no conflicting appointments on this date. You can easily make an appointment on this date.",
            isError: false
        }

    },
    {
        name: "check_availability_doctor",
        description: "Check appointment date suitable for doctor time",
        schema: {
            type: "object",
            properties: {
                appointmentDate: {
                    type: "string"
                },
                appointmentDoctorId: {
                    type: "string"
                }
            },
            required: ["appointmentDate", "appointmentDoctorId"],
        }
    }
)

export default checkAvailabilityAppointmentTool;