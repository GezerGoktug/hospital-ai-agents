import { tool } from "langchain"
import { getDepartmentByInputDepartmentName } from "../../../utils";
import { DepartmentType } from "../../../types";
import { doctorRepository } from "../../../../doctor";

const availableDoctorsByDepartmentTool = tool(
    async (input: { department: DepartmentType }) => {

        const doctors = await doctorRepository
            .findByDepartment(getDepartmentByInputDepartmentName(input.department) as ("Eye" | "Dentist"))
            .select("firstName lastName jobTitle image sessionDuration");

        return JSON.stringify(doctors);
    },
    {
        name: "available_doctors_by_department",
        description: "Get available doctor for department",
        schema: {
            type: "object",
            properties: {
                department: { type: "string", enum: ["DENTIST", "EYE"] }
            },
            required: ["department"],
        }
    }
);

export default availableDoctorsByDepartmentTool;