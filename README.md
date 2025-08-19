# PatternFly Form Validation Demo

## Run locally

```bash
npm install
npm run dev
```

Build:

```bash
npm run build && npm run preview
```

## Form fields and validation rules

- **Name**: required, must contain only lowercase letters `a-z` (regex `^[a-z]+$`).
- **Age**: required, positive integer (> 0). Input held as string and validated via `parsePositiveInteger`.
- **Body Type**: required. Options with AI compatibility flag:
  - Cyborg, Robot: AI compatible
  - Human, Animal: not AI compatible
- **Enhance using AI**: checkbox, disabled when the selected body type is not AI compatible. If a non-compatible body type is chosen after enabling, the checkbox is auto-reset to `false`.
- **Start & end dates**: dates are valid when either is empty or when `startDate < endDate` (strictly before).
  - If the same date is chosen for both fields, an explicit error message is shown: "End date must be after start date (cannot be the same day)".
- **Availability zones**: select between `1` or `2`. Changing this may reduce the max allowed compute per zone.
- **Computing power per zone**: numeric input constrained by availability zones:
  - If zones = 1: allowed range 1-10
  - If zones = 2: allowed range 1-5 (so total up to 10)

## Validation strategy

- Synchronous validations derived from component state using pure helper functions:
  - `isAlphaLowercase(name)` for name
  - `parsePositiveInteger(age)` for age
  - `compareIsoDates(start, end)` for dates ordering
- Inter-field dependency handling:
  - AI checkbox `disabled` depends on `bodyType.aiCompatible`.
  - On `bodyType` change to a non-compatible option, `enhanceUsingAi` is forced to `false`.
  - `computePerZone` `max` depends on `availabilityZones` (1→10, 2→5), with clamping on decrement/toggle.
- Overall form validity gates the Submit button, and contextual helper text explains any violations (including equal dates).

## Notes

- Built with Vite + React + TypeScript and PatternFly 5.
- For brevity, form submission is mocked with an alert. 