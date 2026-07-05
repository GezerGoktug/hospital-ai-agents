import createBaseRepository from "../../../shared/utils/baseRepository";
import Appointment from "../models/appointment.model";

const AppointmentRepository = {
  ...createBaseRepository(Appointment),

  findByDoctorId(doctorId: string) {
    return Appointment.find({ doctor: doctorId });
  },

  findByDepartment(department: "Eye" | "Dentist") {
    return Appointment.find({ department });
  },
};

export default AppointmentRepository;