/* ==========================================================================
   Content data — types, navigation and static content live here.
   ========================================================================== */

export interface SystemMetrics {
	cpu_percent: number
	cpu_usage: number
	disk_percent: number
	io_percent: number
	load_avg: number
	memory_percent: number
	uptime_percent: number
	avg_psi: number
}

export interface Experience {
	company: string
	role: string
	period?: string
	link: string
	summary: string
	techs: string[]
}

export interface Project {
	name: string
	link: string
	techs: string[]
	desc: string
	featured?: boolean
	demoRoute?: string
	demoLabel?: string
}

export const TABS = [
	{ id: 'projects', label: 'Projects', route: '/projects' },
	{ id: 'experience', label: 'Experience', route: '/experience' },
	{ id: 'monitor', label: 'Monitor', route: '/metrics' },
	{ id: 'play', label: 'Play', route: '/play' },
] as const

export const EXPERIENCES: Experience[] = [
	{
		company: 'Roxcode',
		role: 'Full-Stack Developer',
		period: 'May 2025 – present',
		link: 'https://roxcode.io/',
		summary:
			'Built and maintained loyalty-program integrations for Internacional Shopping, Nectar Market, and Flamboyant. Designed RAG pipelines for internal invoice classification, shipped TFLite mobile models, and maintained full-stack and legacy systems.',
		techs: ['Golang', 'NestJS', 'AI/RAG', 'Grafana'],
	},
	{
		company: 'Fascode',
		role: 'DevOps & Architect',
		link: 'https://www.fascode.com.br/',
		summary:
			'Developed internal core products and custom client software while architecting and maintaining infrastructure across distributed projects.',
		techs: ['Spring Boot', 'CI/CD', 'GitOps', 'Grafana'],
	},
	{
		company: 'Metria Sales',
		role: 'Freelance Full-Stack Developer',
		link: 'https://metriasales.com/',
		summary:
			'Built full-stack web and AI features for a sales CRM, handling containerization, CI pipelines, and production deployments.',
		techs: ['Docker', 'Node.js', 'CI/CD'],
	},
]

export const PROJECTS: Project[] = [
	{
		name: 'Plinth',
		link: 'https://about.plinth.sh-lucas.dev',
		techs: ['Rust', 'Auditable by design', 'TTD'],
		desc: 'A balance and ledger engine with configurable rules that handles concurrency, auditing, and strict consistency.',
		featured: true,
		demoRoute: '/play',
		demoLabel: 'Try the live ledger demo',
	},
	{
		name: 'vops',
		link: 'https://github.com/sh-lucas/vops',
		techs: ['Go', 'Podman', 'GitOps'],
		desc: 'Self-host containers from a Git repo of Compose files. One Go binary with its own registry, rolling releases, and rollbacks.',
	},
	{
		name: 'honeypot-ops',
		link: 'https://github.com/sh-lucas/honeypot-ops',
		techs: ['NixOS', 'Kubernetes', 'FluxCD', 'SOPS'],
		desc: 'Declarative configuration for my self-hosted K3s cluster — reproducible from Git, SOPS-encrypted secrets included.',
	},
	{
		name: 'libsql-handler',
		link: 'https://github.com/sh-lucas/libsql-handler',
		techs: ['Go', 'LibSQL', 'TCP'],
		desc: 'Expose SQLite over the web like libsql/sqld, packaged as a lightweight Go handler.',
	},
]

export const PRODUCTION_EXCUSES = [
	'The Garbage Collector decided to take an extended coffee break.',
	'A rogue loop in the Kubernetes Scheduler is currently questioning its life choices.',
	'The ssh key expired somehow and I did not notice.',
	'The Docker daemon has temporarily transitioned to a spiritual retreat.',
	'A cloud provider engineer tripped over a fiber cable.',
	'The CPU is just running a thermal workout to keep the server farm warm.',
	"It works on my machine. Have you checked if your hemisphere's gravity is reversed?",
	'A microservice entered a reactive existential crisis.',
	"A junior developer committed a 'temporary' testing endpoint to production.",
	'The database connection pool is currently social distancing.',
	'A cosmic ray hit the exact transistor hosting the index page.',
	'I forgot to renew the domain.',
	'The CI/CD pipeline decided to rebuild the Universe.',
	'A temporary log file currently weighs 4.2TB.',
	'Someone ran a regex that is still backtracking from 1999.',
	'The server is actually online, just not publicly reachable right now.',
	"PHP's fault, actually.",
	'DNS propagation is currently traveling at the speed of continental drift.',
	'The immutable system configuration mutated itself out of existence (again).',
	'The background workers formed a union and went on strike.',
	'The SSL certificate expired exactly 3 seconds after the sysadmin went to sleep.',
	'We accidentally deployed the local mock database to us-east-1.',
	'The system ran out of file descriptors and dignity.',
	'A deadlock occurred between the main thread and the coffee machine.',
	'The load balancer is distributing pure chaos equally across all nodes.',
	'We hit the integer overflow limit on our cloud provider billing account.',
	'We removed the french documentation to save some space and it stopped working.',
	'We deleted an empty file named "temporary-log_v2(3).txt" and now the rollback is also broken.',
	'The scheduler entered a priority inversion loop and forgot how to count.',
	'We decided to turn it off to save some energy for tomorrow.',
	'You are absolutely right! ...',
]
