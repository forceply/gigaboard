## 1. Registry and integration
- [x] Verify published GigaChess 0.10.0 integrity and pin the exact manifest/lock.
- [x] Keep the existing single external engine and preserve Board96/moves2 identity.

## 2. Qualification
- [x] Run hosted lint, typecheck, full tests, package, size, visual and benchmark checks; repeated unallocated Mac Chromium cancellation explicitly accepted, no executed failures.
- [x] Verify actual packed archive in clean React 18 and React 19 consumers; test SSR labels, illegal native move rejection, Board96 roundtrip and dependency deduplication.
- [x] Record exact candidate evidence and current npm release boundary; update README/changelog.
- [ ] Merge qualified source update and publish exact owner-authorized 1.10.2; verify registry archive.
