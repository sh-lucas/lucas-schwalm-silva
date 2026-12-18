import { PROJECTS } from '../data'

export function ProjectsSection() {
	return (
		<section className="fade-in" aria-label="Projects">
			<div className="project-list">
				{PROJECTS.map((project) => (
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
		</section>
	)
}
