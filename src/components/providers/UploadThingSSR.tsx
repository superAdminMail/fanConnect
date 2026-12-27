import { Suspense } from "react";
import { connection } from "next/server";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/src/app/api/uploadthing/core";

async function UploadThingSSRContent() {
  await connection();

  return <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />;
}

export default function UploadThingSSR() {
  return (
    <Suspense fallback={null}>
      <UploadThingSSRContent />
    </Suspense>
  );
}
