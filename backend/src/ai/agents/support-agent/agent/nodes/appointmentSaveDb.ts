import { GraphStateType } from "../workflow";
import { ZodError } from "zod"
import { getDepartmentByInputDepartmentName } from "../../../../shared/utils";
import { doctorRepository } from "../../../../../modules/doctor";
import { appointmentRepository } from "../../../../../modules/appointments";
import { fromZonedTime } from 'date-fns-tz';
import { appointmentSchema } from "../../schemas";

class AppointmentSaveDb {
    public static async callNode(state: GraphStateType) {
        try {
            if (!state.appointmentInfos) {
                return {
                    message: "When your appointment to save database, a error occurred because of didn't find any appointment info data in state.",
                };
            }

            const appointmentDoctor = await doctorRepository.findById(state.appointmentInfos?.appointmentData.appointmentDoctor).select("sessionDuration");

            const validatedData = appointmentSchema.parse({
                appointmentDate: fromZonedTime(state.appointmentInfos.appointmentData.appointmentDate, 'Europe/Istanbul'),
                appointmentData: {
                    email: state.appointmentInfos?.appointmentData.email,
                    phoneNumber: state.appointmentInfos?.appointmentData.phoneNumber,
                    fullname: state.appointmentInfos?.appointmentData.fullname
                },
                doctor: state.appointmentInfos?.appointmentData.appointmentDoctor,
                department: getDepartmentByInputDepartmentName(state.appointmentInfos?.appointmentDepartment),
                duration: Number(appointmentDoctor?.sessionDuration)
            })

            await appointmentRepository.create(validatedData)

            return {
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isSaveDbError: false,
                }
            };
        } catch (error) {
            console.log("Error occurred when save db: ", error)
            if (error instanceof ZodError) {
                return {
                    appointmentInfos: {
                        ...state.appointmentInfos,
                        isSaveDbError: true,
                        validationErrors: error.flatten().fieldErrors,
                    }
                };
            }
            return {
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isSaveDbError: true,
                }
            };
        }
    }
}

export default AppointmentSaveDb;