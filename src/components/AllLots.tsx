"use client"

import { api } from "@/trpc/react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

export default function AllLots() {
    const { data: lotsData } = api.bookings.getAllLotsWithSlots.useQuery(); 
    console.log(lotsData);
    return (
        <>
        {lotsData && (
            <>
            <h3 className="text-lg font-bold mb-2">Parking Lots</h3>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead></TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>No. of Parking Slot</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {lotsData.length ? 
                        lotsData.map((data, index:number) =>
                            <TableRow key={data.id}>
                                <TableCell>{index + 1 }</TableCell>
                                <TableCell>{data?.name ?? "No Parking Lot"}</TableCell>
                                <TableCell>{data?.location}</TableCell>
                                <TableCell>{data?.slots.length}</TableCell>
                            </TableRow>
                        
                    ) : (
                        <TableRow>
                            <TableCell colSpan={4}>
                                <p className="text-center">No Parking Slots</p>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            </>
        )}
        </>
    )
}