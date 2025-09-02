import BookingTable from "@/components/BookingTable";
import Header from "@/components/Header";

export default function Bookings() {
    return (
        <>
        <Header title="Parking Slots" />
        <div className="m-[3em]">
            <BookingTable />
        </div>
        </>
    )
}