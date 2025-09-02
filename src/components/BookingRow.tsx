import { BookingWithRelations } from "@/types/parking"
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "./ui/button";
import { Pen } from 'lucide-react';
import { Ban } from 'lucide-react';
import { toUTCPlus5 } from "./ToUtcplusfive";
import { useAppDispatch } from "@/app/store/hooks";
import { setLoading } from "@/app/store/slices/loadingSlice";
import { cancelBookingById } from "@/app/store/slices/bookingSlice";
import { api } from "@/trpc/react";
import { toast } from "sonner";
import EditBookingModal from "./EditBookingModal";
import { useState } from "react";

type BookingRowProps = {
    data: BookingWithRelations,
    index: number
}

export default function BookingRow ({ data, index }: BookingRowProps) {
    const bookingTime = toUTCPlus5(new Date(data.bookingTime));
    const bookingTimeEnd = toUTCPlus5(new Date(data.bookingTimeEnd));
    const dispatch = useAppDispatch();
    // const utils = api.useUtils();
    const [open, setOpen] = useState(false);
    
    const cancelBooking = api.bookings.cancelBooking.useMutation({
        onMutate: () => dispatch(setLoading(true)),
        onSettled: () => dispatch(setLoading(false)),
        onSuccess: async () => {
            dispatch(cancelBookingById({ bookingId: data?.id }));
            // await utils.bookings.getAllBookings.invalidate();
            toast.success("Booking Cancelled")
        },
        onError: (err) => toast.error(`Error Cancelling ticket: ${err.message}`),
    });

    const handleCancel = (bookingId: string) => {
        if (!bookingId) return;
        cancelBooking.mutate({ bookingId });
    };

    return (
        <>
        <TableRow>
            <TableCell>{index + 1 }</TableCell>
            <TableCell>{data?.user?.name}</TableCell>
            <TableCell>{data?.user?.phone}</TableCell>
            <TableCell>{data?.id}</TableCell>
            <TableCell>{data?.lot?.name}</TableCell>
            <TableCell>{data?.slot?.slot_name}</TableCell>
            <TableCell>{bookingTime}</TableCell>
            <TableCell>{bookingTimeEnd}</TableCell>
            <TableCell>{data?.status}</TableCell>
            <TableCell>
                {data?.status === 'active' && (
                    <div className="flex gap-2">
                        <Button onClick={() => setOpen(true)}><Pen /></Button>
                        <Button
                        onClick={() => handleCancel(data?.id)} 
                        variant="destructive">
                            <Ban />
                        </Button>
                    </div>
                )}
                {/* {data?.status === 'active' && (
                    enableEdit 
                    ? <Button variant="link" className="cursor-pointer" onClick={handleSubmit(onSubmit)}>Save</Button> 
                    : <Button variant="link" className="cursor-pointer" onClick={() => handleEdit()}>Edit</Button>
                )} */}
            </TableCell>
        </TableRow>
        <EditBookingModal booking={data} open={open} onClose={() => setOpen(false)} />
        </>
    )
}