import { PROJECTS } from '../data'

interface ProjectsSectionProps {
	onNavigate: (route: string) => void
}

export function ProjectsSection({ onNavigate }: ProjectsSectionProps) {
	const featured = PROJECTS.find((p) => p.featured)
	const others = PROJECTS.filter((p) => !p.featured)

	return (
		<section className="projects-section fade-in" aria-label="Projects">
			{featured && (
				<div className="featured-block">
					<div className="section-head">
						<h2 className="section-head-title">Featured</h2>
						<span className="section-head-meta">primary project</span>
					</div>

					<article className="project-featured">
						<div className="project-featured-head">
							<h3 className="project-featured-name">
								<a
									href={featured.link}
									target="_blank"
									rel="noopener noreferrer"
								>
									{featured.name}
									<span className="link-arrow" aria-hidden="true">
										↗
									</span>
								</a>
							</h3>
						</div>

						<p className="project-desc">{featured.desc}</p>

						<div className="meta-tags">
							{featured.techs.map((tech) => (
								<span key={tech} className="tag">
									{tech}
								</span>
							))}
						</div>

						<div className="project-featured-actions">
							<a
								href={featured.link}
								target="_blank"
								rel="noopener noreferrer"
								className="project-action-link primary"
							>
								Read about Plinth <span aria-hidden="true">↗</span>
							</a>
							{featured.demoRoute && (
								<button
									type="button"
									className="project-action-link"
									onClick={() => onNavigate(featured.demoRoute!)}
								>
									{featured.demoLabel ?? 'Try live demo'}{' '}
									<span aria-hidden="true">→</span>
								</button>
							)}
						</div>
					</article>
				</div>
			)}

			<div className="projects-other">
				<div className="section-head">
					<h2 className="section-head-title">Selected work</h2>
					<span className="section-head-meta">open source &amp; infra</span>
				</div>

				<div className="project-list">
					{others.map((project) => (
						<a
							key={project.name}
							href={project.link}
							target="_blank"
							rel="noopener noreferrer"
							className="project-item"
						>
							<div className="project-head">
								<span className="project-name">{project.name}</span>
								<span className="link-arrow" aria-hidden="true">
									↗
								</span>
							</div>
							<p className="project-desc">{project.desc}</p>
							<div className="meta-tags">
								{project.techs.map((tech) => (
									<span key={tech} className="tag">
										{tech}
									</span>
								))}
							</div>
						</a>
					))}
				</div>
			</div>
		</section>
	)
}
