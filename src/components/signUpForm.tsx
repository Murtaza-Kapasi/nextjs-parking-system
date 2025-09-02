"use client";

// import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, SignupSchemaType } from "@/lib/Validations";
import { signupAction } from "@/app/actions/signup";
import { Card, CardHeader, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function SignupForm() {
    const { register, handleSubmit, formState: { errors }, reset } = useForm<SignupSchemaType>({
        resolver: zodResolver(signupSchema),
    });
    const router = useRouter();

    const onSubmit = async (values: SignupSchemaType) => {
        const formData = new FormData();
        Object.entries(values).forEach(([key, val]) => formData.append(key, val as string));
        // console.log("Iam here")
        const result = await signupAction(formData);

        if (!result.success) {
            const errorMessages = Object.values(result.errors || {})
            .flat()
            .join(", ");
            toast.error(`Signup failed: ${errorMessages}`);
        } else {
            toast.success("User created successfully!")
            reset();
            router.push('/signin')
        }
    };

    return (
        <>
        <Card className="max-w-md mx-auto mt-10 p-6 shadow-xl">
        <CardHeader>
            <CardTitle className="text-xl font-bold">Sign Up</CardTitle>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid gap-3">
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...register("name")} />
                <p className="text-red-500">{errors.name?.message}</p>
            </div>

            <div className="grid gap-3">
                <Label htmlFor="email">Email</Label>
                <Input id="email" {...register("email")} />
                <p className="text-red-500">{errors.email?.message}</p>
            </div>

            <div className="grid gap-3">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" {...register("password")} />
                <p className="text-red-500">{errors.password?.message}</p>
            </div>

            <div className="grid gap-3">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register("phone")} />
                <p className="text-red-500">{errors.phone?.message}</p>
            </div>

            <div className="grid gap-3">
                <Label htmlFor="state">State</Label>
                <Input id="state" {...register("state")} />
                <p className="text-red-500">{errors.state?.message}</p>
            </div>

            <div className="flex items-start gap-2">
                <input type="checkbox" id="terms_accepted" {...register("terms_accepted")} />
                <Label htmlFor="terms_accepted">Accept terms</Label>
            </div>
            <p className="text-red-500">{errors.terms_accepted?.message}</p>

            {/* {serverErrors.general && <p className="text-red-500">{serverErrors.general[0]}</p>}
            {successMsg && <p className="text-green-600">{successMsg}</p>} */}

            <Button className="w-full" type="submit">Sign Up</Button>
            </form>
        </CardContent>
        <CardFooter />
        </Card>
        </>
    );
}
