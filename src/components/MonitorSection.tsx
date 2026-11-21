import type { SystemMetrics } from '../data'
import { ExcuseGenerator } from './ExcuseGenerator'
import { MetricCard, type MetricTone } from './MetricCard'

type StreamStatus = 'sse' | 'polling' | 'connecting'

interface MonitorSectionProps {
	metrics: SystemMetrics
	streamStatus: StreamStatus
	lastUpdated: Date | null
	clusterUptime: number | null
	excuse: string | null
	onRollExcuse: () => void
}

const STREAM_LABELS: Record<StreamStatus, string> = {
	sse: 'SSE stream',
	polling: 'HTTP polling',
	connecting: 'Connecting…',
}

const getUptimeComment = (uptime: number) => {
	if (uptime >= 99) return 'Nominal uptime across the server window.'
	if (uptime > 95) return 'Minor disruption recorded, currently recovered.'
	if (uptime > 50) return 'Degraded availability over the recent window.'
	return 'The cluster has seen better days.'
}

const toneFor = (
	value: number,
	warnThreshold = 70,
	criticalThreshold = 90,
): MetricTone => {
	if (value >= criticalThreshold) return 'critical'
	if (value >= warnThreshold) return 'warn'
	return 'ok'
}

function psiToBarPercent(psi: number): number {
	// 20% PSI marks the starvation threshold and maps to 70% of the bar;
	// everything above stretches across the remaining third.
	if (psi <= 20) return (psi / 20) * 70
	return 70 + ((psi - 20) / 80) * 30
}

interface MetricConfig {
	label: string
	value: string
	unit: string
	percent: number
	tone: MetricTone
	description: string
	ticks?: { percent: number; label: string }[]
}

function buildMetricConfigs(m: SystemMetrics): MetricConfig[] {
	const psi = m.avg_psi ?? 0

	return [
		{
			label: 'CPU usage',
			value: m.cpu_percent.toFixed(1),
			unit: '%',
			percent: m.cpu_percent,
			tone: toneFor(m.cpu_percent),
			description: 'Utilization across 2 dedicated vCPUs.',
		},
		{
			label: 'Memory',
			value: m.memory_percent.toFixed(1),
			unit: '%',
			percent: m.memory_percent,
			tone: toneFor(m.memory_percent),
			description: 'Usage across 12 GB of RAM.',
		},
		{
			label: 'Disk space',
			value: ((m.disk_percent / 100) * 150).toFixed(1),
			unit: 'GB',
			percent: m.disk_percent,
			tone: toneFor(m.disk_percent, 80, 95),
			description: 'Allocated on a 150 GB NVMe volume.',
		},
		{
			label: 'Resource pressure',
			value: psi.toFixed(1),
			unit: '%',
			percent: psiToBarPercent(psi),
			tone: toneFor(psi, 20, 60),
			description:
				'Average CPU, memory, and I/O pressure. Above 20% signals starvation.',
			ticks: [{ percent: 70, label: '20%' }],
		},
	]
}

export function MonitorSection({
	metrics,
	streamStatus,
	lastUpdated,
	clusterUptime,
	excuse,
	onRollExcuse,
}: MonitorSectionProps) {
	const uptime = clusterUptime

	return (
		<section className="monitor fade-in" aria-label="Live monitor">
			<div className="status-card">
				<div className="status-row">
					<div className="status-id">
						<h2 className="status-name">Self-hosted k3s cluster</h2>
						<div className="status-stream">
							{STREAM_LABELS[streamStatus]}
							{lastUpdated
								? ` · updated ${lastUpdated.toLocaleTimeString('en-US')}`
								: ''}
						</div>
					</div>

					<div className="status-uptime">
						<div className="status-uptime-value">
							{uptime === null ? '—' : uptime.toFixed(2)}
							<span className="unit">%</span>
						</div>
						<span className="status-uptime-range">uptime · 5m window</span>
					</div>
				</div>

				<p className="status-note">
					{uptime === null
						? 'Waiting for the first telemetry reading.'
						: getUptimeComment(uptime)}
				</p>
			</div>

			<div className="metrics-section">
				<div className="section-head">
					<h3 className="section-head-title">System metrics</h3>
					<span className="section-head-meta">live node readings</span>
				</div>

				<div className="metrics-grid">
					{buildMetricConfigs(metrics).map((config) => (
						<MetricCard
							key={config.label}
							{...config}
							value={lastUpdated ? config.value : '—'}
							percent={lastUpdated ? config.percent : 0}
						/>
					))}
				</div>
			</div>

			<ExcuseGenerator excuse={excuse} onRoll={onRollExcuse} />
		</section>
	)
}
