import {
  Bookmark,
  Compass,
  HeartHandshake,
  MapPinned,
  MessageCircleMore,
  SearchCheck,
  ShieldCheck,
  Star,
  type LucideIcon,
} from "lucide-react";

export type MarketingFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export const marketingFeatures: MarketingFeature[] = [
  {
    icon: ShieldCheck,
    title: "Verified hosts",
    description:
      "Identity signals and thoughtful profiles help every connection begin with confidence.",
  },
  {
    icon: MessageCircleMore,
    title: "Secure messaging",
    description:
      "Get to know one another and agree on expectations before sharing a stay.",
  },
  {
    icon: Compass,
    title: "Local experiences",
    description:
      "See a place through everyday rituals, neighborhood stories, and local knowledge.",
  },
  {
    icon: HeartHandshake,
    title: "Trusted community",
    description:
      "Clear standards and human support keep generosity at the heart of Atithi.",
  },
  {
    icon: SearchCheck,
    title: "Safe stay requests",
    description:
      "Structured requests make dates, guests, and intentions clear from the start.",
  },
  {
    icon: Star,
    title: "Honest reviews",
    description:
      "Two-way feedback rewards kindness, reliability, and respectful communication.",
  },
  {
    icon: Bookmark,
    title: "Wishlists",
    description:
      "Save inspiring hosts and places while shaping your next meaningful journey.",
  },
  {
    icon: MapPinned,
    title: "Nearby hosts",
    description:
      "Discover welcoming communities around the places you hope to explore.",
  },
];

export const testimonials = [
  {
    initials: "AR",
    name: "Amara Reed",
    country: "New Zealand",
    quote:
      "I arrived nervous and left with a second family. The best moments were the ordinary ones—tea, stories, and a walk through the neighborhood.",
  },
  {
    initials: "LT",
    name: "Luca Tan",
    country: "Singapore",
    quote:
      "Atithi made slowing down feel natural. My host helped me understand the place instead of simply passing through it.",
  },
  {
    initials: "SN",
    name: "Sofia Navarro",
    country: "Spain",
    quote:
      "The clear profiles and conversations made the experience feel safe before I ever packed my bag.",
  },
  {
    initials: "BK",
    name: "Bikram Karki",
    country: "Nepal",
    quote:
      "Hosting reminded me how interesting home can be when you share it with someone seeing it for the first time.",
  },
];

export const faqs = [
  {
    question: "Is Atithi free?",
    answer:
      "Atithi is designed around non-commercial hospitality exchange. Final membership and optional service policies will be published before the platform opens broadly.",
  },
  {
    question: "How does hosting work?",
    answer:
      "Hosts describe their home, availability, and boundaries. Travelers send a thoughtful request, and hosts remain free to accept or decline every stay.",
  },
  {
    question: "How does verification work?",
    answer:
      "Atithi combines verified contact details, identity signals, complete profiles, and community history to help members make informed decisions.",
  },
  {
    question: "How does Atithi support safety?",
    answer:
      "Safety begins before a stay: communicate on-platform, review profiles carefully, share plans with someone you trust, and use reporting tools whenever something feels wrong.",
  },
  {
    question: "How do reviews work?",
    answer:
      "After an eligible stay, travelers and hosts can share honest, respectful feedback that helps the wider community build trust.",
  },
  {
    question: "How is my privacy protected?",
    answer:
      "Private contact and exact location details are never intended for public display. Members control what they share, and sensitive data is handled according to our privacy policy.",
  },
];
