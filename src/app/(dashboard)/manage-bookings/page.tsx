import AllBookings from "@/components/AllBookings";
import Header from "@/components/Header";

export default function ManageBookings() {
    return (
        <>
        <Header title="Manage Bookings" />
        <div className="m-[3em]">
            <AllBookings />
        </div>
        </>
    )
}