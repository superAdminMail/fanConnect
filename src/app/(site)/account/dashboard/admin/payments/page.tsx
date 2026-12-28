import Link from "next/link";
import { ArrowRight, CreditCard, Landmark, ReceiptText } from "lucide-react";

const paymentSections = [
  {
    title: "Payment destinations",
    description:
      "Manage campaign bank accounts, payment QR codes and cryptocurrency wallets.",
    href: "/account/dashboard/admin/payments/destinations",
    icon: Landmark,
  },
  {
    title: "Payment reviews",
    description:
      "Review fan contributions, inspect uploaded receipts and approve or reject payments.",
    href: "/account/dashboard/admin/payments/review",
    icon: ReceiptText,
  },
];

const PaymentsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-sm text-muted-foreground">
          Manage event support payment destinations and review fan
          contributions.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {paymentSections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-xl border bg-card p-5 transition-colors hover:bg-muted/40"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </div>

              <div className="mt-5 space-y-2">
                <h2 className="font-semibold">{section.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {section.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default PaymentsPage;
