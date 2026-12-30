type GetInTouchSectionProps = {
  supportEmail: string | null;
  supportPhone: string | null;
};

export default function GetInTouchSection({
  supportEmail,
  supportPhone,
}: GetInTouchSectionProps) {
  if (!supportEmail && !supportPhone) {
    return null;
  }

  return (
    <p className="public-description text-center text-sm leading-7">
      Need help with your registration? Get in touch with us
      {/* {supportEmail && (
        <>
          {" "}
          at{" "}
          <a
            href={`mailto:${supportEmail}`}
            className="font-semibold text-[#1D2D50] underline underline-offset-4 hover:opacity-70"
          >
            {supportEmail}
          </a>
        </>
      )}
      {supportEmail && supportPhone && " or "} */}
      {supportPhone && (
        <>
          {" "}
          on{" "}
          <a
            href={`tel:${supportPhone}`}
            className="font-semibold text-[#1D2D50] underline underline-offset-4 hover:opacity-70"
          >
            {supportPhone}
          </a>
        </>
      )}
      . Please include your reference number when contacting us.
    </p>
  );
}
