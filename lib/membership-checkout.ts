// What a member is buying, decided on the server: the plan, the price and
// whether it is a first payment, a renewal or an upgrade. Card checkout and
// bank transfer both start here, then record the same details with the payment,
// which lib/fulfillment.ts reads when the money arrives.

import { prisma } from "@/lib/prisma";
import { choosePaymentType } from "@/lib/membership-rules";

export const CHECKOUT_CURRENCIES = ["NGN", "USD", "GBP", "EUR"] as const;
export type CheckoutCurrency = (typeof CHECKOUT_CURRENCIES)[number];

/** Members living in Nigeria pay in naira; everyone else in USD, GBP or EUR. */
export function currenciesFor(country: string | null | undefined): CheckoutCurrency[] {
  return country === "Nigeria" ? ["NGN"] : ["USD", "GBP", "EUR"];
}

/** A message that is safe to show to the member. */
export class CheckoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CheckoutError";
  }
}

export async function prepareMembershipPurchase(
  userId: string,
  tierSlug: string,
  currency: CheckoutCurrency,
  now = new Date(),
) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { member: { include: { tier: true } } },
  });
  if (!currenciesFor(user.country).includes(currency)) {
    throw new CheckoutError(`Paying in ${currency} is not available for your country.`);
  }
  if (user.member?.status === "SUSPENDED") {
    throw new CheckoutError("Your membership is suspended. Please contact us.");
  }

  const tier = await prisma.membershipTier.findFirst({
    where: { slug: tierSlug, isActive: true },
    include: { prices: { where: { currency, isActive: true } } },
  });
  if (!tier) throw new CheckoutError("That membership plan is not available.");
  const price = Number(tier.prices[0]?.amount ?? 0);
  if (price <= 0) throw new CheckoutError(`${tier.name} is not available in ${currency}.`);

  const paymentType = choosePaymentType({ current: user.member, tier, now });
  if (!paymentType) {
    throw new CheckoutError(
      "To move to a lower plan, use the downgrade option on your membership page.",
    );
  }

  // Someone who has never paid gets a PENDING record. An existing member keeps
  // their plan, number and expiry until this payment succeeds.
  const member = await prisma.member.upsert({
    where: { userId },
    create: { userId, tierId: tier.id },
    update: user.member?.status === "PENDING" ? { tierId: tier.id } : {},
  });

  return {
    user,
    member,
    tier,
    price,
    paymentType,
    name: user.name || "Member",
    /** Stored with the payment. */
    metadata: {
      paymentType,
      tierId: tier.id,
      toTierId: tier.id,
      tierName: tier.name,
      membershipTier: tier.name,
      ...(user.member ? { fromTierId: user.member.tierId } : {}),
    },
  };
}
