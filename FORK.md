# About this fork

This fork changes only the login app (`apps/login`). Everything else is upstream ZITADEL.

- **Branches:** `login/v<version>` starts at the upstream tag `v<version>` and carries the login
  changes on top.
- **Images:** a tag `login-v<version>-<n>` on such a branch publishes
  `ghcr.io/znlzn/zitadel-login:v<version>-<n>` (linux/amd64 and linux/arm64) through
  `.github/workflows/login-image.yml`. Run it with the ZITADEL `v<version>` API it was built from.
- **Changes:** optional page layout settings, all off by default, so without them the image
  behaves like the official one. See "Page Layout Options" in
  [apps/login/THEME_CUSTOMIZATION.md](apps/login/THEME_CUSTOMIZATION.md).
- **Upgrading:** create `login/v<new>` from the new upstream tag, cherry-pick the commits of the
  previous `login/*` branch, and tag `login-v<new>-1`.

The login app is MIT-licensed (`apps/login/LICENSE`); the rest of the repository keeps
upstream's licensing (`LICENSING.md`).
