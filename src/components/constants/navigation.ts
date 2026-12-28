import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Gift,
  Users,
  ClipboardList,
  Image,
  Settings,
  User,
  Activity,
  FileText,
  LifeBuoy,
  Truck,
  Globe,
  ChartNoAxesCombined,
  Megaphone,
  Clock,
  Banknote,
} from "lucide-react";

import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";
import { IconType } from "react-icons/lib";

export type DashboardRole = "USER" | "MODERATOR" | "ADMIN";

export type DashboardNavLink = {
  name: string;
  href: string;
  icon: LucideIcon;
};

export type DashboardNavSection = {
  title: string;
  links: DashboardNavLink[];
};

export type DashboardMenuMatch = {
  sectionTitle: string;
  link: DashboardNavLink;
};

export type PublicNavLink = {
  name: string;
  href: string;
};

export type FooterLinkGroup = {
  title: string;
  links: PublicNavLink[];
};

export type SocialLink = {
  name: string;
  href: string;
  icon: IconType;
};

export const PUBLIC_NAV_LINKS: PublicNavLink[] = [
  {
    name: "Home",
    href: "/",
  },
  // {
  //   name: "Giveaways",
  //   href: "/giveaways",
  // },
  // {
  //   name: "Track Registration",
  //   href: "/track",
  // },
];

export const FOOTER_LINK_GROUPS: FooterLinkGroup[] = [
  {
    title: "Explore",
    links: [
      {
        name: "Home",
        href: "/",
      },
      // {
      //   name: "Giveaways",
      //   href: "/giveaways",
      // },
      {
        name: "Track Registration",
        href: "/track",
      },
    ],
  },
  {
    title: "Support",
    links: [
      {
        name: "Contact Us",
        href: "/contact",
      },
    ],
  },
  {
    title: "Legal",
    links: [
      {
        name: "Terms and Conditions",
        href: "/terms",
      },
      {
        name: "Privacy Policy",
        href: "/privacy",
      },
    ],
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: FaFacebook,
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: FaInstagram,
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    icon: FaYoutube,
  },
];

export const DASHBOARD_MENU = {
  USER: [
    {
      title: "Overview",
      links: [
        {
          name: "Dashboard",
          href: "/account/dashboard/user",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "Account",
      links: [
        {
          name: "Profile",
          href: "/account/dashboard/profile",
          icon: User,
        },
        {
          name: "Settings",
          href: "/account/dashboard/settings",
          icon: Settings,
        },
      ],
    },
  ],

  MODERATOR: [
    {
      title: "Overview",
      links: [
        {
          name: "Dashboard",
          href: "/account/dashboard/moderator",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "Giveaway Management",
      links: [
        {
          name: "Campaigns",
          href: "/account/dashboard/moderator/campaigns",
          icon: Gift,
        },
        {
          name: "Registrations",
          href: "/account/dashboard/moderator/submissions",
          icon: ClipboardList,
        },
        {
          name: "Fans",
          href: "/account/dashboard/moderator/fans",
          icon: Users,
        },
      ],
    },
    {
      title: "Monitoring",
      links: [
        {
          name: "Activity Feed",
          href: "/account/dashboard/moderator/activity",
          icon: Activity,
        },
      ],
    },
    {
      title: "Communication",
      links: [
        {
          name: "Support Inbox",
          href: "/account/dashboard/moderator/support",
          icon: LifeBuoy,
        },
      ],
    },
    {
      title: "Account",
      links: [
        {
          name: "Profile",
          href: "/account/dashboard/moderator/profile",
          icon: User,
        },
        {
          name: "Settings",
          href: "/account/dashboard/moderator/settings",
          icon: Settings,
        },
      ],
    },
  ],

  ADMIN: [
    {
      title: "Overview",
      links: [
        {
          name: "Dashboard",
          href: "/account/dashboard/admin",
          icon: LayoutDashboard,
        },
        {
          name: "Analytics",
          href: "/account/dashboard/admin/analytics",
          icon: ChartNoAxesCombined,
        },
      ],
    },
    {
      title: "Giveaway Management",
      links: [
        {
          name: "Campaigns",
          href: "/account/dashboard/admin/campaigns",
          icon: Gift,
        },
        {
          name: "Registrations",
          href: "/account/dashboard/admin/submissions",
          icon: ClipboardList,
        },
        {
          name: "Fans",
          href: "/account/dashboard/admin/fans",
          icon: Users,
        },
      ],
    },
    {
      title: "Campaign Operations",
      links: [
        {
          name: "Campaign Progress",
          href: "/account/dashboard/admin/progress",
          icon: Activity,
        },
        {
          name: "Prize Fulfilment",
          href: "/account/dashboard/admin/fulfilment",
          icon: Truck,
        },

        {
          name: "Payments Management",
          href: "/account/dashboard/admin/payments",
          icon: Banknote,
        },
      ],
    },
    // {
    //   title: "Content Management",
    //   links: [
    //     {
    //       name: "Media Library",
    //       href: "/account/dashboard/admin/media",
    //       icon: Image,
    //     },
    //     {
    //       name: "Announcements",
    //       href: "/account/dashboard/admin/announcements",
    //       icon: Megaphone,
    //     },
    //   ],
    // },
    // {
    //   title: "Communication",
    //   links: [
    //     {
    //       name: "Support Inbox",
    //       href: "/account/dashboard/admin/support",
    //       icon: LifeBuoy,
    //     },
    //   ],
    // },
    {
      title: "System",
      links: [
        {
          name: "Site Configuration",
          href: "/account/dashboard/admin/site-configuration",
          icon: Globe,
        },
        // {
        //   name: "Activity Logs",
        //   href: "/account/dashboard/admin/activity-logs",
        //   icon: Clock,
        // },
        {
          name: "Profile",
          href: "/account/dashboard/admin/profile",
          icon: User,
        },
        {
          name: "Settings",
          href: "/account/dashboard/admin/settings",
          icon: Settings,
        },
      ],
    },
  ],
} as const satisfies Record<DashboardRole, DashboardNavSection[]>;

export const getDashboardMenu = (role: DashboardRole): DashboardNavSection[] =>
  DASHBOARD_MENU[role] as DashboardNavSection[];

export function normalizeDashboardPath(value: string) {
  return value === "/" ? "/" : value.replace(/\/+$/, "");
}

export function getBestDashboardMenuMatch(
  pathname: string,
  role: DashboardRole,
): DashboardMenuMatch | null {
  const currentPath = normalizeDashboardPath(pathname);
  let bestMatch: DashboardMenuMatch | null = null;
  let bestLength = -1;

  for (const section of getDashboardMenu(role)) {
    for (const link of section.links) {
      const href = normalizeDashboardPath(link.href);
      const isExactOrNested =
        currentPath === href || currentPath.startsWith(`${href}/`);

      if (isExactOrNested && href.length > bestLength) {
        bestMatch = { sectionTitle: section.title, link };
        bestLength = href.length;
      }
    }
  }

  return bestMatch;
}
