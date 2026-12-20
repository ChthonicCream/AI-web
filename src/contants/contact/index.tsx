import { Clock, Sms, Location } from "iconsax-react";
import React from "react";

export const CONTACT = [
  {
    key: "support" as const,
    title: "Support",
    subTitle: "Mon–Sun · 08:00–22:00 ICT",
    icon: <Clock size="40" color="#FFB145" />,
  },
  {
    key: "email" as const,
    title: "Email",
    subTitle: "contact@ai-hub.ap.vn",
    icon: <Sms size="40" color="#FFB145" />,
  },
  {
    key: "location" as const,
    title: "Location",
    subTitle: "Hanoi, Vietnam",
    icon: <Location size="40" color="#FFB145" />,
  },
];
