import AddLot from "@/components/Addlot";
import AllLots from "@/components/AllLots";
import Header from "@/components/Header";

export default function ManageLots() {
    return (
        <>
        <Header title="Manage Lots" />
        <div className="m-[3em]">
            <AddLot />
            <AllLots />
        </div>
        </>
    )
}