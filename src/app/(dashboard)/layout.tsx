// import Logout from "@/components/Logout";
// import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarProvider, } from "@/components/ui/sidebar";
import { getServerSession } from "next-auth";
// import Link from "next/link";
import { authOptions } from "../api/auth/[...nextauth]/route";
// import { House , NotebookTabs} from 'lucide-react';
// import clsx from "clsx";
import DashboardNav from "@/components/DashboardNav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const session = await getServerSession(authOptions);
    const user = session?.user;
    // console.log(user);
    
    return (
        <>
        <DashboardNav user={user}>{children}</DashboardNav>
        </>
    );
}
