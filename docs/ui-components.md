# UI Components

The frontend follows Laravel's official React starter kit conventions:

- Base primitives live in `resources/js/components/ui` (`Button`, `Input`, `Label`, `Card`, `Dialog`, `Spinner`, etc.).
- Shared section containers live in `resources/js/components/common` (prefer `SectionCard` for settings and structured page sections instead of repeating border/header/footer divs).
- Shared form patterns live in `resources/js/components/forms` (prefer `FormField` for consistent label, input, and validation error spacing).
- Larger composed blocks, tables, and modals belong in `blocks/`, `tables/`, and `modals/`.
- Shared TypeScript types live in `resources/js/types`.

The project is shadcn/ui-compatible. Avoid per-page font-size or height overrides on `Input`, `Label`, and `Button` so forms and controls stay uniform across all screens.
