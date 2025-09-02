// import { ParkingSlot } from "@prisma/client";
import { ParkingSlotType as ParkingSlot } from "@/types/parking";

interface ParkingSlotBoxProps {
    data: ParkingSlot
}
export default function ParkingSlotBox({data}: ParkingSlotBoxProps) {
    let bgColor = "bg-green-800";

    if (data.status === "Reserved") {
        bgColor = "bg-yellow-500";
    } else if (data.status === "Booked") {
        bgColor = "bg-red-500";
    }
    
    return (
        <div
        className={`slot-box overflow-hidden cursor-pointer hover:bg-secondary`} >
            <div
            className={`${bgColor} rounded-tl-sm rounded-tr-sm text-white h-10 flex items-center justify-center`} >
                {data.status}
            </div>
            <div className="slot-name h-10 flex items-center justify-center border">
                {data.slot_name}
            </div>
        </div>
    );
}