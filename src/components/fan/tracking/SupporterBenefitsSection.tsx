import { Award, Handshake, Mic2, Ticket } from "lucide-react";

const benefits = [
  {
    icon: Ticket,
    title: "1 VIP Ticket",
    description: "One complimentary VIP ticket to attend the event.",
  },
  {
    icon: Mic2,
    title: "Front-Stage View",
    description: "Enjoy a closer view of the stage and performances.",
  },
  {
    icon: Handshake,
    title: "Meet & Greet",
    description: "Get an opportunity to meet the featured personality.",
  },
  {
    icon: Award,
    title: "Autograph Signing",
    description: "Get an opportunity to receive a signed autograph.",
  },
];

export default function SupporterBenefitsSection() {
  return (
    <div className="mt-6 rounded-xl border border-[#DCD5C6] bg-[#F5F2EB] p-5 sm:p-6">
      <div>
        <h3 className="public-heading text-base font-bold">
          Your supporter benefits
        </h3>
        <p className="public-description mt-1 text-xs leading-5">
          As an event supporter, you get access to these exclusive benefits.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <div
              key={benefit.title}
              className="flex gap-3 rounded-xl border border-[#DCD5C6] bg-white p-4"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E8E3D7] text-[#1D2D50]">
                <Icon className="size-5" />
              </div>

              <div className="min-w-0">
                <h4 className="public-heading text-sm font-semibold">
                  {benefit.title}
                </h4>
                <p className="public-description mt-1 text-xs leading-5">
                  {benefit.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="public-muted-secondary mt-4 text-xs leading-5">
        VIP ticket details and event access information will be communicated
        through your registered email address and phone number after your
        contribution is approved.
      </p>
    </div>
  );
}
