"use client";

// import { ParkingSlot, Booking } from "@prisma/client";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import ParkingSlotBox from "@/components/ParkingSlotBox";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { setLoading } from "@/app/store/slices/loadingSlice";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
// import { getLocalISO } from "@/components/LocalIso";
// import { toUTCPlus5 } from "@/components/ToUtcplusfive";
import { api } from "@/trpc/react";
import { toast } from "sonner";
import { updateSlotStatus } from "@/app/store/slices/slotsSlice";
import { addBooking, updateBookingById } from "@/app/store/slices/bookingSlice";
import { useSession } from "next-auth/react";
import { ParkingSlotType as ParkingSlot } from "@/types/parking";

const bookingSchema = z.object({
  from: z.string().min(1, "Start time required"),
  to: z.string().min(1, "End time required"),
});

type BookingForm = z.infer<typeof bookingSchema>;

export default function SlotSheet({ slot }: { slot: ParkingSlot }) {
    const { data: session } = useSession();
    const userId = session?.user?.id;
    const dispatch = useAppDispatch();
    const [ showform, setShowform ] = useState(false);

    const form = useForm<BookingForm>({
        resolver: zodResolver(bookingSchema),
    });


    const booking = useAppSelector(s =>
        s.bookings.userBookings.find(b => b.slotId === slot.id && ["active", "ongoing"].includes(b.status))
    );
    const [showStart, setShowStart] = useState(false);

    const createBooking = api.bookings.createBooking.useMutation({
        onMutate: () => dispatch(setLoading(true)),
        onSettled: () => dispatch(setLoading(false)),
        onSuccess: (newBooking) => {
            dispatch(updateSlotStatus({ slotId: newBooking.slotId, status: "Reserved" }));
            dispatch(addBooking(newBooking));
            toast.success("Booking Created");
            setShowform(false);
            if(new Date() >= new Date(newBooking?.bookingTime)) {
                setShowStart(false);
            }
        },
        onError: () => {
            toast.error("Booking failed");
        }
    });

    const startBooking = api.bookings.startBooking.useMutation({
        onMutate: () => dispatch(setLoading(true)),
        onSettled: () => dispatch(setLoading(false)),
        onSuccess: (updatedBooking) => {
            dispatch(updateSlotStatus({ slotId: updatedBooking.slotId, status: "Booked" }));
            dispatch(updateBookingById(updatedBooking));
            toast.success("Booking Started");
        }
    });

    const cancelBooking = api.bookings.cancelBooking.useMutation({
        onMutate: () => dispatch(setLoading(true)),
        onSettled: () => dispatch(setLoading(false)),
        onSuccess: (updatedBooking) => {
            dispatch(updateSlotStatus({ slotId: updatedBooking.slotId, status: "Available" }));
            dispatch(updateBookingById(updatedBooking));
            toast.success("Booking Cancelled");
        }
    });

    const endBooking = api.bookings.endBooking.useMutation({
        onSuccess: (updatedBooking) => {
            dispatch(updateSlotStatus({ slotId: updatedBooking.slotId, status: "Available" }));
            dispatch(updateBookingById(updatedBooking));
            toast.success("Booking Ended");
        }
    });
    
    const chkAndUpdBooking = api.bookings.chkAndUpdBooking.useMutation({
        onSuccess: (updatedBooking) => {
            dispatch(updateSlotStatus({ slotId: updatedBooking.slotId, status: "Available" }));
            dispatch(updateBookingById(updatedBooking));
            toast.success("Booking Missed");
        },
        onError: (err) => {
            toast.error(`Error changing status: ${err.message}`);
        },
    });

    useEffect(() => {
        const interval = setInterval(() => {
            if (!booking) return;

            const now = new Date();
            const bookingEnd = new Date(booking.bookingTimeEnd);
            const bookingStart = new Date(booking.bookingTime);
            
            const isExpired = booking.status === "active" && now > bookingEnd;
// console.log(now)
//             console.log(bookingEnd)
//             console.log(isExpired)
            if (isExpired) {
                chkAndUpdBooking.mutate({ bookingId: booking.id });
            }

            if (booking.status === "active" && now >= bookingStart) {
                setShowStart(true);
            }
        }, 15000);
        return () => clearInterval(interval);
    });

    const onSubmit = async (data: BookingForm) => {
        createBooking.mutate({
            lotId: slot?.lotId,
            slotId: slot.id,
            userId: userId!,
            bookingTime: new Date(data.from),
            bookingTimeEnd: new Date(data.to),
        });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <div className="cursor-pointer">
                <ParkingSlotBox data={slot} />
                </div>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Slot Details</DialogTitle>
                </DialogHeader>

                <p><strong>ID:</strong> {slot.id}</p>
                <p><strong>Name:</strong> {slot.slot_name}</p>
                <p><strong>Status:</strong> {slot.status}</p>

                {slot.status === "Available" && (
                    <>
                    <Button
                    onClick={() => setShowform(true)} 
                    className="mt-3">
                        Generate Ticket
                    </Button>
                    {showform && (
                        <form 
                        onSubmit={form.handleSubmit(onSubmit)} 
                        className="mt-4 space-y-3">
                            <div>
                                <Label>From (Date & Time)</Label>
                                <Input type="datetime-local" {...form.register("from")} />
                                {form.formState.errors.from && <p className="text-red-500">{form.formState.errors.from.message}</p>}
                            </div>
                            <div>
                                <Label>To (Date & Time)</Label>
                                <Input type="datetime-local" {...form.register("to")} />
                                {form.formState.errors.to && <p className="text-red-500">{form.formState.errors.to.message}</p>}
                            </div>
                            <Button type="submit">Submit</Button>
                        </form>
                    )}
                    </>
                )}

                {booking && (
                <>
                    {booking.status === "active" && (
                        <div className="flex gap-3 mt-4">
                            <Button onClick={() => startBooking.mutate({ bookingId: booking.id })} disabled={!showStart}>
                                {showStart ? "Start Ticket" : "Booking not started"}
                            </Button>
                            <Button variant="destructive" onClick={() => cancelBooking.mutate({ bookingId: booking.id })}>
                                Cancel Booking
                            </Button>
                        </div>
                    )}
                    {booking.status === "ongoing" && (
                        <Button onClick={() => endBooking.mutate({ bookingId: booking.id })}>End Ticket</Button>
                    )}
                </>
                )}
            </DialogContent>
        </Dialog>
    );
}

// export default function SlotSheet({ slot }: ParkingSlot) {
//     const router = useRouter();
//     const dispatch = useAppDispatch();
    
//     const form = useForm<BookingForm>({
//         resolver: zodResolver(bookingSchema),
//     });

//     const [ showform, setShowform ] = useState(false);
//     const [ showStart, setShowStart ] = useState(false)

//     const slotBooking = bookings?.find((booking) => booking?.slotId === slot?.id)
// 	const hasBooking = !!slotBooking;

//     const startBooking = api.bookings.startBooking.useMutation({
//         onMutate: () => dispatch(setLoading(true)),
//         onSettled: () => dispatch(setLoading(false)),
//         onSuccess: () => {
//             router.refresh()
//             toast.success("Booking Started")
//         },
//         onError: (err) => toast.error(`Error Starting ticket: ${err.message}`),
//     });

//     const cancelBooking = api.bookings.cancelBooking.useMutation({
//         onMutate: () => dispatch(setLoading(true)),
//         onSettled: () => dispatch(setLoading(false)),
//         onSuccess: () => {
//             router.refresh()
//             toast.success("Booking Cancelled")
//         },
//         onError: (err) => toast.error(`Error Cancelling ticket: ${err.message}`),
//     });

//     const endBooking = api.bookings.endBooking.useMutation({
//         onMutate: () => dispatch(setLoading(true)),
//         onSettled: () => dispatch(setLoading(false)),
//         onSuccess: () => {
//             router.refresh()
//             toast.success("Booking Ended")
//         },
//         onError: (err) => toast.error(`Error Ending ticket: ${err.message}`),
//     });

//     const chkAndUpdBooking = api.bookings.chkAndUpdBooking.useMutation({
//         onSuccess: () => {
//             router.refresh()
//             toast.success("Booking Missed")
//         },
//         onError: (err) => toast.error(`Error changing status: ${err.message}`),
//     });

//     useEffect(() => {
// 		const interval = setInterval(() => {
// 			if(!slotBooking) return;

// 			const now = new Date(getLocalISO());
// 			const BookingTimeEnd = new Date(toUTCPlus5(slotBooking?.bookingTimeEnd));
// 			const bookingTime = new Date(toUTCPlus5(slotBooking?.bookingTime))
// 			const checkExpiry = (slotBooking?.status === 'active' && now > BookingTimeEnd)
			
// 			console.log("BookingTimeEnd", BookingTimeEnd)
// 			console.log("now", now)
// 			console.log("checkExpiry", checkExpiry)
// 			// console.log("bookingTime", bookingTime)
// 			// console.log("slotBooking?.status", slotBooking?.status)
// 			if (checkExpiry && slotBooking?.id !== undefined) {
// 				chkAndUpdBooking.mutate({ bookingId: slotBooking?.id })
// 			}

// 			if (slotBooking?.status === "active") {
// 				// console.log("now", now);
// 				// console.log("bookingTime", bookingTime)
// 				// console.log("now >= bookingTime", now >= bookingTime);
// 				if(now >= bookingTime) {
// 					setShowStart(true);
// 				}
// 			}

// 		}, 15000);

// 		return () => clearInterval(interval);
// 	})

//     const onSubmit = async (data: BookingForm) => {
//         try {
//             dispatch(setLoading(true));
//             await createBookingAction({
//                 lotId,
//                 slotId: slot.id,
//                 userId: userId!,
//                 bookingTime: new Date(data.from),
//                 bookingTimeEnd: new Date(data.to),
//             });
//             router.refresh();
//         } catch (err) {
//             console.error(err);
//             alert("Booking failed");
//         } finally {
//             setShowform(false);
//             dispatch(setLoading(false));
//         }
//     };

//     const handleStart = (bookingId: string) => {
//         if (!bookingId) return;
//         startBooking.mutate({ bookingId });
//     };

//     const handleCancel = (bookingId: string) => {
//         if (!bookingId) return;
//         cancelBooking.mutate({ bookingId });
//     };

//     const handleEnd = (bookingId: string) => {
//         if (!bookingId) return;
//         endBooking.mutate({ bookingId });
//     };

//     return (
//         <Dialog>
//             <DialogTrigger asChild>
//                 <div className="cursor-pointer">
//                     <ParkingSlotBox data={slot} />
//                 </div>
//             </DialogTrigger>
//             <DialogContent>
//                 <DialogHeader>
//                     <DialogTitle>Slot Details</DialogTitle>
//                 </DialogHeader>
//                 <div className="space-y-2">
//                 <p><strong>ID:</strong> {slot.id}</p>
//                 <p><strong>Name:</strong> {slot.slot_name}</p>
//                 <p><strong>Status:</strong> {slot.status}</p>
//                 </div>

//                 {slot.status === 'Available' && (
//                     <>
//                     <Button
//                     variant="default"
//                     className="mt-3"
//                     onClick={() => setShowform(true)} >
//                         Generate Ticket
//                     </Button>
//                     {showform && (
//                         <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-3">
//                             <div>
//                                 <Label>From (Date & Time)</Label>
//                                 <Input type="datetime-local" {...form.register("from")} />
//                                 {form.formState.errors.from && <p className="text-red-500">{form.formState.errors.from.message}</p>}
//                             </div>
//                             <div>
//                                 <Label>To (Date & Time)</Label>
//                                 <Input type="datetime-local" {...form.register("to")} />
//                                 {form.formState.errors.to && <p className="text-red-500">{form.formState.errors.to.message}</p>}
//                             </div>
//                             <Button type="submit">Submit</Button>
//                         </form>
//                     )}
//                     </>
//                 )}

//                 {hasBooking && (
//                     <>
//                     <h3 className="mt-4 text-lg font-bold">Actions</h3>
//                     {slotBooking?.status === "active" && (
//                         <div className="flex gap-3">
//                             <Button
//                             onClick={() => handleStart(slotBooking.id)}
//                             disabled={!showStart}
//                             >
//                                 {showStart ? "Start Ticket" : "Booking not started"}
//                             </Button>
                            
//                             <Button 
//                             variant="destructive" 
//                             onClick={() => handleCancel(slotBooking.id)}
//                             >
//                                 Cancel Booking
//                             </Button>
//                         </div>
//                     )}
//                     {slotBooking?.status === "ongoing" && (
//                         <Button 
//                         onClick={() => handleEnd(slotBooking.id)}
//                         >
//                             End Ticket
//                         </Button>
//                     )}
//                     </>
//                 )}
//             </DialogContent>
//         </Dialog>
//     );
// }
