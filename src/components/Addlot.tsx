"use client"

import { useState } from "react";
import { Button } from "./ui/button";
import { useForm } from "react-hook-form";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { api } from "@/trpc/react";
import { useAppDispatch } from "@/app/store/hooks";
import { setLoading } from "@/app/store/slices/loadingSlice";
import { toast } from "sonner";

type formType = {
    lotName: string,
    lotLoc: string,
    Numslots: number
}

export default function AddLot() {
    const [showLotForm, setShowLotForm] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm<formType>();
    const dispatch = useAppDispatch();
    const utils = api.useUtils();
    
    const mutation = api.bookings.addNewLot.useMutation({
        onMutate: () => dispatch(setLoading(true)),
        onSettled: () => dispatch(setLoading(false)),
        onSuccess: async () => {
            await utils.bookings.getAllLotsWithSlots.invalidate();
            toast.success("Lots Created!");
        },
        onError: (err) => toast.error(err.message),
    });

    const onSubmit = (formData: formType) => {
        const { Numslots, lotLoc, lotName } = formData;

        mutation.mutate({
            Numslots: Number(Numslots),
            lotLoc,
            lotName
        })
    }

    return (
        <>
        <div className="new_lot_wrap mb-8">
            <Button onClick={() => setShowLotForm(!showLotForm)}>Add New Parking Lot</Button>
            {showLotForm &&
                <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid grid-cols-4 gap-2">
                    <div className="flex flex-col gap-2">
                        <Label>Parking Lot Name</Label>
                        <Input
                        type="text"
                        {...register("lotName", {required: "Lot Name is required"})} />
                        {errors.lotName && <p className="text-[14px] text-[red]">{errors.lotName.message}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label>Parking Lot Location</Label>
                        <Input
                        type="text"
                        {...register("lotLoc", {required: "Lot Location is required"})} />
                        {errors.lotLoc && <p className="text-[14px] text-[red]">{errors.lotLoc.message}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label>No. of Slots</Label>
                        <Input
                        type="number"
                        {...register("Numslots", {
                            required: "Slots quantity is required",
                            min: {
                                value: 1,
                                message: "Value must be greater than 0"
                            },
                            max: {
                                value: 21,
                                message: "Value must be less than 22"
                            }
                        })} />
                        {errors.Numslots && <p className="text-[14px] text-[red]">{errors.Numslots.message}</p>}
                    </div>
                    <div className="flex flex-col gap-2 justify-end">
                        <Button type="submit">
                            Submit
                        </Button>
                    </div>
                </form>
            }
        </div>
        </>
    )
}