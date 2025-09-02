"use client";
import { useState } from "react";
import { api } from "@/trpc/react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { toUTCPlus5 } from "./ToUtcplusfive";
import { useAppDispatch } from "@/app/store/hooks";
import { setLoading } from "@/app/store/slices/loadingSlice";
import { useForm } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { BookingWithRelations } from "@/types/parking";
import { updateSlotStatus } from "@/app/store/slices/slotsSlice";
import { updateBookingById } from "@/app/store/slices/bookingSlice";

type EditBookingModalProps = {
  booking: BookingWithRelations;
  open: boolean;
  onClose: () => void; 
};

type FormValues = {
  lot_change: string;
  slot_change: string;
  bookingTime_change: string;
  bookingTimeEnd_change: string;
};

export default function EditBookingModal({ booking, open, onClose }: EditBookingModalProps) {
    const [ selectedLotID, setSelectedLotID ] = useState<string>(booking?.lotId)
    const [ selectedSlotID, setSelectedSlotID ] = useState<string>(booking?.slotId)
    const bookingTime = toUTCPlus5(new Date(booking?.bookingTime));
    const bookingTimeEnd = toUTCPlus5(new Date(booking.bookingTimeEnd));
    const dispatch = useAppDispatch();
    // const utils = api.useUtils();
    const { data: lotsData } = api.bookings.getAllLotsWithSlots.useQuery(); 

    const { register, handleSubmit, setValue } = useForm<FormValues>({
        defaultValues: {
            lot_change: booking?.lot?.name,
            slot_change: booking?.slot?.slot_name,
            bookingTime_change: bookingTime,
            bookingTimeEnd_change: bookingTimeEnd
        }
    });

    const mutation = api.bookings.updateBooking.useMutation({
        onMutate: () => dispatch(setLoading(true)),
        onSettled: () => dispatch(setLoading(false)),
        onSuccess: async (updatedBooking) => {
            // await utils.bookings.getAllBookings.invalidate();
            dispatch(updateSlotStatus({ slotId: booking?.slotId, status: "Available" }));
            dispatch(updateSlotStatus({ slotId: updatedBooking?.slotId, status: "Reserved" }));
            dispatch(updateBookingById(updatedBooking));
            toast.success("Booking updated!");
        onClose();
        },
        onError: (err) => toast.error(err.message),
    });

    const onSubmit = (formData: FormValues) => {
        mutation.mutate({
            bookingId: booking.id,
            lotId: selectedLotID,
            slotId: selectedSlotID,
            bookingTime: new Date(formData.bookingTime_change),
            bookingTimeEnd: new Date(formData.bookingTimeEnd_change),
        });
    };


  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Booking</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
                <Label>Select Parking Lot</Label>
                <Select
                value={selectedLotID}
                onValueChange={(value) => {
                    setSelectedLotID(value)
                    setValue("lot_change", value, { shouldValidate: true})
                }}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select Lot" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                        {lotsData?.map(lot => 
                            <SelectItem key={lot.id} value={String(lot.id)}>{lot.name}</SelectItem>
                        )}
                    </SelectContent>
                </Select>
                
                <Label>Select Parking Lot Slot</Label>
                <Select
                value={selectedSlotID || undefined}
                onValueChange={(value) => {
                    setSelectedSlotID(value)
                    setValue("slot_change", value, { shouldValidate: true } )
                }}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select Slot" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                        {lotsData?.find((lot) => lot.id === selectedLotID)
                        ?.slots.map(slot => (
                            slot?.status === "Available" && <SelectItem key={slot.id} value={String(slot.id)}>{slot.slot_name}</SelectItem>
                        )
                        )
                        }
                    </SelectContent>
                </Select>
                
                <Label>Booking Time</Label>
                <Input 
                type="datetime-local"
                {...register("bookingTime_change", {required: "Field is required"})} />
                
                <Label>Booking End Time</Label>
                <Input 
                type="datetime-local"
                {...register("bookingTimeEnd_change", {required: "Field is required"})} />
                <Button type="submit">
                    Save Changes
                </Button>
            </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
