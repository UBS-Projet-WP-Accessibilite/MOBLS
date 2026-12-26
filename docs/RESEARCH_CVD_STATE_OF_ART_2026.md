# Color-vision research baseline

Status: targeted state-of-the-art review, updated 2026-07-28.

## Product boundary

MOBLS must keep three functions separate:

1. **Author simulation** approximates how colors may be perceived with a color-vision deficiency.
2. **Visitor distinction aids** are optional visual preferences whose usefulness varies by person, content, screen and context.
3. **Native remediation** removes dependencies on color alone through labels, shapes, patterns, contours and accessible palettes.

No global filter may be described as a diagnosis, a restoration of normal color vision, or a substitute for accessible authoring and user testing.

## Simulation models

| Model | Useful scope | Evidence and limits | MOBLS decision |
| --- | --- | --- | --- |
| Brettel, Viénot & Mollon (1997), DOI [10.1364/JOSAA.14.002647](https://doi.org/10.1364/JOSAA.14.002647) | Protan, deutan and tritan dichromacy | Historical LMS half-plane model based on unilateral dichromat observations; no graded anomalous trichromacy | Reference for dichromatic extremes and first candidate for a dedicated tritan prototype |
| Viénot et al. (1999), DOI [10.1002/(SICI)1520-6378(199908)24:4<243::AID-COL5>3.0.CO;2-3](https://doi.org/10.1002/(SICI)1520-6378(199908)24:4%3C243::AID-COL5%3E3.0.CO;2-3) | Real-time screen simulation | Efficient linear approximation for older display assumptions | Secondary oracle, not the primary engine |
| Machado, Oliveira & Fernandes (2009), DOI [10.1109/TVCG.2009.113](https://doi.org/10.1109/TVCG.2009.113) | Graded protan/deutan anomalous trichromacy and dichromacy | Two-stage physiological/opponent model and FM100 human evaluation; older calibrated display, small groups; no validated tritanopia or achromatopsia model | Primary immediate author-simulation baseline for protan/deutan |
| Yaguchi et al. (2018), DOI [10.1364/JOSAA.35.00B278](https://doi.org/10.1364/JOSAA.35.00B278) | Red-green anomalous trichromacy | Psychophysical validation; more spectral input than a generic sRGB page provides | Scientific comparison oracle |
| Sun et al. (2025), DOI [10.1002/col.22992](https://doi.org/10.1002/col.22992) | Red-green dichromats and anomalous trichromats with a CIE 2006 observer | Recent pseudo-isochromatic and FM100 validation from one research line | Track and prototype outside production |
| Zhao et al. (2025), DOI [10.1016/j.optcom.2025.131961](https://doi.org/10.1016/j.optcom.2025.131961) | Comparative model evaluation | Machado and Yaguchi significantly outperform Yang; perceptual loss is not linear with model severity | Supports Machado while forbidding a medical “severity” label on a linear UI slider |

The current R1 implementation transcribes the published Machado 2010 Appendix A matrices for protan and deutan strengths 0.0–1.0. Intermediate UI values interpolate adjacent 0.1 tables as documented in the thesis. This engine is simulation infrastructure, not a public compensation filter.

## Compensation and daltonization

The main reviews—Ribeiro & Gomes, DOI [10.1145/3329118](https://doi.org/10.1145/3329118), and Zhu & Mao, DOI [10.1007/s00371-021-02240-0](https://doi.org/10.1007/s00371-021-02240-0)—show that contrast, naturalness, color consistency, personalization and runtime cost conflict. Metrics computed with the same simulator used to optimize an algorithm are not independent human proof.

Priority laboratory candidates:

- Zhu et al., degree-personalized contrast/naturalness optimization, DOI [10.1109/TMM.2021.3070108](https://doi.org/10.1109/TMM.2021.3070108).
- Xu et al., psychophysical index to cone-shift/gamut mapping, DOI [10.1364/OE.450808](https://doi.org/10.1364/OE.450808).
- Milić Keresteš et al., image-type and severity adaptation, DOI [10.1007/s10209-021-00847-7](https://doi.org/10.1007/s10209-021-00847-7).
- Zhou et al., fast degree-adaptive Lab recoloring, DOI [10.1007/s00371-024-03454-8](https://doi.org/10.1007/s00371-024-03454-8).
- Sidorchuk et al., primarily achromatic adjustment with strong naturalness preference but high CPU cost, DOI [10.3390/jimaging11070225](https://doi.org/10.3390/jimaging11070225).
- ColorAssist, a large CVD-annotated learning approach that is currently too heavy for the WordPress runtime, DOI [10.1109/TIP.2025.3602643](https://doi.org/10.1109/TIP.2025.3602643).

The current hue/saturation/contrast filters remain a fast comfort baseline. They must not be described as a diagnostic simulation or the best available compensation method.

## Video and temporal stability

A fixed matrix is stable between frames. Content-adaptive recoloring must have a separate temporal-coherence contract.

- Machado & Oliveira (2010), DOI [10.1111/j.1467-8659.2009.01701.x](https://doi.org/10.1111/j.1467-8659.2009.01701.x).
- Jeong et al. (2012), DOI [10.1109/TCE.2012.6227482](https://doi.org/10.1109/TCE.2012.6227482).
- Hu et al. (2019), DOI [10.1145/3355089.3356534](https://doi.org/10.1145/3355089.3356534).
- Ebelin et al. (2023), DOI [10.2312/egs.20231011](https://doi.org/10.2312/egs.20231011).

MOBLS must keep one transform for the duration of a video. Per-frame adaptation is blocked until flicker, correspondence and recovery tests exist.

## Validation contract

Automated evidence:

- identity at effect strength 0;
- published coefficients at tabulated strengths;
- deterministic interpolation;
- neutral-grey preservation;
- finite values, display-range clamping and unchanged alpha;
- fixed browser fixtures for text, photos, charts, SVG, canvas, video, iframes, transparency, fixed-position content, sRGB and Display-P3;
- no filtering of the MOBLS panel or managed exemptions;
- forced-colors interoperability and immediate reset.

Human evidence:

- task accuracy and completion time;
- naturalness, preference and fatigue;
- separate photos, interfaces, maps, charts and video;
- protan and deutan participants analyzed separately;
- characterized display/profile/ambient-light conditions;
- failures retained as a permanent corpus.

Ishihara may screen red-green confusion but cannot precisely calibrate type or degree. A product study should use supervised assessment such as anomaloscope, CAD, Cambridge Colour Test or FM100 where appropriate.

The 2022 systematic review and meta-analysis of 16 device studies, DOI [10.1002/hsr2.842](https://doi.org/10.1002/hsr2.842), found insufficient clinical evidence for broad improvement claims. Technical tests and simulation metrics therefore cannot close the human-benefit gate.

## Ordered research lots

1. **R0 — Product contract:** cautious labels, effect-strength terminology, no diagnostic or restoration claim.
2. **R1 — Author simulation core:** exact Machado protan/deutan tables, interpolation and deterministic unit tests.
3. **R2 — Author preview:** SVG `feColorMatrix`, explicit `linearRGB`, before/after control, fixed-layout and browser proof.
4. **R3 — Native authoring remediation:** color-only information detection plus label/pattern/outline/palette guidance aligned with [WCAG 2.2 SC 1.4.1](https://www.w3.org/TR/WCAG22/#use-of-color).
5. **R4 — Compensation laboratory:** compare the current baseline, simple difference addition, personalized optimization and achromatic adjustment on one corpus.
6. **R5 — Human gate:** task and preference study before any stronger public efficacy wording.
7. **R6 — Tritan/achromatopsia:** dedicated Brettel-based tritan prototype; retain grayscale as comfort, not a claimed physiological achromatopsia simulation.

