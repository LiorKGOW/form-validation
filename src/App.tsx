import React, { useMemo, useState } from 'react'
import {
	Button,
	Checkbox,
	DatePicker,
	Form,
	FormGroup,
	FormHelperText,
	HelperText,
	HelperTextItem,
	NumberInput,
	Page,
	PageSection,
	PageSectionVariants,
	FormSelect,
	FormSelectOption,
	TextInput,
	Title
} from '@patternfly/react-core'

// Domain types
const BODY_TYPES = [
	{ value: 'cyborg', label: 'Cyborg', aiCompatible: true },
	{ value: 'robot', label: 'Robot', aiCompatible: true },
	{ value: 'human', label: 'Human', aiCompatible: false },
	{ value: 'animal', label: 'Animal', aiCompatible: false }
] as const

type BodyTypeValue = typeof BODY_TYPES[number]['value']

type AvailabilityZones = 1 | 2

interface FormState {
	name: string
	age: string // keep as string for input control; validate to integer
	bodyType?: BodyTypeValue
	enhanceUsingAi: boolean
	startDate?: string // ISO date (yyyy-mm-dd)
	endDate?: string // ISO date (yyyy-mm-dd)
	availabilityZones: AvailabilityZones
	computePerZone: number
}

const initialState: FormState = {
	name: '',
	age: '1',
	bodyType: undefined,
	enhanceUsingAi: false,
	startDate: undefined,
	endDate: undefined,
	availabilityZones: 1,
	computePerZone: 1
}

function isAlphaLowercase(input: string): boolean {
	return /^[a-z]+$/.test(input)
}

function parsePositiveInteger(input: string): number | null {
	if (!/^\d+$/.test(input)) return null
	const n = Number(input)
	if (!Number.isInteger(n) || n <= 0) return null
	return n
}

type DateValidationError = 'format' | 'monthRange' | 'dayRange' | 'calendar'

function isLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function monthName(month: number): string {
	const names = [
		'January', 'February', 'March', 'April', 'May', 'June',
		'July', 'August', 'September', 'October', 'November', 'December'
	]
	return names[month - 1] ?? 'Unknown'
}

function daysInMonth(year: number, month: number): number {
	if (month === 2) return isLeapYear(year) ? 29 : 28
	return [4, 6, 9, 11].includes(month) ? 30 : 31
}

function validateIsoDate(value: string): { isValid: boolean; error: DateValidationError | null; message?: string } {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return { isValid: false, error: 'format', message: 'Date format is invalid. Use YYYY-MM-DD (e.g., 2025-09-08).' }
	}
	const [y, m, d] = value.split('-').map(Number)
	if (m < 1 || m > 12) {
		return { isValid: false, error: 'monthRange', message: 'Month must be between 01 and 12.' }
	}
	const maxDay = daysInMonth(y, m)
	if (d < 1 || d > maxDay) {
		const name = monthName(m)
		const leapHint = m === 2 ? (isLeapYear(y) ? '' : ' (February 29 is only valid in leap years)') : ''
		return {
			isValid: false,
			error: 'dayRange',
			message: `${name} ${y} has ${maxDay} days; day must be 01-${String(maxDay).padStart(2, '0')}.${leapHint}`.trim()
		}
	}
	// Additional guard to avoid timezone edge cases
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) {
		return { isValid: false, error: 'calendar', message: 'Date is not a real calendar date.' }
	}
	return { isValid: true, error: null }
}

function compareIsoDates(a?: string, b?: string): number | null {
	if (!a || !b) return null
	const da = new Date(a)
	const db = new Date(b)
	if (Number.isNaN(da.getTime()) || Number.isNaN(db.getTime())) return null
	if (da.getTime() === db.getTime()) return 0
	return da.getTime() < db.getTime() ? -1 : 1
}

export default function App(): React.JSX.Element {
	const [state, setState] = useState<FormState>(initialState)

	const selectedBodyType = useMemo(() => BODY_TYPES.find(b => b.value === state.bodyType), [state.bodyType])
	const aiAllowed = selectedBodyType?.aiCompatible ?? false

	const maxCompute = state.availabilityZones === 2 ? 5 : 10
	const isComputeValid = state.computePerZone >= 1 && state.computePerZone <= maxCompute

	const nameValid = state.name.length > 0 && isAlphaLowercase(state.name)
	const ageInt = parsePositiveInteger(state.age)
	const ageValid = ageInt !== null

	const startCheck = state.startDate ? validateIsoDate(state.startDate) : null
	const endCheck = state.endDate ? validateIsoDate(state.endDate) : null
	const startDateInvalid = !!(startCheck && !startCheck.isValid)
	const endDateInvalid = !!(endCheck && !endCheck.isValid)
	const canCompareDates = !startDateInvalid && !endDateInvalid && !!state.startDate && !!state.endDate
	const datesComparable = canCompareDates ? compareIsoDates(state.startDate, state.endDate) : null
	const datesValid = !startDateInvalid && !endDateInvalid && (datesComparable === null ? true : datesComparable === -1)

	const isFormValid = nameValid && ageValid && !!state.bodyType && (!state.enhanceUsingAi || aiAllowed) && datesValid && isComputeValid

	const onSubmit = (): void => {
		if (!isFormValid) return
		// eslint-disable-next-line no-alert
		alert(`Submitted: ${JSON.stringify({
			...state,
			age: ageInt,
			maxCompute
		}, null, 2)}`)
	}

	return (
		<Page>
			<PageSection variant={PageSectionVariants.light}>
				<Title headingLevel="h1">PatternFly Form Validation</Title>
			</PageSection>
			<PageSection>
				<Form isWidthLimited>
					{/* Name */}
					<FormGroup label="Name" isRequired fieldId="name">
						<TextInput
							id="name"
							aria-label="name"
							value={state.name}
							onChange={(_event: React.FormEvent<HTMLInputElement>, value: string) => setState(s => ({ ...s, name: value }))}
							placeholder="lowercase a-z only"
							validated={nameValid ? 'default' : 'error'}
						/>
						<FormHelperText>
							<HelperText>
								<HelperTextItem variant={nameValid ? 'default' : 'error'}>
									Use only lowercase letters a-z and not empty
								</HelperTextItem>
							</HelperText>
						</FormHelperText>
					</FormGroup>

					{/* Age */}
					<FormGroup label="Age" isRequired fieldId="age">
						<NumberInput
							inputName="age"
							aria-label="age"
							value={state.age === '' ? undefined : Number(state.age)}
							onChange={(event: React.FormEvent<HTMLInputElement>) => {
								const value = (event.target as HTMLInputElement).value
								setState(s => ({ ...s, age: value }))
							}}
							onPlus={() => setState(s => ({ ...s, age: String(Math.max(1, (parsePositiveInteger(s.age) ?? 0) + 1)) }))}
							onMinus={() => setState(s => ({ ...s, age: String(Math.max(1, (parsePositiveInteger(s.age) ?? 2) - 1)) }))}
							min={1}
							validated={ageValid ? 'default' : 'error'}
						/>
						<FormHelperText>
							<HelperText>
								<HelperTextItem variant={ageValid ? 'default' : 'error'}>
									Enter a positive integer
								</HelperTextItem>
							</HelperText>
						</FormHelperText>
					</FormGroup>

					{/* Body Type */}
					<FormGroup label="Body Type" isRequired fieldId="body-type">
						<FormSelect
							value={state.bodyType ?? ''}
							onChange={(_event: React.FormEvent<HTMLSelectElement>, value: string) => {
								const bodyType = (value || undefined) as BodyTypeValue | undefined
								const compat = BODY_TYPES.find(b => b.value === bodyType)?.aiCompatible ?? false
								setState(s => ({ ...s, bodyType, enhanceUsingAi: compat ? s.enhanceUsingAi : false }))
							}}
							aria-label="body-type"
							validated={state.bodyType ? 'default' : 'error'}
						>
							<FormSelectOption key="placeholder" value="" label="Select a body type" isDisabled />
							{BODY_TYPES.map(bt => (
								<FormSelectOption key={bt.value} value={bt.value} label={`${bt.label} ${bt.aiCompatible ? '(AI compatible)' : '(AI not compatible)'}`} />
							))}
						</FormSelect>
					</FormGroup>

					{/* Enhance using AI */}
					<FormGroup label="Enhance using AI" fieldId="ai">
						<Checkbox
							id="ai"
							label="Enable AI enhancements"
							isChecked={state.enhanceUsingAi}
							onChange={(_event: React.FormEvent<HTMLInputElement>, checked: boolean) => setState(s => ({ ...s, enhanceUsingAi: checked }))}
							isDisabled={!aiAllowed}
						/>
						<FormHelperText>
							<HelperText>
								<HelperTextItem variant={aiAllowed ? 'default' : 'warning'}>
									{aiAllowed ? 'This body type supports AI enhancements' : 'Disabled for selected body type'}
								</HelperTextItem>
							</HelperText>
						</FormHelperText>
					</FormGroup>

					{/* Dates */}
					<FormGroup label="Start date" fieldId="start-date">
						<DatePicker
							id="start-date"
							value={state.startDate}
							onChange={(_event: React.FormEvent<HTMLInputElement>, value: string) => setState(s => ({ ...s, startDate: value }))}
						/>
						{startDateInvalid && (
							<FormHelperText>
								<HelperText>
									<HelperTextItem variant="error">{startCheck?.message}</HelperTextItem>
								</HelperText>
							</FormHelperText>
						)}
					</FormGroup>
					<FormGroup label="End date" fieldId="end-date">
						<DatePicker
							id="end-date"
							value={state.endDate}
							onChange={(_event: React.FormEvent<HTMLInputElement>, value: string) => setState(s => ({ ...s, endDate: value }))}
						/>
						{endDateInvalid && (
							<FormHelperText>
								<HelperText>
									<HelperTextItem variant="error">{endCheck?.message}</HelperTextItem>
								</HelperText>
							</FormHelperText>
						)}
						{datesComparable === 1 && (
							<FormHelperText>
								<HelperText>
									<HelperTextItem variant="error">Start date must be before end date</HelperTextItem>
								</HelperText>
							</FormHelperText>
						)}
						{datesComparable === 0 && (
							<FormHelperText>
								<HelperText>
									<HelperTextItem variant="error">End date must be after start date (cannot be the same day)</HelperTextItem>
								</HelperText>
							</FormHelperText>
						)}
					</FormGroup>

					{/* Availability zones */}
					<FormGroup label="Availability zones" fieldId="az">
						<FormSelect
							value={String(state.availabilityZones)}
							onChange={(_event: React.FormEvent<HTMLSelectElement>, value: string) => {
								const zones = (value === '2' ? 2 : 1) as AvailabilityZones
								const newMax = zones === 2 ? 5 : 10
								setState(s => ({ ...s, availabilityZones: zones, computePerZone: Math.min(s.computePerZone, newMax) }))
							}}
							aria-label="availability-zones"
						>
							<FormSelectOption key="1" value="1" label="1" />
							<FormSelectOption key="2" value="2" label="2" />
						</FormSelect>
						<FormHelperText>
							<HelperText>
								<HelperTextItem>Choose 1 or 2 zones</HelperTextItem>
							</HelperText>
						</FormHelperText>
					</FormGroup>

					{/* Compute per zone */}
					<FormGroup label={`Computing power per zone (max ${maxCompute})`} fieldId="compute">
						<NumberInput
							inputName="compute"
							aria-label="compute"
							value={state.computePerZone}
							onChange={(event: React.FormEvent<HTMLInputElement>) => {
								const value = (event.target as HTMLInputElement).value
								const num = Number(value)
								setState(s => ({ ...s, computePerZone: Number.isNaN(num) ? 1 : num }))
							}}
							onPlus={() => setState(s => ({ ...s, computePerZone: Math.min(maxCompute, s.computePerZone + 1) }))}
							onMinus={() => setState(s => ({ ...s, computePerZone: Math.max(1, s.computePerZone - 1) }))}
							min={1}
							max={maxCompute}
							validated={isComputeValid ? 'default' : 'error'}
						/>
						<FormHelperText>
							<HelperText>
								<HelperTextItem variant={isComputeValid ? 'default' : 'error'}>
									{state.availabilityZones === 1 ? 'Allowed range: 1-10' : 'Two zones selected, so max 5 per zone (total up to 10)'}
								</HelperTextItem>
							</HelperText>
						</FormHelperText>
					</FormGroup>

					<Button variant="primary" isDisabled={!isFormValid} onClick={onSubmit}>Submit</Button>
				</Form>
			</PageSection>
		</Page>
	)
} 