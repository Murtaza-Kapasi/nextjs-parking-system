"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signupSchema } from "@/lib/Validations";
import { Prisma } from "@prisma/client";

export async function signupAction(formData: FormData) {
    const data = {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        state: String(formData.get("state") ?? ""),
        terms_accepted: formData.get("terms_accepted") === "on" ? true : false,
        // role: "customer",
    };
   
    const parsed = signupSchema.safeParse(data);
  
    if (!parsed.success) {
        return { success: false, errors: parsed.error.flatten().fieldErrors };
    }
  
    const { name, email, password, phone, state, terms_accepted } = parsed.data;
    const role = "customer";
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const existingUser = await prisma.user.findUnique({
            where: { email },
            select: { id: true }, 
        });

        if (existingUser) {
            return { success: false, errors: { email: "Email already exists" } };
        }

        const user = await prisma.user.create({
        data: { name, email, password: hashedPassword, phone, state, terms_accepted, role },
        });

        return { success: true, user };
    } catch (err: unknown) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        return { success: false, errors: { email: ["Email already exists"] } };
        }
        return { success: false, errors: { general: ["Something went wrong"] } };
    }
}
