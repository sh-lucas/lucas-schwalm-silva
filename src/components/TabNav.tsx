import type { ReactNode } from 'react'

import { TABS } from '../data'

interface TabNavProps {
	activeId: string
	onChange: (route: string) => void
	action?: ReactNode
}

export function TabNav({ activeId, onChange, action }: TabNavProps) {
	return (
		<nav className="tab-nav" aria-label="Sections">
			<div className="tab-list">
				{TABS.map((tab) => (
					<button
						key={tab.id}
						type="button"
						aria-current={tab.id === activeId ? 'page' : undefined}
						className={`tab-btn ${tab.id === activeId ? 'active' : ''}`}
						onClick={() => onChange(tab.route)}
					>
						{tab.label}
					</button>
				))}
			</div>
			{action}
		</nav>
	)
}
