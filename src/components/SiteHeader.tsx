interface SiteHeaderProps {
	clusterUptime: number | null
	onOpenMonitor: () => void
}

export function SiteHeader({ clusterUptime, onOpenMonitor }: SiteHeaderProps) {
	return (
		<header className="site-header">
			<div className="header-top">
				<div className="avatar-wrapper no-print">
					<img
						src="https://avatars.githubusercontent.com/u/57202598?s=400&u=07d28aa77c08dcef79364a50831a494c1b16fecf&v=4"
						alt="Lucas Schwalm Silva"
						className="avatar-img"
						width={64}
						height={64}
					/>
				</div>

				<div className="header-id">
					<h1 className="header-name">Lucas Schwalm Silva</h1>
					<span className="header-role">Systems &amp; Full-Stack Engineer</span>
				</div>
			</div>

			<div className="header-bio">
				<p>
					Backend systems, distributed infrastructure, and reproducible
					deployments.
				</p>
				<p>
					Full-stack at{' '}
					<a
						href="https://roxcode.io/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Roxcode
					</a>
					, DevOps &amp; architect at{' '}
					<a
						href="https://fascode.com.br/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Fascode
					</a>
					, and Computer Engineering student at UERGS.
				</p>
			</div>

			<p className="print-only header-contacts">
				<a href="https://sh-lucas.dev">sh-lucas.dev</a>
				<a href="mailto:lucas.schwalm.silva@gmail.com">
					lucas.schwalm.silva@gmail.com
				</a>
				<a href="https://github.com/sh-lucas">github.com/sh-lucas</a>
				<a href="https://www.linkedin.com/in/lucas-schwalm-silva/">
					linkedin.com/in/lucas-schwalm-silva
				</a>
			</p>

			<nav className="social-links no-print" aria-label="External links">
				<a
					href="https://github.com/sh-lucas"
					target="_blank"
					rel="noopener noreferrer"
					className="social-btn"
				>
					<span className="social-btn-label">GitHub</span>
					<span aria-hidden="true">↗</span>
				</a>
				<a
					href="https://www.linkedin.com/in/lucas-schwalm-silva/"
					target="_blank"
					rel="noopener noreferrer"
					className="social-btn"
				>
					<span className="social-btn-label">LinkedIn</span>
					<span aria-hidden="true">↗</span>
				</a>
				<a
					href="mailto:lucas.schwalm.silva@gmail.com"
					className="social-btn primary"
				>
					<span className="social-btn-label">Email</span>
				</a>
			</nav>

			<div className="header-cluster no-print">
				<button type="button" className="cluster-pill" onClick={onOpenMonitor}>
					<span className="cluster-pill-label">k3s cluster</span>
					<span className="cluster-pill-value">
						{clusterUptime === null
							? 'telemetry →'
							: `${clusterUptime.toFixed(2)}% uptime →`}
					</span>
				</button>
			</div>
		</header>
	)
}
