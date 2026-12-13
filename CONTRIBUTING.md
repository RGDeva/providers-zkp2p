# Contributing

Use this repository for improvements specific to the RGDeva fork. Check the upstream project for changes that belong in the shared provider package.

## Prepare a change

1. Create a branch from the current `main`.
2. Keep each change to one provider or a single maintenance task. Put provider templates in their provider directory. When adding, moving, or removing a template, update `providers.json` in the same change to keep the package manifest in sync.
3. Follow the [developer quickstart and provider configuration guide](README.md#developer-quickstart) for local setup. Use synthetic examples for validation and review materials.
4. Run `npm pack --dry-run --ignore-scripts` and confirm that the manifest and intended templates appear in the output when changing the package layout.
5. Open a pull request against this fork's `main`. Describe the files affected, how you checked the change, and any validation still pending.

Use the issue template for ordinary bugs. Use the [security policy](SECURITY.md) if a report involves exposure of sensitive data or a security weakness.
