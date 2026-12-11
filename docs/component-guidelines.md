# Shared component guidelines

## Layers

1. `src/components/ui/` provides the central shadcn-style primitive layer. It uses Tailwind-compatible variants, CSS tokens and native browser controls/dialogs where those keep the interaction accessible and dependency-light.
2. `src/components/application/` provides repeated app patterns such as metric cards, result cards, input-with-suffix and loading/error/empty states.
3. `src/features/<id>/` composes shared components and owns app-specific domain logic.

Do not copy a shared control into a feature folder. Add an abstraction only when more than one real use case needs the same structure or behavior.

## UI primitives

The central entry point is `src/components/ui/index.ts`. It exports:

- Button, Input, Textarea, Label, Select, Checkbox, RadioGroup, Switch and Slider.
- Card, Tabs, Accordion, Separator and Badge.
- Tooltip, Popover, Dialog, Sheet, Drawer, DropdownMenu and Command.
- Table, Alert, AlertDialog, Skeleton, ScrollArea and toast provider/hook.

The primitives use native inputs, `details`, `dialog` and semantic roles where suitable. Avoid pulling in a second component runtime. Use controlled values for React forms and associate each input with a visible label. Dialogs must have a title, support Escape, keep focus within the modal and return focus to the trigger.

## Buttons and feedback

Use primary styling for one main action in a region. Choose secondary or outline for supporting actions, ghost for low-emphasis actions, destructive for irreversible/removal actions, and the link variant with `href` for navigation that reads as text. Icon-only controls need an accessible name. Disabled actions expose native disabled state. Set `loading` for an action in progress; the primitive disables the button and exposes `aria-busy`.

Use success, warning, information and destructive messages with a clear text label. Never communicate status by color alone. Loading states should announce progress without continuously interrupting a screen reader.

## Form and data patterns

Use `InputWithSuffix` for a value with a unit and `FormSection` for a related control group. Use `MetricCard` for a single important measurement, `ResultCard` for a primary output, `KeyValueList` for concise supporting values, and `BreakdownPanel` for a labeled calculation. Use `EmptyState`, `ErrorState` and `LoadingState` for all three asynchronous or filtered result states where applicable.

Numerical values should be formatted at display time. Keep raw domain values unrounded and use tabular numerals for changing data. Preserve the relationship between field labels, units and validation messages.

## Accessibility and testing

- Keep keyboard focus visible and predictable.
- Support keyboard and pointer interactions; avoid hover-only actions.
- Use 44px targets in comfortable/mobile density.
- Verify dialogs, tabs and menus with keyboard-only navigation.
- Check light and dark themes, narrow viewports and reduced motion.
- Include text alternatives for charts and non-text output.
- Add component examples to the UI Playground and behavior tests when a primitive has non-native interaction logic.
- Run the semantic token contrast checks in `pnpm test:unit`; these checks do not replace flow-level accessibility testing.
