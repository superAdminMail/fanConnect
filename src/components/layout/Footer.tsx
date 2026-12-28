import FooterYear from "./FooterYear";

type FooterProps = {
  siteName?: string;
};

export default function Footer({ siteName = "FanConnect" }: FooterProps) {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
        <p>
          © <FooterYear /> {siteName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
