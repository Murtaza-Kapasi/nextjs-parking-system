// app/lot/[id]/actions.ts
'use server';

import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

const bookingSchema = z.object({
    lotId: z.string(),
    slotId: z.string(),
    userId: z.string(),
    bookingTime: z.coerce.date(),
    bookingTimeEnd: z.coerce.date(),
});

export async function createBookingAction(input: z.infer<typeof bookingSchema>) {
    const parsed = bookingSchema.safeParse(input);
    if (!parsed.success) {
        throw new Error('Invalid booking data');
    }
    const data = parsed.data;

    await prisma.booking.create({
        data: {
        lotId: data.lotId,
        slotId: data.slotId,
        userId: data.userId,
        bookingTime: data.bookingTime,
        bookingTimeEnd: data.bookingTimeEnd,
        status: 'active',
        sessionStatus: 'not_started',
        },
    });

    await prisma.parkingSlot.update({
        where: { id: data.slotId },
        data: { status: 'Reserved' },
    });

    revalidatePath(`/lot/${data.lotId}`);
}