import type { EducationEntry } from "../types/portfolio";

export const EDUCATION: EducationEntry[] = [
  {
    id: "uom-bsc-it",
    institution: "University of Moratuwa",
    degree: "B.Sc. (Hons) in Information Technology",
    period: "2023 — Present",
    location: "Moratuwa, Sri Lanka",
    highlights: [
      "Faculty of Information Technology (Intake 2023)",
      "Current GPA: 3.12 / 4.00",
      "Completed Semesters 1–5 spanning software engineering, enterprise systems, networking, AI, and mobile development",
    ],
    modulesByGroup: [
      {
        group: "Software & Enterprise Engineering",
        modules: [
          { code: "IN1101", name: "Programming Fundamentals" },
          { code: "IN2101", name: "Object Oriented Programming" },
          { code: "IN2201", name: "Software Engineering" },
          { code: "IN2211", name: "Object-Oriented Analysis and Design" },
          { code: "IN2901", name: "Software Development Project" },
          { code: "IN3101", name: "Enterprise Application Development" },
          { code: "IN1621", name: "Web Technologies" },
          { code: "IN3210", name: "Mobile Applications Development" },
        ],
      },
      {
        group: "Systems, Networking & Data",
        modules: [
          { code: "IN1111", name: "Data Structures and Algorithms I" },
          { code: "IN2111", name: "Data Structures and Algorithms II" },
          { code: "IN1401", name: "Fundamentals of Databases" },
          { code: "IN2401", name: "Database Management Systems" },
          { code: "IN2311", name: "Operating System" },
          { code: "IN2321", name: "Computer Architecture" },
          { code: "IN1501", name: "Data Communication" },
          { code: "IN2511", name: "Computer Networks" },
          { code: "IN3111", name: "Network Programming" },
          { code: "IN3510", name: "Wireless Communication & Mobile Networks" },
        ],
      },
      {
        group: "AI, Theory & Foundations",
        modules: [
          { code: "CM3311", name: "Artificial Intelligence" },
          { code: "CM3211", name: "Automata Theory" },
          { code: "CM1131", name: "Elements of Probability and Statistics" },
          { code: "CM2111", name: "Statistical Inference" },
          { code: "IN3700", name: "Human Computer Interaction" },
          { code: "IN3610", name: "Management Information Systems" },
        ],
      },
    ],
    academicProjectSlugs: [
      "swiftdrop",
      "quizbattle-2",
      "scoreline",
      "serani-ai",
    ],
  },
  {
    id: "atchuvely-al",
    institution: "Atchuvely Central College",
    degree: "G.C.E. Advanced Level Examination (Physical Science)",
    period: "2019 — 2022",
    location: "Jaffna, Sri Lanka",
    highlights: [
      "Combined Mathematics: A · Physics: B · Chemistry: B",
      "Z-Score: 1.7741",
    ],
    academicProjectSlugs: [],
  },
];
