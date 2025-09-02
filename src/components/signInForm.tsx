"use client";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useAppDispatch } from "@/app/store/hooks";
import { setLoading } from "@/app/store/slices/loadingSlice";

type SignInFormData = {
  email: string;
  password: string;
};

export default function SignInForm() {
    const { register, handleSubmit, formState: { errors } } = useForm<SignInFormData>();
    const [showPassword, setshowPassword] = useState(false)
    const router = useRouter();
    const dispatch = useAppDispatch();


    const onSubmit = async (data: SignInFormData) => {
        dispatch(setLoading(true));
        const res = await signIn("credentials", { redirect: false, ...data });
        dispatch(setLoading(false));
        if (res?.error) {
            toast.error(`Error Signing in`);
            return; 
        }
        
        toast.success("Logged in successfully!");
        router.push("/")
    };

    return (
        <div className='bg-secondary p-10'>
            <Card className="w-100 m-auto">
                <CardHeader>
                    <CardTitle className='text-xl font-bold'>Sign In</CardTitle>
                </CardHeader>
                <CardContent>
                    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
                        <div className="grid gap-3">
                            <Label htmlFor="email">Email Address</Label>
                            <Input 
                            type="email"
                            {...register("email", {required: "Email is required"})}
                            />
                        </div>
                        {errors.email && <p className="mb-3">{errors.email.message}</p>}
                        <div className="grid gap-3">
                            <Label>Password</Label>
                            <div className="relative">
                                <Input 
                                type={showPassword ? 'text' : 'password'}
                                {...register("password", {required: "Password is required"})}
                                />
                                <Button className="absolute right-0 top-0" variant="ghost" onClick={() => setshowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff /> : <Eye />}
                                </Button>
                            </div>
                            {errors.password && <p className="mb-3">{errors.password.message}</p>}
                            {/* <div className="text-end">
                                <Button 
                                variant="link"
                                type="button"
                                onClick={handleforgetpassword}>Forget Password</Button>
                            </div> */}
                        </div>
                        <div className="flex flex-col gap-3">
                            <Button type="submit" className="w-full">
                                Sign In
                            </Button>
                        </div>
                    </form>
                </CardContent>
                <CardFooter className='text-right block'>
                    <p>Do not have an account, <Link className='text-[blue]' href="/signup">Register</Link></p>
                </CardFooter>
            </Card>
        </div>
    )
}