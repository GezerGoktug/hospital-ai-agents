import type { Modify } from "./common.types"
import type { Icon } from "@phosphor-icons/react"

export type DoctorType = {
    _id: string,
    firstName: string,
    lastName: string,
    jobTitle: string,
    image: string,
    sessionDuration: number,
}

export type MessageType = {
    type: "ai" | "human" | "system"
    content: string,
    isNewMessageAtRecent?: boolean
    createdAt: Date
}

// probably this will remove
export type ScheduleAppointmentType = {
    doctor: Pick<DoctorType, "firstName" | "lastName" | "_id">
    duration: number,
    appointmentDate: Date,
    _id: string
}


export type DepartmentType = "DENTAL" | "EYE";
export type IntentType = "APPOINTMENT" | "GENERAL_INFO";

export interface IAppointmentData {
    fullname: {
        firstName: string | null;
        lastName: string | null;
    };
    email: string | null;
    phoneNumber: string | null;
    appointmentDoctor: string | null;
    sessionDuration: number | null;
    appointmentDate: string | null;
}


export interface IAppointmentInfos {
    isAppointmentProgress?: boolean;
    isAppointmentProgressFinished?: boolean;
    isConfirmationSave?: boolean;
    isQuitProgress?: boolean;
    isSaveDbError?: boolean;
    attempt?: number;
    appointmentDepartment?: DepartmentType | string;
    wantToField?: string | null;
    availableDoctorOptions?: DoctorType[];
    appointmentData?: IAppointmentData;
}

export interface IChatMessage extends IAppointmentInfos {
    type: "human" | "ai" | "system";
    message: string;
    createdAt: string;
    stream_id?: string;
    userIntent?: IntentType | null;
    department?: DepartmentType | null;
    isNewMessageAtRecent?: boolean
}

export type ExtendedAppointmentDataType = Modify<IAppointmentData, {
    appointmentDoctor: Omit<DoctorType, "sessionDuration">;
}>;

export type AppointmentProgressStateType = Modify<IAppointmentInfos, {
    appointmentData: ExtendedAppointmentDataType;
}>;

export type InfoRowType = {
    icon: Icon;
    label: string;
    isDoctorField?: boolean;
    value: (state: AppointmentProgressStateType) => string | Omit<DoctorType, "sessionDuration">;
};