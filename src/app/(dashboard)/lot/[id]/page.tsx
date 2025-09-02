"use client" 

import Header from "@/components/Header";
import BackButton from "@/components/BackButton";
import { Card, CardContent } from "@/components/ui/card";
import SlotSheet from "@/components/SlotSheet";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { use, useEffect } from "react";
import { setSlots } from "@/app/store/slices/slotsSlice";
import { setUserBookings } from "@/app/store/slices/bookingSlice";
import { api } from "@/trpc/react";

export default function ParkingSlots({ params }: { params: Promise<{ id: string }> }) {
    const { id: lotId } = use(params);
    const dispatch = useAppDispatch();

    const slots = useAppSelector((s) => s.slots.slots.filter(slot => slot.lotId === lotId));
    // const bookings = useAppSelector((s) => s.bookings.userBookings);

    const { data: lotWithSlots } = api.bookings.getAllLotsWithSlots.useQuery();
    const { data: userBookings } = api.bookings.getUserBookings.useQuery();

    useEffect(() => {
        if (lotWithSlots) {
            const lot = lotWithSlots.find(l => l.id === lotId);
            if (lot) dispatch(setSlots(lot.slots));
        }
    }, [lotWithSlots]);

    useEffect(() => {
        if (userBookings) {
        dispatch(setUserBookings(userBookings));
        }
    }, [userBookings]);

    return (
        <>
        <Header title="Parking Slots" />
        <div className="m-[3em]">
            <BackButton />
            <h1 className="text-3xl font-bold mb-2">{lotWithSlots?.find(l => l.id === lotId)?.name}</h1>
            <h3>{lotWithSlots?.find(l => l.id === lotId)?.location}</h3>
            <Card className="w-100 mt-5">
            <CardContent className="grid grid-cols-3 gap-3">
                {slots?.map((slot) => (
                <SlotSheet key={slot.id} slot={slot} />
                ))}
            </CardContent>
            </Card>
        </div>
        </>
    );
}
// export default async function ParkingSlots({params}: {params: {id: string}}) {
//     const lotId = params.id;
//     const session = await getServerSession(authOptions);
//     const user = session?.user;

//     const lot = await prisma.parkingLot.findUnique({
//         where: { id: lotId },
//         include: { slots: true },
//     });
//     const slots = lot?.slots;
    
//     const bookings = await prisma.booking.findMany({
//         where: { 
//             userId: user?.id,
//             status: { in: ["active", "ongoing"] },
//         },
//     });
    
//     return (
//         <>
//         <Header title="Parking Slots" />
//         <div className="m-[3em]">
//             <BackButton />
//             <h1 className="text-3xl font-bold mb-2">{lot?.name}</h1>
//             <h3>{lot?.location}</h3>
//             <Card className="w-100 mt-5">
//                 <CardContent className="grid grid-cols-3 gap-3">
//                     {slots?.map((slot) => (
//                     <SlotSheet
//                         key={slot.id}
//                         slot={slot}
//                         lotId={lot?.id || ''}
//                         userId={user?.id}
//                         bookings={bookings}
//                     />
//                     ))}
//                 </CardContent>
//             </Card>
//         </div>
        
//         </>
//     )
// }