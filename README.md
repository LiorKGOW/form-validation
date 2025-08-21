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
- **Start & end dates**: valid when both are blank or when `startDate < endDate` (strictly before). Equality is invalid.
  - If the same date is chosen for both fields, an explicit error is shown: "End date must be after start date (cannot be the same day)".
  - If either date is invalid, submission is blocked and a specific error is shown per field (see below).
- **Availability zones**: select between `1` or `2`. Changing this may reduce the max allowed compute per zone.
- **Computing power per zone**: numeric input constrained by availability zones:
  - If zones = 1: allowed range 1-10
  - If zones = 2: allowed range 1-5 (so total up to 10)

## Date validation details

The app validates dates using `YYYY-MM-DD` ISO format and provides descriptive messages:

- **Format error** (not `YYYY-MM-DD`):
  - Message: "Date format is invalid. Use YYYY-MM-DD (e.g., 2025-09-08)."
- **Month out of range** (`MM` not in 01–12):
  - Message: "Month must be between 01 and 12."
- **Day out of range for month/year** (month-aware and leap-year-aware):
  - Example: `2025-09-31` → "September 2025 has 30 days; day must be 01-30."
  - Example: `2025-02-29` (non-leap year) → "February 2025 has 28 days; day must be 01-28. (February 29 is only valid in leap years)"
  - Example: `2024-02-30` (leap year but invalid day) → "February 2024 has 29 days; day must be 01-29."
- **Calendar fallback** (rare timezone/parsing anomalies):
  - Message: "Date is not a real calendar date."

Submission is disabled while any date field has an error or when `startDate` is not strictly before `endDate`.

## Validation strategy

- Synchronous validations derived from component state using pure helper functions:
  - `isAlphaLowercase(name)` for name
  - `parsePositiveInteger(age)` for age
  - `validateIsoDate(date)` for format/month/day/leap-year checks with descriptive messages
  - `compareIsoDates(start, end)` for ordering
- Inter-field dependency handling:
  - AI checkbox `disabled` depends on `bodyType.aiCompatible`.
  - On `bodyType` change to a non-compatible option, `enhanceUsingAi` is forced to `false`.
  - `computePerZone` `max` depends on `availabilityZones` (1→10, 2→5), with clamping on decrement/toggle.
- Overall form validity gates the Submit button, and contextual helper text explains any violations (including equal dates and invalid date specifics).

## Notes

- Built with Vite + React + TypeScript and PatternFly 5.
- For brevity, form submission is mocked with an alert.
