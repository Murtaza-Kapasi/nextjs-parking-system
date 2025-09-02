'use client'

import { api } from "@/trpc/react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BookingWithRelations } from "@/types/parking";
import { toUTCPlus5 } from "./ToUtcplusfive";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { useEffect } from "react";
import { setUserBookings } from "@/app/store/slices/bookingSlice";

export default function BookingTable() {
    const dispatch = useAppDispatch();
    const userBookings = useAppSelector(state => state.bookings.userBookings);

    const { data, isLoading } = api.bookings.getUserBookings.useQuery();
    
    useEffect(() => {
        if (data) {
            dispatch(setUserBookings(data));
        }
    }, [data, dispatch]);

    if (isLoading) return <p>Loading...</p>;

    return (
        <>
        {userBookings && (
            <>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead></TableHead>
                        <TableHead>Parking Lot</TableHead>
                        <TableHead>Parking Slot</TableHead>
                        <TableHead>Booking Time</TableHead>
                        <TableHead>Booking End Time</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {userBookings.map((data:BookingWithRelations, index:number) =>
                        <TableRow key={data.id}>
                            <TableCell>{index + 1 }</TableCell>
                            <TableCell>{data?.lot?.name}</TableCell>
                            <TableCell>{data?.slot?.slot_name}</TableCell>
                            <TableCell>{toUTCPlus5(new Date(data?.bookingTime))}</TableCell>
                            <TableCell>{toUTCPlus5(new Date(data?.bookingTimeEnd))}</TableCell>
                            <TableCell>{data?.status}</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            </>
        )}
        </>
    )
}