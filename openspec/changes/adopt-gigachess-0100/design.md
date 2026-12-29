# Design

GigaChess remains the single external rules engine. `tsup` continues to externalize `gigachess`; the npm dependency is exact, and the resolved lock entry must match the qualified released integrity. No runtime override, private archive, git dependency or vendored code.

Keep GigaBoard's package and release-please manifest at the existing published version until a separately approved version release. Main source can contain the qualified dependency update; the public registry archive remains immutable. Consumer apps must keep their existing published matching pair until a new GigaBoard package is released.

Qualification is non-publishing: standard CI, visual and size tests, paired performance workflows, actual packed consumer with exact npm GigaChess 0.10.0 and React 18/19, static board accessible labels and native Board96 legality. Keep all previous spoken-output limitations explicit. Real-device assistive technology is not implied by DOM tests.
