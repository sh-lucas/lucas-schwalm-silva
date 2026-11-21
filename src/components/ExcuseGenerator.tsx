import { useEffect, useRef, useState } from 'react'

interface ExcuseGeneratorProps {
	excuse: string | null
	onRoll: () => void
}

export function ExcuseGenerator({ excuse, onRoll }: ExcuseGeneratorProps) {
	const [copied, setCopied] = useState(false)
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		setCopied(false)
		if (timerRef.current) {
			clearTimeout(timerRef.current)
			timerRef.current = null
		}
	}, [excuse])

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current)
		}
	}, [])

	const handleCopy = async () => {
		if (!excuse) return
		try {
			await navigator.clipboard.writeText(excuse)
			setCopied(true)
			if (timerRef.current) clearTimeout(timerRef.current)
			timerRef.current = setTimeout(() => {
				setCopied(false)
				timerRef.current = null
			}, 1600)
		} catch (e) {
			console.warn('Clipboard copy failed', e)
		}
	}

	return (
		<div className="excuse-card">
			<div className="excuse-head">
				<span className="excuse-title">Incident excuse generator</span>
				<div className="excuse-actions">
					{excuse && (
						<button
							type="button"
							className="excuse-action-btn"
							onClick={handleCopy}
						>
							{copied ? 'Copied' : 'Copy'}
						</button>
					)}
					<button type="button" className="excuse-roll-btn" onClick={onRoll}>
						Generate
					</button>
				</div>
			</div>
			<p className={`excuse-quote ${excuse ? '' : 'is-placeholder'}`}>
				{excuse
					? `“${excuse}”`
					: 'Press generate for a production-ready excuse.'}
			</p>
		</div>
	)
}
