import { useEffect, useRef, useState } from "react";
/** Keep an editable draft while only valid assumptions enter the shared scenario. */
export function ScenarioNumberField({
	label,
	value,
	pennies,
	step,
	accept,
	onCommit,
}: {
	label: string;
	value: number;
	pennies: boolean;
	step: string;
	accept: (value: number) => boolean;
	onCommit: (value: number) => void;
}) {
	const display = (n: number) => String(n / (pennies ? 100 : 1));
	const [draft, setDraft] = useState(() => display(value));
	const [invalid, setInvalid] = useState(false);
	const focused = useRef(false);
	useEffect(() => {
		if (!focused.current) {
			setDraft(String(value / (pennies ? 100 : 1)));
			setInvalid(false);
		}
	}, [value, pennies]);
	const parse = (text: string) => {
		if (text.trim() === "") return null;
		const n = Number(text) * (pennies ? 100 : 1);
		if (!Number.isFinite(n) || n < 0) return null;
		const result = pennies ? Math.round(n) : n;
		return accept(result) ? result : null;
	};
	return (
		<div>
			<label>
				{label}
				<input
					className="ui-input"
					type="number"
					min="0"
					step={step}
					value={draft}
					aria-invalid={invalid}
					onFocus={() => {
						focused.current = true;
					}}
					onChange={(event) => {
						const text = event.target.value;
						setDraft(text);
						const parsed = parse(text);
						setInvalid(parsed === null);
						if (parsed !== null) onCommit(parsed);
					}}
					onBlur={() => {
						focused.current = false;
						const parsed = parse(draft);
						if (parsed === null) {
							setDraft(display(value));
							setInvalid(false);
						} else setDraft(display(parsed));
					}}
				/>
			</label>
			{invalid && (
				<small role="status">
					Enter a valid value; the last valid scenario value remains in use.
				</small>
			)}
		</div>
	);
}
