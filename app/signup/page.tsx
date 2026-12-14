import { Card } from "@/components/ui/card";
import { getTranslations } from "next-intl/server";
import { OAuthButtons } from "../oauth-buttons";
import { SignUpForm } from "./form";

export async function generateMetadata() {
  const t = await getTranslations("auth.signUp");
  return { title: `${t("surface")} – Arrangly` };
}

export default async function SignUpPage() {
  const t = await getTranslations("auth.signUp");
  return (
    <div className="mx-auto w-full max-w-md py-12">
      <Card className="flex flex-col gap-4">
        <h1 className="text-large-title">{t("title")}</h1>
        <SignUpForm />
        <OAuthButtons />
      </Card>
    </div>
  );
}
