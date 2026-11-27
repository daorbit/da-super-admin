# @da-orbit/platform-connector

Shared code between the DA Orbit Super Admin and each product's `/platform/v1` connector.

- `signAdminToken` / `verifyAdminToken`: 60-second ES256 tokens the Super Admin sends on every connector call. Products verify them with the Super Admin's public key and a `ReplayStore` backed by their own database (a TTL collection keyed by `jti`).
- `requirePlatformAdmin(options, scopes)`: Express middleware that verifies the token, checks scopes and puts the claims on `res.locals.platformAdmin`.
- `signProductRequest` / `verifyProductRequest`: tokens products sign with their own key when they post events to the Super Admin. The token carries a SHA-256 of the body.
- `PLATFORM_PERMISSIONS`: the permission strings, used as connector scopes.

Product setup (phase 1):

```ts
import { publicKeyResolver, parsePublicKeys, requirePlatformAdmin } from "@da-orbit/platform-connector";

const guard = requirePlatformAdmin({
  audience: "quantalog",
  keys: publicKeyResolver(parsePublicKeys(process.env.PLATFORM_PUBLIC_KEYS)),
  replay: mongoReplayStore,
});

router.get("/users", guard(["users:read"]), handler);
```

`PLATFORM_PUBLIC_KEYS` is a JSON object of `kid` to the base64 PEM printed by `npm run keys:generate`. The Super Admin also serves it at `/api/distribution/jwks`.
