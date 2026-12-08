# Visual direction

The supplied brief and the 2026-09-22 revision define the design: a quiet bilingual portfolio, generous spacing, an ice-brick display, and the original character responding to visitors. The current public navigation is Work / About / Résumé, with language and theme controls and the existing contact entry. Play and its invitation/CTA are retired.

Tokens: snow #F4F8FC, frost #E6F1FB, ice #AED0EF, blue #477CAC, ink #172C40, secondary #526A80. Dark uses deep ocean backgrounds and readable pale blue text. Local Manrope variable font for English with complete system CJK fallbacks. Restrained mono only for useful small labels.

Desktop: a left-aligned editorial introduction and a complete, oversized character on an ice-brick plinth to its right. Original solid geometry, cylindrical studs and translucent edge highlights carry the visual identity. Content uses open rows and different-sized illustrative project canvases rather than an all-purpose card grid. Mobile follows DOM order and preserves the entire character.

```
name / mark          Work About Résumé    language theme
large introduction             full character
context + two actions          studded ice plinth
selected work       project concepts + careful descriptions
about / experience
contact
```

The character uses registered 720×960 body, head, upper-arm, forearm and hand layers from the supplied front image. Pressing the figure starts a 3.4-second greeting. The shoulder lifts, the elbow bends and the wrist waves twice before the joints settle. The feet stay on the ice. The open hand and bending sleeve use local derivatives of the character artwork. See the [motion review and recordings](reports/avatar-polish/review.md).

On arrival the figure stays idle. Click, tap, Enter and Space activate the same character button. Repeated input is ignored until the joints reset. The header pause control stops ambient breathing and background motion while the greeting remains available. Reduced motion gives a short static acknowledgement. Leaving the viewport, hiding the document or printing cancels an active gesture. The complete front image remains available while the rig loads or if it fails.

The sleeve atlas stores cloth shapes at two-degree elbow intervals. Between those angles, a native transform keeps the shoulder fixed and the cuff aligned to the moving wrist. The elbow and sleeve share the same foreshortening curve during the lift and return. The browser regression samples the two attachment points every 2 ms and allows half a pixel in the original 720×960 drawing. See [avatar.spec.ts](../tests/avatar.spec.ts).

High-resolution originals and pose references stay private. The site ships responsive front images, a head portrait and optimized rig assets. The [asset record](REVISION-ASSETS.md) describes the original layers and the [visual sources](VISUAL-SOURCES.md) identify the later hand and sleeve derivatives.

Project cases distinguish illustrations from sourced screenshots and replay footage. The [content record](CONTENT_FACTS.md) identifies the public evidence for each case. WebGL enhances the ice-brick plinth while readable static content and the SVG scene fallback remain available.
