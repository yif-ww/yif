// The account details asked at registration. No plan and no payment here.

import { z } from "zod";
import { COUNTRY_CONTINENT } from "@/lib/countries";
import { prisma } from "@/lib/prisma";

export const registrationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
  // Must be a listed country: it decides how the member can pay.
  country: z.string().refine((c) => c in COUNTRY_CONTINENT, "Choose your country"),
  stateProvince: z.string().trim().max(100).optional(),
  cityDistrict: z.string().trim().min(2, "Enter your city or district").max(100),
});

export async function saveRegistrationProfile(
  userId: string,
  data: z.infer<typeof registrationSchema>,
) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      phone: data.phone,
      country: data.country,
      stateProvince: data.stateProvince || null,
      cityDistrict: data.cityDistrict,
      continent: COUNTRY_CONTINENT[data.country] ?? null,
    },
  });
}
