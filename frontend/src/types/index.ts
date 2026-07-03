export type DoctorType = {
    _id: string,
    firstName: string,
    lastName: string,
    jobTitle: string,
    image: string,
    sessionDuration: number,
}

export type MessageType = {
    type: "ai" | "human"
    content: string,
    createdAt: Date
}

export type ScheduleAppointmentType = {
    doctor: Pick<DoctorType, "firstName" | "lastName" | "_id">
    duration: number,
    appointmentDate: Date,
    _id: string
}