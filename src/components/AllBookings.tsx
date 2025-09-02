'use client'

import { api } from "@/trpc/react";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BookingWithRelations } from "@/types/parking";
import BookingRow from "./BookingRow";
import { useEffect } from "react";
import { setAllBookings } from "@/app/store/slices/bookingSlice";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";

export default function AllBookings() {
    const dispatch = useAppDispatch();
    const allBookings = useAppSelector(state => state.bookings.allBookings);

    const { data, isLoading } = api.bookings.getAllBookings.useQuery();
    
    useEffect(() => {
        if (data) {
            dispatch(setAllBookings(data));
        }
    }, [data, dispatch]);

    if (isLoading) return <p>Loading...</p>;

    return (
        <>
        {allBookings && (
            <>
            <div className="overflow-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead></TableHead>
                            <TableHead>Customer Name</TableHead>
                            <TableHead>Contact Information</TableHead>
                            <TableHead>Booking Id</TableHead>
                            <TableHead>Parking Lot</TableHead>
                            <TableHead>Parking Slot</TableHead>
                            <TableHead>Booking Start Time</TableHead>
                            <TableHead>Booking End Time</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {allBookings.map((data:BookingWithRelations, index:number) =>
                            <BookingRow
                            key={data.id} 
                            data={data} 
                            index={index}
                            />
                        )}
                    </TableBody>
                </Table>
            </div>
            </>
        )}
        </>
    )
}