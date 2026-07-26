import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <SignIn
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/"
        appearance={{ elements: { rootBox: "mx-auto" } }}
      />
    </div>
  );
}
