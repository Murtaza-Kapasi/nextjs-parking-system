"use client"

import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";


export default function Logout() {
    const handleLogout = () => {
        signOut({ callbackUrl: "/signin" }); // redirect after logout
    };

    return (
        <Button variant='destructive' onClick={handleLogout}>Logout</Button>
    )
}