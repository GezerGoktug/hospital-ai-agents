import { tool } from "langchain"
import Doctor from "../../models/doctor.model";

const dentistAvailableDoctorsTool = tool(
    async () => {
        console.log("doctor tool");
        
        const doctors = await Doctor.find({ department: "Dentist" });

        console.log("doctor ",doctors);
        
        return JSON.stringify(doctors);
    },
    {
        name: "dentist_available_doctor",
        description: "Get available doctor for dentist department",
    }
);

export default dentistAvailableDoctorsTool;