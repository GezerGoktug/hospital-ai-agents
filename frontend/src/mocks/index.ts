import type { MessageType, ScheduleAppointmentType } from "@/types";

const doctors = [
    {
        _id: '1',
        firstName: 'James',
        lastName: 'Wilson',
        email: 'james@gmail.com',
        phoneNumber: '+1-555-010-2345',
        department: 'Dentist',
        sessionDuration: 30,
        image: 'https://randomuser.me/api/portraits/men/32.jpg',
        jobTitle: 'Senior Orthodontist',

    },
    {
        _id: "2",
        firstName: 'Sarah',
        lastName: 'Parker',
        email: 'sarah@gmail.com',
        phoneNumber: '+1-555-012-9876',
        department: 'Eye',
        sessionDuration: 30,
        image: 'https://randomuser.me/api/portraits/women/44.jpg',
        jobTitle: 'Ophthalmologist',
        __v: 0
    },
    {
        _id: "3",
        firstName: 'Michael',
        lastName: 'Chen',
        email: 'm.chen@medicalcenter.com',
        phoneNumber: '+1-555-015-4321',
        department: 'Dentist',
        sessionDuration: 30,
        image: 'https://randomuser.me/api/portraits/men/45.jpg',
        jobTitle: 'Oral Surgeon',
        __v: 0
    },
    {
        _id: "4",
        firstName: 'Emily',
        lastName: 'Davis',
        email: 'emily.davis@medicalcenter.com',
        phoneNumber: '+1-555-019-1122',
        department: 'Eye',
        sessionDuration: 30,
        image: 'https://randomuser.me/api/portraits/women/68.jpg',
        jobTitle: 'Optometrist',
    },
]

const messages: MessageType[] = [
    {
        type: "ai",
        content: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Harum, unde! Tempore consequuntur doloremque praesentium iure vel dolorem, quae ea suscipit pariatur ratione quos ut quam, voluptate molestias reprehenderit minus atque.",
        createdAt: new Date("3.07.2026 12:00")
    },
    {
        type: "human",
        content: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Harum, unde! Tempore consequuntur doloremque praesentium iure vel dolorem, quae ea suscipit pariatur ratione quos ut quam, voluptate molestias reprehenderit minus atque.",
        createdAt: new Date("3.07.2026 12:00")
    },
    {
        type: "ai",
        content: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Harum, unde! Tempore consequuntur doloremque praesentium iure vel dolorem, quae ea suscipit pariatur ratione quos ut quam, voluptate molestias reprehenderit minus atque.",
        createdAt: new Date("3.07.2026 12:00")
    },
    {
        type: "human",
        content: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Harum, unde! Tempore consequuntur doloremque praesentium iure vel dolorem, quae ea suscipit pariatur ratione quos ut quam, voluptate molestias reprehenderit minus atque.",
        createdAt: new Date("3.07.2026 12:00")
    },
    {
        type: "ai",
        content: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Harum, unde! Tempore consequuntur doloremque praesentium iure vel dolorem, quae ea suscipit pariatur ratione quos ut quam, voluptate molestias reprehenderit minus atque.",
        createdAt: new Date("3.07.2026 12:00")
    },
]

const scheduledAppointments: ScheduleAppointmentType[] = [
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "1"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 13:00"),
        _id: "244545435"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "2"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:00"),
        _id: "11111"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "3"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:30"),
        _id: "344444"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "1"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 13:00"),
        _id: "244545435"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "2"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:00"),
        _id: "11111"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "3"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:30"),
        _id: "344444"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "1"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 13:00"),
        _id: "244545435"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "2"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:00"),
        _id: "11111"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "3"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:30"),
        _id: "344444"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "1"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 13:00"),
        _id: "244545435"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "2"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:00"),
        _id: "11111"
    },
    {
        doctor: {
            firstName: "James",
            lastName: "Wilson",
            _id: "3"
        },
        duration: 30,
        appointmentDate: new Date("07.03.2026 14:30"),
        _id: "344444"
    },
]

export { scheduledAppointments, doctors, messages }