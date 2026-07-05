import createBaseRepository from "../../../shared/utils/baseRepository";
import Doctor from "../models/doctor.model";


const DoctorRepository = {
    ...createBaseRepository(Doctor),

    findByEmail(email: string) {
        return Doctor.findOne({ email });
    },

    findByDepartment(department: "Dentist" | "Eye") {
        return Doctor.find({ department });
    },

    findByPhoneNumber(phoneNumber: string) {
        return Doctor.findOne({ phoneNumber });
    }
};

export default DoctorRepository;