# Project documentation

This directory contains maintained documentation. Production builds go to the ignored dist directory and are deployed through GitHub Actions.

- [Build and deployment](deployment.md)
- [Design system](DESIGN_SYSTEM.md)
- [Code conventions](CODE_CONVENTIONS.md)
- [Agent instructions](../AGENTS.md)
- [Chameleon game](../src/pages/microapps/chameleon/README.md)

## Local component catalogue

Storybook configuration lives in storybook-config. Local-only catalogue sources live in ignored catalogue.local. Run npm run storybook to preview them, or npm run build-storybook to generate the ignored storybook directory here. These files are separate from the portfolio deployment in dist.
