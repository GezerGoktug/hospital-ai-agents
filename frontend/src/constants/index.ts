import type { InfoRowType } from "@/types";
import { AtIcon, CalendarIcon, HospitalIcon, PhoneIcon, StethoscopeIcon, TextTIcon } from "@phosphor-icons/react";
import { addDays, addWeeks, format, startOfDay, startOfTomorrow } from "date-fns";

const FAQ_QUESTIONS = [
    "Where is the Oral and Dental Health department located in the hospital?",
    "What documents do I need to bring for my dental registration and when should I be there?",
    "What should I do if I have a severe toothache or bleeding during the weekend?",
    "Are advanced surgical procedures like dental implants or impacted wisdom tooth extractions performed at your hospital?",
    "I have a severe dental phobia. Do you offer dental treatments under general anesthesia or sedation?",
    "Does public insurance (SGK) cover all dental procedures and aesthetic treatments?",
    "Do you have a specialized unit for children's dental care, and up to what age do they treat?",
    "Are root canal treatments in your endodontics unit assisted by specialized microscopes?",
    "Which specific sub-unit should I visit for gum recession and tartar buildup treatments?",
    "What are the direct telephone extension numbers to reach the dental clinic?",
    "Where exactly is the Department of Ophthalmology located within the hospital building?",
    "Are eye dilation drops used during a comprehensive examination, and can I drive home afterwards?",
    "What should I do if I experience sudden vision loss or chemical eye exposure outside working hours?",
    "Does public insurance (SGK) fully cover laser eye surgeries like LASIK or premium intraocular lenses?",
    "Do you provide early diagnosis and laser therapy options (like SLT or ALT) for glaucoma?",
    "I am a diabetic patient. Do you offer advanced imaging and intravitreal injection therapies for retina diseases?",
    "Do you perform corrective surgeries for childhood strabismus, and is general anesthesia available for children?",
    "Is the hospital parking lot free for patients visiting the clinics, and how can I validate it?",
    "What is the exact full address of Metropol City Hospital for navigation purposes?",
    "Can I schedule an appointment for next Monday with an eye doctor right now?"
];


const TIME_OPTION_SETTINGS = { startTime: 9, endTime: 18 };

const CUSTOM_DATE_OPTIONS = [
    { value: "today", label: "Today", generator: () => startOfDay(new Date()) },
    { value: "tomorrow", label: "Tomorrow", generator: () => startOfTomorrow() },
    { value: "in_3_days", label: "In 3 Days", generator: () => addDays(startOfDay(new Date()), 3) },
    { value: "in_a_week", label: "In a week", generator: () => addWeeks(startOfDay(new Date()), 1) },
    { value: "in_2_week", label: "In 2 week", generator: () => addWeeks(startOfDay(new Date()), 2) }
];


const APPOINTMENT_PROGRESS_INFORMATIONS: InfoRowType[] = [
    {
        icon: HospitalIcon,
        label: "Department",
        value: (state) => state.appointmentDepartment || "Empty"
    },
    {
        icon: TextTIcon,
        label: "Full Name",
        value: (state) =>
            state.appointmentData?.fullname.firstName && state.appointmentData?.fullname.lastName
                ? `${state.appointmentData.fullname.firstName} ${state.appointmentData.fullname.lastName}`
                : "Empty"
    },
    {
        icon: AtIcon,
        label: "Email",
        value: (state) => state.appointmentData?.email || "Empty"
    },
    {
        icon: PhoneIcon,
        label: "Phone Number",
        value: (state) => state.appointmentData?.phoneNumber || "Empty"
    },
    {
        icon: StethoscopeIcon,
        label: "Appointment Doctor",
        isDoctorField: true,
        value: (state) => state.appointmentData?.appointmentDoctor || "Empty"
    },
    {
        icon: CalendarIcon,
        label: "Appointment Date",
        value: (state) => state.appointmentData?.appointmentDate
            ? format(new Date(state.appointmentData.appointmentDate), "dd MMMM yyyy HH:mm")
            : "Empty"
    }
];

export { FAQ_QUESTIONS, TIME_OPTION_SETTINGS, CUSTOM_DATE_OPTIONS, APPOINTMENT_PROGRESS_INFORMATIONS };