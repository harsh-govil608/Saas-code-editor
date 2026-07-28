// Convex validates Clerk-issued JWTs against this (issuer domain + audience). The domain
// is env-overridable so moving to a Clerk *production* instance is a config change, not a
// code change: `npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your-instance> --prod`.
// Falls back to the dev instance for local development.
// eslint-disable-next-line import/no-anonymous-default-export
export default {
    providers: [
        {
            domain:
                process.env.CLERK_JWT_ISSUER_DOMAIN ||
                "https://feasible-raven-21.clerk.accounts.dev",
            applicationID: "convex",
        },
    ]
};
