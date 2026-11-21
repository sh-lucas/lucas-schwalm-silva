import { EXPERIENCES } from '../data'

export function ExperienceSection() {
	return (
		<section className="fade-in" aria-label="Experience">
			<div className="section-head">
				<h2 className="section-head-title">Experience</h2>
				<button
					type="button"
					className="section-action no-print"
					onClick={() => window.print()}
				>
					Save as PDF
				</button>
			</div>

			<div className="experience-list">
				{EXPERIENCES.map((exp) => (
					<article key={exp.company} className="experience-item">
						<div className="experience-header">
							<div className="experience-title-group">
								<h3 className="experience-role">{exp.role}</h3>
								<a
									href={exp.link}
									target="_blank"
									rel="noopener noreferrer"
									className="experience-company"
								>
									{exp.company}
									<span className="link-arrow" aria-hidden="true">
										↗
									</span>
								</a>
							</div>
							{exp.period && (
								<span className="experience-period">{exp.period}</span>
							)}
						</div>

						<p className="experience-summary">{exp.summary}</p>

						<div className="meta-tags">
							{exp.techs.map((tech) => (
								<span key={tech} className="tag">
									{tech}
								</span>
							))}
						</div>
					</article>
				))}
			</div>
		</section>
	)
}
