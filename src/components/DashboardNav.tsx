"use client";

import Logout from "@/components/Logout";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarProvider } from "@/components/ui/sidebar";
import Link from "next/link";
import { House, NotebookTabs, LandPlot } from "lucide-react";
import clsx from "clsx";
import { usePathname } from "next/navigation";

const links = [
  { name: "Home", href: "/", icon: House },
  { name: "My Bookings", href: "/my-bookings", icon: NotebookTabs },
];
const adminLinks = [
  { name: "Manage Parking Lots", href: "/manage-lots", icon: LandPlot },
  { name: "Manage Bookings", href: "/manage-bookings", icon: NotebookTabs },
];

export default function DashboardNav ({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: { id?: string; 
    name?: string | null; 
    email?: string | null; 
    role?: string; };
}) {
    const pathname = usePathname();

    return (
        <div>
            <SidebarProvider>
                <Sidebar>
                    <SidebarHeader>
                        <div className="flex">
                        <div className="profile_img"></div>
                        <div className="profile_info">
                            <div className="name">{user?.name}</div>
                            <div className="email">{user?.email}</div>
                        </div>
                        </div>
                    </SidebarHeader>
                    <SidebarContent className="p-2">
                        <nav>
                        <ul>
                            {/* {user?.role === "admin" && (
                            <>
                                <li>
                                    <Link href="/manage-lots">Manage Parking Lots</Link>
                                </li>
                                <li>
                                    <Link href="/manage-bookings">Manage Bookings</Link>
                                </li>
                            </>
                            )} */}
                            {adminLinks.map((link) => {
                                const LinkIcon = link.icon;
                                return (
                                    <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className={clsx(
                                        "flex grow items-center justify-center gap-2 rounded-md bg-gray-50 px-3 py-4 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3",
                                        {
                                            "bg-sky-100 text-blue-600": link.href === pathname,
                                        }
                                        )}
                                    >
                                        <LinkIcon className="w-6" />
                                        <p>{link.name}</p>
                                    </Link>
                                    </li>
                                );
                            })}
                            {links.map((link) => {
                                const LinkIcon = link.icon;
                                return (
                                    <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className={clsx(
                                        "flex grow items-center gap-2 rounded-md bg-gray-50 px-3 py-4 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3",
                                        {
                                            "bg-sky-100 text-blue-600": link.href === pathname,
                                        }
                                        )}
                                    >
                                        <LinkIcon className="w-6" />
                                        <p>{link.name}</p>
                                    </Link>
                                    </li>
                                );
                            })}
                        </ul>
                        </nav>
                    </SidebarContent>
                    <SidebarFooter>
                        <Logout />
                    </SidebarFooter>
                </Sidebar>
                <main className="flex-1">{children}</main>
            </SidebarProvider>
        </div>
    );
}
