"use client";

import { prisma } from "@/lib/prisma"
import ParkingLot from "@/components/ParkingLot";
import Header from "@/components/Header";
import { api } from "@/trpc/react";

export default function Dashboard() {
  const { data: lots, isLoading } = api.bookings.getAllLotsWithSlots.useQuery();

  if (isLoading) return <p className="m-[3em]">Loading parking lots...</p>;

  return (
    <>
      <Header title="Parking Lots" />
      <div className="m-[3em]">
        <div className="grid grid-cols-3 gap-4">
          {lots?.map((lot) => (
            <ParkingLot key={lot.id} data={lot} />
          ))}
        </div>
      </div>
    </>
  );
}
// export default async function Dashboard() {
//   const lots = await prisma.parkingLot.findMany({
//     include: { 
//       slots: {
//         select: {
//           id: true, 
//           status: true,
//         }
//       } 
//     },
//   })

//   return (
//     <>
//     <Header title="Parking Lots" />
//     <div className="m-[3em]">
//       <div className="grid grid-cols-3 gap-4">
//         {lots?.map(lot => (
//             <ParkingLot key={lot.id} data={lot} />
//         ))}
//       </div>
//     </div>
//     </>
//   );
// }