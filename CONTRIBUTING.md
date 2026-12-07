# Contributing to spice-web

Thank you for helping improve SPICE. This repository is licensed under the Apache License 2.0 (see [LICENSE](LICENSE)).

## Before you start

- Look for an existing issue, or open one, before you write code. Every pull request refers to an issue.
- For security problems, do not open a public issue. Follow [SECURITY.md](SECURITY.md).
- Never include real patient data, credentials, keys or tokens in issues, pull requests, fixtures or logs. Use synthetic data.
- Be respectful. This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Making a change

1. Fork the repository and branch from `main`.
2. Keep the change focused, and add or update tests where the change affects behaviour.
3. Build and test as described in the [README](README.md) and make sure the checks pass.
4. Open a pull request that says `Refs #<issue>` (or `Fixes #<issue>`) and describes what and why.

## Sign your commits (DCO)

We use the [Developer Certificate of Origin](DCO) (DCO) instead of a contributor license agreement. By signing off, you certify that you wrote the change or have the right to submit it under the repository's license. Add a sign-off to every commit:

```bash
git commit -s -m "Describe the change"
```

This adds a `Signed-off-by: Your Name <you@example.com>` line that matches your Git author details. To add it to existing commits, use `git rebase --signoff main` and force-push your branch. A pull request check reports commits that are missing the sign-off.

Under Apache License 2.0, section 5, your contribution is licensed under the same terms as the rest of the repository.
