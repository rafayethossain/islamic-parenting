"""WCAG 2.2 contrast checker for the site's design tokens.

Covers:
- SC 1.4.3 Contrast (Minimum): normal text >= 4.5:1, large text >= 3:1
- SC 1.4.11 Non-text Contrast: control boundaries and meaningful graphics >= 3:1

Decorative borders/dividers are exempt from SC 1.4.11, so they are reported
separately as informational and do not fail the run.

Run: python tasks/contrast_check.py
Exit code 1 if any required pair fails.
"""


def srgb_to_lin(c):
    c = c / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(hex_color):
    h = hex_color.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * srgb_to_lin(r) + 0.7152 * srgb_to_lin(g) + 0.0722 * srgb_to_lin(b)


def ratio(fg, bg):
    a, b = luminance(fg), luminance(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


# label, foreground, background, minimum ratio
REQUIRED = [
    # --- Light theme, text (SC 1.4.3) ---
    ('light: body text on page bg',        '#1F2A26', '#FBF8F3', 4.5),
    ('light: muted text on page bg',       '#4D5A56', '#FBF8F3', 4.5),
    ('light: green accent on page bg',     '#245240', '#FBF8F3', 4.5),
    ('light: gold accent on page bg',      '#8A6420', '#FBF8F3', 4.5),
    ('light: body text on card surface',   '#1F2A26', '#FFFFFF', 4.5),
    ('light: muted text on surface-alt',   '#4D5A56', '#F3EFE8', 4.5),
    ('light: green accent on card',        '#245240', '#FFFFFF', 4.5),
    ('light: gold accent on card',         '#8A6420', '#FFFFFF', 4.5),
    # --- Light theme, controls (SC 1.4.11) ---
    ('light: control border on page bg',   '#8F8776', '#FBF8F3', 3.0),
    ('light: control border on card',      '#8F8776', '#FFFFFF', 3.0),
    ('light: habit cell border on sidebar', '#8F8776', '#F6F2EA', 3.0),
    # --- Dark theme, text (SC 1.4.3) ---
    ('dark: body text on page bg',         '#EDF2EF', '#121614', 4.5),
    ('dark: muted text on page bg',        '#C7D2CD', '#121614', 4.5),
    ('dark: green accent on page bg',      '#7FC7A5', '#121614', 4.5),
    ('dark: gold accent on page bg',       '#E3C67A', '#121614', 4.5),
    ('dark: body text on card surface',    '#EDF2EF', '#1A201D', 4.5),
    ('dark: muted text on surface-alt',    '#C7D2CD', '#202825', 4.5),
    ('dark: green accent on card',         '#7FC7A5', '#1A201D', 4.5),
    ('dark: gold accent on card',          '#E3C67A', '#1A201D', 4.5),
    # --- Dark theme, controls (SC 1.4.11) ---
    ('dark: control border on page bg',    '#62746C', '#121614', 3.0),
    ('dark: control border on quiz bg',    '#62746C', '#202825', 3.0),
    # --- Diagram strokes (meaningful graphics) ---
    ('light: diagram green stroke',        '#245240', '#F6F2EA', 3.0),
    ('light: diagram gold stroke',         '#8A6420', '#F6F2EA', 3.0),
    ('dark: diagram green stroke',         '#7FC7A5', '#202825', 3.0),
    ('dark: diagram gold stroke',          '#D4AF63', '#202825', 3.0),
]

# Reported for awareness only; decorative, exempt from SC 1.4.11.
INFORMATIONAL = [
    ('light: decorative divider',          '#D8D2C7', '#FBF8F3'),
    ('light: decorative gold ornament',    '#C7A45A', '#FBF8F3'),
    ('dark: decorative divider',           '#34403B', '#121614'),
]


def main():
    failures = 0
    print(f"{'Pair':40} {'Ratio':>6}  {'Min':>4}  Result")
    print('-' * 64)
    for label, fg, bg, need in REQUIRED:
        r = ratio(fg, bg)
        ok = r >= need
        if not ok:
            failures += 1
        print(f'{label:40} {r:6.2f}  {need:4.1f}  {"PASS" if ok else "FAIL"}')

    print('-' * 64)
    print(f'{len(REQUIRED) - failures}/{len(REQUIRED)} required pairs pass')

    print('\nDecorative (exempt from SC 1.4.11, informational only)')
    print('-' * 64)
    for label, fg, bg in INFORMATIONAL:
        print(f'{label:40} {ratio(fg, bg):6.2f}')

    return 1 if failures else 0


if __name__ == '__main__':
    raise SystemExit(main())
