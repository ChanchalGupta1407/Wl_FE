# WorkLeisure Design DNA for Stitch

This document defines the Design DNA for the **WorkLeisure Restaurant Dashboard**. Use these tokens and principles when generating new screens or components with Stitch to ensure visual consistency.

## 🎨 Color Palette (Teal Theme)

-   **Primary**: `#0d9488` (Teal-600) - Main brand color, used for primary actions, buttons, and accents.
-   **Secondary**: `#13c2b3` (Custom Teal) - Used for hovers and secondary elements.
-   **Tertiary**: `#2dd4bf` (Teal-400) - Used for soft accents and status indicators.
-   **Dark**: `#134e4a` (Teal-950) - Used for deep backgrounds and high contrast text.
-   **Light**: `#ccfbf1` (Teal-100) - background for subtle highlights.
-   **Backgrounds**:
    -   **Main Page**: `#ffffff` (White) or `#f9fafb` (Gray-50).
    -   **Card Surface**: `bg-white/60 backdrop-blur-2xl border border-white/40`.
-   **Gradients**:
    -   `custom-gradient`: `linear-gradient(to right, #20b08e, #1f3f2d)` (Official brand gradient).
    -   `teal-gradient`: `linear-gradient(to right, var(--teal-primary), var(--teal-secondary))`.

## 📐 Layout & Aesthetics

-   **Roundedness**: Extremely rounded. Use `rounded-3xl` for main cards and `rounded-xl` for smaller elements like icons or buttons.
-   **Glassmorphism**: Always use `backdrop-blur-2xl` and semi-transparent white backgrounds (`bg-white/60`) for cards.
-   **Shadows**: Use soft, large shadows. Default: `shadow-2xl shadow-slate-200/50`. Hover: `hover:shadow-teal-900/10`.
-   **Safe Areas**: Use `pb-safe` and `pt-safe` for mobile screens.

## ✨ Transitions & Animations

-   **Hover Effects**: Cards should scale slightly (`hover:-translate-y-1.5`) and increase shadow depth.
-   **Animations**: Use `animate-fade-in-up` for new elements appearing on the screen.
-   **Micro-animations**: Subtle glows (`blur-3xl`) and decorative gradient lines (e.g., `h-1 w-12 rounded-full bg-gradient-to-r from-[#0d9488] to-[#0d9488]/20`).

## 🧩 Component Patterns

-   **Dashboard Cards**: High-contrast labels (`uppercase tracking-[0.2em] text-slate-500/80`), bold values (`font-extrabold text-slate-900`), and a top-right icon in a colored box.
-   **Buttons**:
    -   Solid: `.btn-teal` (rounded, teal background).
    -   Outline: `.btn-teal-outline` (transparent, teal border).
-   **Icons**: Use the custom `Icon` component. Icons in cards usually have a `brightness(0) invert(1)` filter for white-on-color looks.

## 📝 Stitch Prompt Instructions (DNA Fragment)

> "Generate a screen using the WorkLeisure Premium Teal Design DNA. Use rounded-3xl cards with white/60 backdrop-blur-2xl styling. Primary colors are #0d9488 (Teal). Use font-extrabold for headers and uppercase tracking-[0.2em] for labels. Ensure a premium feel with soft shadows and subtle hover transitions."
