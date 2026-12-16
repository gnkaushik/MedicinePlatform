import { House, MessageSquareText, Microscope, UserRound } from "lucide-react";

export const publicNavigation = [
  { href: "/", label: "Home", icon: House, exact: true },
  { href: "/lab-tests", label: "Lab tests", icon: Microscope, exact: false }
];

export const workspaceNavigation = [
  { href: "/app", label: "Home", icon: House, exact: true },
  { href: "/app/account", label: "Account", icon: UserRound, exact: false }
];

export const applicationNavigation = [
  workspaceNavigation[0],
  publicNavigation[1],
  workspaceNavigation[1]
];

export const raiseRequestNavigation = {
  href: "/app/raise-a-request",
  label: "Raise A Request",
  icon: MessageSquareText,
  exact: false
};
