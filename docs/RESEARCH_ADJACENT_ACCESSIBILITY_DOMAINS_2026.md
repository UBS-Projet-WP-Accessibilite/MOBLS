# Adjacent accessibility research baseline

Status: targeted state-of-the-art review, updated 2026-07-28.

This document extends the dedicated [color-vision research baseline](RESEARCH_CVD_STATE_OF_ART_2026.md) into other domains that already intersect the MOBLS feature set: reading and dyslexia, speech support, cognitive accessibility, motion and photosensitivity, migraine and visual comfort, low vision, motor access, Braille and AAC.

## Product boundary

MOBLS is an optional visitor preference layer and an authoring assistant. It cannot repair inaccessible source content, certify medical benefit, emulate an assistive technology, or guarantee WCAG conformance.

The research supports three distinct product functions:

1. **Honor system preferences before effects start**, especially reduced motion, forced colors, contrast and color scheme.
2. **Offer reversible personal controls** for layout, focus, tint, contrast, speech and distraction reduction.
3. **Help authors prevent source defects**, such as flashing content, color-only information, fixed layouts, missing structure and inaccessible charts.

Claims must be narrower than implementation names. “Comfort preference”, “reading layout”, “warm tint” and “attempt to reduce” are defensible descriptions. “Prevents migraine”, “blocks flashes”, “treats dyslexia”, “protects eyesight” and “makes the site accessible” are not.

## Evidence map and MOBLS decisions

| Domain | Research signal | Current MOBLS surface | Product decision |
| --- | --- | --- | --- |
| Text spacing and reading layout | Strong standards basis; controlled dyslexia evidence supports spacing as one useful variable, not one universal preset | Dyslexia controls for size, line/letter/word/paragraph spacing and line length | Promote as **Reading layout**, preserve independent controls and reversible presets |
| Specialized dyslexia fonts | Mixed to negative evidence for a unique benefit; preference can still vary | OpenDyslexic and other font choices | Keep as optional font preferences, with no efficacy claim and no “best font” default |
| Text-to-speech | Meta-analysis indicates a small positive average effect with substantial heterogeneity | Selection and full-page reading, rate and voice controls | Retain as reading support; add synchronized highlighting, robust pause/resume and explicit browser/device voice disclosure |
| Reader/focus modes | Browser reader-view studies and cognitive guidance support simplified presentation, clear hierarchy and reduced distractions | Reading guide, text-only mode, hide images, page structure, reduce distractions | Consolidate into a reversible reader workspace; never remove meaning, form state or accessible names |
| Motion sensitivity | Strong platform and standards basis for honoring `prefers-reduced-motion` | Reduction of visual triggers and system-preference integration | Apply system preference before animation starts; provide a direct override without claiming to “force” the media feature |
| Photosensitive seizures | Strong safety consensus and WCAG thresholds; reactive detection is too late to guarantee prevention | “Detect and block flashes” and brightness monitoring | Treat as a high-risk experimental mitigation, not protection; prioritize author-time prevention and threshold testing |
| Migraine and photophobia | Light intensity, flicker, patterns and spectral composition can matter, but response is individual | Amber filter, visual-comfort themes, brightness modes | Offer neutral comfort/tint choices; do not prescribe amber, green or dark mode as a universal migraine treatment |
| Blue-light filtering | Current systematic reviews do not support broad digital-eye-strain or sleep claims | “Blue light” brightness mode and amber-filter copy | Rename to **Warm tint** or **Reduced blue appearance**; make no eye-protection, sleep or strain claim |
| Low vision, zoom and polarity | Strong standards basis for reflow and user-controlled magnification; polarity preferences vary | Brightness modes, contrast, text sizing, cursor aids | Protect native zoom/reflow and forced colors; do not position dark mode as universally more readable |
| Motor access | Strong standards basis for target size and operability; coarse-pointer users benefit from larger targets | Buttons, cursor and widget controls | Keep the 24 CSS px WCAG floor, target 44–48 CSS px for primary coarse-pointer controls where layout permits |
| Braille | Braille is a tactile writing system with language- and grade-specific translation | Visual contracted/uncontracted Braille demonstrations | Keep explicitly educational; use authoritative tables for any real translation/export and never call a visual rendering accessible Braille output |
| AAC and symbols | Emerging web semantics rely on author-supplied purpose metadata and stable symbol vocabularies | No dedicated AAC transformation | Track W3C Adapt/Personalization work; avoid guessing symbols from arbitrary page text |
| Automatic simplification | Promising research, but risk of information loss, ambiguity and domain-specific harm remains | Dictionary/glossary and text-only features | Prefer author glossaries and optional side-by-side explanations; prohibit silent replacement of legal, medical or transactional content |

## 1. Reading, dyslexia and typography

### What is established

[Zorzi et al. (2012)](https://pubmed.ncbi.nlm.nih.gov/22665803/) found that extra-large letter spacing improved reading performance in Italian and French children with dyslexia. This supports adjustable spacing, but not a universal “dyslexia mode”: the intervention, population and reading material were specific.

The [WCAG 2.2 text-spacing criterion](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing) requires content to tolerate user overrides of line height, paragraph spacing, letter spacing and word spacing without loss of content or functionality. That is a robust engineering target independent of diagnosis.

Evidence for specialized fonts is weaker. A study of 170 children found no reading benefit from the Dyslexie font over common alternatives ([Kuster et al., 2018](https://link.springer.com/article/10.1007/s11881-017-0154-6)). An eye-tracking study with 48 participants found that font presentation affects readability, but did not establish a specialized font as a universal solution ([Rello and Baeza-Yates, 2013](https://doi.org/10.1145/2513383.2513447)). The [British Dyslexia Association style guide](https://cdn.bdadyslexia.org.uk/uploads/documents/Advice/style-guide/BDA-Style-Guide-2023.pdf?v=1680084017) similarly emphasizes readable layout, spacing, headings, plain language and user choice rather than a medicalized font switch.

### MOBLS decision

- Rename or subtitle the current “Dyslexia” group as **Reading layout and highlighting**.
- Keep specialized fonts as explicit choices, not as the default or a promised treatment.
- Preserve direct numeric controls for text size, line height, letter/word spacing and line length.
- Add calibrated presets only as starting points, with every constituent value visible and editable.
- Test reflow, clipping, sticky headers, dialogs, tables, code, vertical writing and bidirectional text at every extreme.
- Do not remove bold or italics globally when they convey hierarchy or semantics; offer a reversible visual reduction that preserves the underlying markup.

## 2. Read aloud and synchronized reading

A meta-analysis covering 22 studies and 2,942 participants found a small positive mean effect for text-to-speech/read-aloud tools, with high heterogeneity and a publication-bias-adjusted estimate of approximately 0.24 standard deviations ([Wood et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5494021/)). A 2023 study of children with reading and language difficulties found benefits were more evident for the dyslexia-only group and noted that text highlighting still needed further study ([Keelor et al., 2023](https://pubmed.ncbi.nlm.nih.gov/37119436/)).

The browser [SpeechSynthesis API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) exposes voices available on the current device/browser; availability, language quality, boundary events and whether a voice is local or remote vary by platform.

### MOBLS decision

- Keep the explicit statement that MOBLS read-aloud is not a screen reader.
- Add sentence/word highlighting only when boundary events are reliable; fall back to sentence-level state without inventing timing.
- Preserve semantic order, language changes, punctuation and alternative text policy.
- Provide pause/resume/stop, current-sentence recovery and a visible reading position.
- Disclose that available voices depend on the browser/device and may be implemented by the operating system or a remote service.
- Never auto-start speech.
- Validate with keyboard-only users and screen-reader users to ensure the feature does not create competing announcements.

## 3. Reader views and cognitive accessibility

A study of browser reader views involving 391 participants, including 42 people reporting dyslexia, found an average reading-speed improvement of about 5% plus better perceived readability and visual appeal ([Microsoft Research](https://www.microsoft.com/en-us/research/publication/the-impact-of-web-browser-reader-views-on-reading-speed-and-user-experience/?lang=ko-kr)). This is evidence for a cleaner presentation, not permission to discard content or interaction.

The W3C note [Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/) emphasizes familiar patterns, clear language and layout, help with complex tasks, and testing with people with cognitive and learning disabilities. These needs extend beyond a single WCAG conformance claim.

### MOBLS decision

Build a coherent **Reader workspace** from the current reading guide, text-only, page-structure, hide-images, dictionary and distraction-reduction features:

- retain the original DOM and accessibility tree;
- expose headings, landmarks and reading progress;
- preserve form controls, validation, status messages, tables and media alternatives;
- let users reveal hidden images/content in place;
- never infer that decorative-looking content is semantically disposable;
- provide one-command restoration and no irreversible content mutation.

For simplification, start with author-provided definitions and summaries. W3C personalization work depends on explicit semantics rather than guessing user needs from arbitrary text ([Personalization Semantics Content Module](https://www.w3.org/TR/2021/WD-personalization-semantics-content-1.0-20210812/)). Machine-generated plain-language alternatives should remain a laboratory feature: side-by-side, provenance-labelled, opt-in and blocked from silently replacing legal, medical, financial or transactional text.

## 4. Motion, flashing content and seizure safety

The platform signal [`prefers-reduced-motion`](https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion) exists so content can avoid non-essential motion when the user has requested it. The preference should be honored before an animation begins; a control that appears after page load is not equivalent.

WCAG 2.2 requires either no content that flashes more than three times per second or compliance with the general and red-flash thresholds ([SC 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold)). W3C explicitly warns that letting users turn flashing off can be too late because the triggering content is already visible. The broader [Seizures and Physical Reactions guidance](https://www.w3.org/WAI/WCAG22/Understanding/seizures-and-physical-reactions.html) prioritizes avoiding known triggers rather than relying on warnings.

The 2026 Epilepsy Foundation consensus review describes visually provoked seizures in relation to flashing light and patterns and provides updated practical recommendations ([Fisher et al., 2026](https://pubmed.ncbi.nlm.nih.gov/41283196/)).

### Critical MOBLS safety finding

The current public phrase **“Detect and block flashes”** is stronger than a client-side brightness monitor can justify. A reactive sampler can miss:

- the first hazardous flash;
- content rendered in cross-origin iframes, video, canvas, WebGL or WebGPU;
- spatial patterns that are provocative without a large average-brightness change;
- red-flash thresholds;
- compositor and display-level behavior outside the DOM.

Therefore:

1. Do not market the feature as seizure protection or standards compliance.
2. Rename it to an explicitly experimental mitigation such as **Dim sudden visual changes (experimental)**.
3. Keep it off by default unless a validated low-risk pre-render strategy exists.
4. Add author-time analysis for animations, autoplay, GIF/video and flash thresholds.
5. Treat any automated runtime intervention as a last-resort comfort layer, never as a substitute for removing unsafe source content.

The current “Force `prefers-reduced-motion`” wording should also change: page JavaScript cannot change the user-agent media feature. MOBLS can **reduce page motion** and **honor the system preference**.

## 5. Migraine, photophobia and visual comfort

Photophobia is multidimensional. Research reviews identify brightness, flicker, patterns and spectral composition as relevant, with substantial individual variation ([Digre and Brennan, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8497413/)).

Under controlled full-field light exposure, green light exacerbated migraine headache significantly less than white, blue, amber or red in one study ([Noseda et al., 2016](https://pubmed.ncbi.nlm.nih.gov/27190022/)). Trials of precision tints and narrow-band filters report possible benefit for some participants ([Wilkins et al., 2002](https://pubmed.ncbi.nlm.nih.gov/12421156/); [Hoggan et al., 2016](https://pubmed.ncbi.nlm.nih.gov/26935748/)). These findings do not establish that a generic CSS amber or green overlay on an uncharacterized display prevents migraine.

### MOBLS decision

- Retitle the section **Visual comfort and light sensitivity**, not “migraine treatment”.
- Offer warm, neutral, low-luminance and user-selected tint/brightness controls.
- Avoid a recommended universal color.
- Keep pattern and motion controls adjacent because hue is only one possible trigger.
- Describe all modes as personal preferences and advise users to follow clinical guidance where relevant.
- Human evaluation must record display, brightness, ambient light, migraine/light-sensitivity status and adverse events.

## 6. Blue-light and night modes

A 2023 Cochrane review concluded that blue-light-filtering spectacle lenses may not reduce short-term digital eye strain and that evidence for sleep and retinal outcomes is uncertain ([Cochrane](https://www.cochrane.org/evidence/CD013244_blue-light-filtering-spectacle-lenses-visual-performance-macular-back-part-eye-protection-and)). A systematic review of young screen users similarly found that blue-light filters did not appear to prevent digital eye strain ([Singh et al., 2023](https://pubmed.ncbi.nlm.nih.gov/36977430/)).

This does not prohibit a warm display preference. It prohibits translating the visual effect into an unsubstantiated health claim.

### MOBLS decision

- Rename **Blue light** to **Warm tint**.
- Replace “reduce blue light” with “apply a warmer color tint”.
- Do not claim eye protection, improved sleep, retinal protection or prevention of digital eye strain.
- Ensure the tint does not reduce essential contrast or distort author diagnostics.

## 7. Low vision, zoom, contrast and polarity

[WCAG reflow](https://www.w3.org/WAI/WCAG21/Understanding/reflow) requires content to work without two-dimensional scrolling at an equivalent 320 CSS px viewport, generally corresponding to 400% zoom on a 1280 CSS px wide desktop viewport. The [W3C low-vision requirements](https://www.w3.org/TR/low-vision-needs/) stress that needs can conflict: some users require large magnification, while others with restricted fields of view prefer smaller content. Individualization is therefore a requirement, not a nice-to-have.

Light/dark polarity is also not universal. Controlled studies have often found positive polarity advantageous for visual performance in typical conditions ([Buchner and Baumgartner, 2007](https://www.tandfonline.com/doi/abs/10.1080/00140130701306413); [Piepenbrock et al., 2014](https://pubmed.ncbi.nlm.nih.gov/19562598/)), while individual comfort and low-vision needs still vary.

### MOBLS decision

- Respect `forced-colors`, `prefers-contrast` and `prefers-color-scheme` before custom themes.
- Keep light, dark and contrast modes as peer choices; do not label one “best”.
- Prefer browser zoom and layout reflow over CSS transforms.
- Preserve horizontal scrolling for genuinely two-dimensional content such as large data tables, maps and diagrams, while keeping surrounding content reflowable.
- Test 200% and 400% zoom, text-only zoom, narrow viewport, forced colors and large system text.

## 8. Motor access, targets and cursor support

[WCAG 2.2 SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) establishes a 24 by 24 CSS px minimum target size with exceptions. Mobile platform guidance commonly recommends a larger touch target; Android uses at least 48 dp as a practical target ([Android Accessibility Help](https://support.google.com/accessibility/android/answer/7101858)).

Research involving people with motor impairments confirms that touch accuracy and movement characteristics differ across users and devices ([Findlater et al., 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3572909/)).

### MOBLS decision

- Retain 24 CSS px as the absolute conformance floor.
- Use 44–48 CSS px primary controls when `pointer: coarse` or when the panel has room.
- Keep spacing between adjacent targets; a large visual icon does not compensate for a small hit area.
- Offer cursor size/halo as a preference, but do not obscure the insertion point, focus indicator or target label.
- Ensure every pointer action has a keyboard-equivalent route and does not depend on path-based gestures.

## 9. Braille and AAC

Braille translation depends on language, grade and code. [World Braille Usage](https://www.perkins.org/resource/world-braille-usage/) documents international language/code differences. [Liblouis](https://liblouis.io/documentation/liblouis/index.html) is a maintained open-source translation and back-translation system with extensive tables, but integration would require table validation, licensing, packaging and performance review.

The current MOBLS visual contracted/uncontracted examples should remain clearly labelled as demonstrations. A screen representation is not tactile Braille and is not a replacement for refreshable Braille display support.

For AAC, the W3C [Adapt Symbols Module](https://www.w3.org/TR/adapt-symbols/) explores author-supplied semantics that can map controls and concepts to symbol sets. Automatically assigning pictograms from arbitrary words is too ambiguous for production.

### MOBLS decision

- Preserve semantic HTML and accessible names so platform screen readers and Braille displays receive usable content.
- If translation is added, select an explicit language/code/table and expose the source text.
- Treat Liblouis as a separate, reviewed integration candidate rather than copying ad hoc mappings.
- Track AAC semantics and offer authoring guidance before attempting visitor-side symbol replacement.

## 10. High-value adjacent authoring domains

MOBLS can create more durable value by finding defects before visitors need a widget:

- **Data visualization:** flag color-only series, inaccessible canvas charts, missing table alternatives, low-contrast annotations and interaction that only works on hover.
- **Media:** flag autoplay, missing captions/transcripts, inaccessible custom controls and speech-obscuring background audio.
- **Structure:** flag heading/landmark discontinuities, ambiguous links, missing labels, status messages and reading-order problems.
- **Reflow:** run fixed-width, overflow and 400% zoom fixtures.
- **Language:** flag missing page/phrase language and unexplained specialist terms.
- **Input:** flag drag-only actions, small or crowded targets, time limits and destructive actions without confirmation.

These checks should provide evidence and source locations, not one-click claims that a page has been made compliant.

## Immediate product-copy corrections

| Current wording | Risk | Research-aligned wording |
| --- | --- | --- |
| Dyslexia | Implies a condition-specific treatment | Reading layout and highlighting |
| Enable amber filter to reduce blue light | Converts a tint into a health-adjacent mechanism | Apply a warm amber tint |
| Blue light | Implies a health-protection mode | Warm tint |
| Migraine | Implies diagnosis-specific efficacy | Visual comfort and light sensitivity |
| Detect and block flashes | Cannot guarantee pre-exposure prevention or coverage | Dim sudden visual changes (experimental) |
| Force `prefers-reduced-motion` | A page cannot change the user-agent preference | Reduce page motion / Honor system reduced-motion preference |
| Braille converter | Could imply tactile or standards-valid output | Visual Braille demonstration, unless backed by a validated language table |

## Ordered research and implementation lots

| Lot | Scope | AI effort | Required proof gate | Human or external boundary |
| --- | --- | --- | --- | --- |
| A0 — Safety and copy | Replace medical/protection wording; separate preference, simulation and authoring claims | Small | Copy contract tests, translations, screenshots, no stale public strings | Product/legal review for health-adjacent wording |
| A1 — System-first preferences | Apply reduced motion, forced colors, contrast and color scheme before visual effects initialize | Medium | Cold-load browser fixtures with emulated system media; no first-frame motion/flash | OS/browser matrix and photosensitivity safety review |
| A2 — Reading layout | Consolidate spacing, line length and font controls under Reading layout; preserve direct values | Medium | WCAG spacing extremes, 200/400% zoom, reflow, RTL, forms, tables, reset | Dyslexic and low-vision participant review |
| A3 — Reader and speech | Coherent reader workspace, reliable pause/resume, optional synchronized highlighting | Large | Semantic-order corpus, selection changes, language switches, browser voice matrix, AT coexistence | Screen-reader and reading-disability study; voice privacy disclosure |
| A4 — Motion/flash author lab | Source-time animation inventory and threshold-oriented media analysis | Large | Known-safe/unsafe corpus, canvas/video limitations reported, false-negative tracking | Independent photosensitivity expert; no safety certification from tests alone |
| A5 — Author diagnostics | Reflow, color-only, charts, media, structure, language and input checks | Large | Red-capable fixtures for each rule; exact source evidence; false-positive corpus | Human accessibility audit remains required |
| A6 — Cognitive content | Author glossary, summaries and familiar-pattern guidance; side-by-side simplification experiment | Medium | Original always recoverable, provenance, semantic diff, harmful-domain blocks | People with cognitive disabilities, content owners and domain experts |
| A7 — Braille/AAC | Validate Liblouis table path and track W3C Adapt semantics | Medium | Language/grade fixtures, licensing and bundle review, assistive-technology interoperability | Braille readers, transcribers and AAC users select acceptable behavior |
| A8 — Outcome study | Compare task completion, errors, preference, fatigue and adverse effects across features | Human-led | Preregistered tasks, characterized devices, retained failures, subgroup reporting | Ethics/privacy, recruitment and clinical boundaries |

## Recommended product sequence

1. **Correct the flash, migraine, blue-light, dyslexia and reduced-motion claims.**
2. **Honor system preferences at first render.**
3. **Strengthen reading layout, reflow and reset behavior.**
4. **Improve read-aloud reliability and highlighting without competing with assistive technologies.**
5. **Invest in author diagnostics**, particularly motion/flash, charts, reflow and structural semantics.
6. **Keep automatic simplification, AAC transformation and real Braille translation in a research lab** until their semantic, human and licensing gates are met.

## Validation contract

Automated evidence:

- cold-load system-preference fixtures;
- no motion before reduced-motion handling;
- WCAG text-spacing extremes and 400% reflow;
- forced-colors and contrast interoperability;
- keyboard, switch-like sequential navigation and coarse-pointer target checks;
- speech order, language, pause/resume, cancellation and reset;
- known flash/motion corpus with explicit unsupported-surface reporting;
- full restoration after every visitor preference;
- no mutation of the MOBLS panel, accessibility tree or source content.

Human evidence:

- separate cohorts rather than one undifferentiated “disabled users” group;
- task completion, errors, comprehension and time, not preference alone;
- comfort, fatigue, adverse events and abandonment;
- assistive technology, operating system, browser, display, zoom and ambient-light context;
- original-versus-adapted comparison;
- failures retained as permanent regression and research cases.

Compilation, unit tests, automated accessibility scans and green browser fixtures are technical proof only. They do not establish medical safety, accessibility conformance, comprehension benefit or production suitability.
