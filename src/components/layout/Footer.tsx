import FooterYear from "./FooterYear";

type FooterProps = {
  siteName?: string;
};

export default function Footer({ siteName = "Warner Records" }: FooterProps) {
  return (
    <footer className="public-theme mt-auto w-full shrink-0">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
        <p>
          © <FooterYear /> {siteName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
