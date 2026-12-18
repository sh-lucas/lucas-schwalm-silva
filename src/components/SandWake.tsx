import { useEffect, useRef } from 'react'

const TRAIL_LEN = 16
const PROXIMITY_RADIUS = 110
const MAX_OFFSET_PX = 13

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
	gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision mediump float;

uniform vec2 u_res;
uniform float u_dpr;
uniform vec4 u_trail[${TRAIL_LEN}];
uniform vec2 u_dir[${TRAIL_LEN}];

float hash21(vec2 p) {
	p = fract(p * vec2(234.34, 435.345));
	p += dot(p, p + 34.23);
	return fract(p.x * p.y);
}

void main() {
	vec2 frag = gl_FragCoord.xy;
	vec2 px = vec2(frag.x, u_res.y - frag.y);

	float wake = 0.0;
	vec2 flow = vec2(0.0);

	for (int i = 0; i < ${TRAIL_LEN}; i++) {
		vec4 node = u_trail[i];
		float rawE = node.z;
		if (rawE <= 0.002) continue;

		// Soft ease-out curve for a long, gradual fade
		float energy = rawE * rawE * (3.0 - 2.0 * rawE);

		vec2 dir = u_dir[i];
		float dirLen = length(dir);
		vec2 fwd = dirLen > 0.001 ? dir / dirLen : vec2(1.0, 0.0);
		vec2 side = vec2(-fwd.y, fwd.x);

		vec2 delta = px - node.xy;
		float along = dot(delta, fwd);
		float across = dot(delta, side);

		// Wide, soft directional spread that blends into the background
		float reachFwd = (145.0 + 95.0 * energy) * u_dpr;
		float reachBack = (85.0 + 35.0 * energy) * u_dpr;
		float reachSide = (72.0 + 36.0 * energy) * u_dpr;

		float normAlong = along >= 0.0 ? along / reachFwd : along / reachBack;
		float normAcross = across / reachSide;

		float d2 = normAlong * normAlong + normAcross * normAcross;
		float falloff = exp(-d2 * 1.25) * energy * 0.42;

		// Screen-like accumulation avoids harsh seams between trail nodes
		wake = 1.0 - (1.0 - wake) * (1.0 - falloff);
		flow += fwd * falloff;
	}

	if (wake < 0.003) {
		gl_FragColor = vec4(0.0);
		return;
	}

	// Dual-scale spatially stable sand grit, gently drifted along motion vector
	vec2 drift = px - flow * 6.0 * u_dpr;
	float fineGrit = hash21(floor(drift / max(1.0, u_dpr * 0.85)));
	float coarseGrit = hash21(floor(drift / max(1.0, u_dpr * 1.9)) + 17.3);
	float grit = mix(fineGrit, coarseGrit, 0.35);
	float sand = smoothstep(0.28, 0.96, grit);

	// Pure dark shadow with subtle granular texture blending into #151513
	vec3 shadowCol = vec3(0.02, 0.02, 0.018);
	float grainMod = 0.72 + 0.28 * sand;
	float totalAlpha = clamp(wake * 0.34 * grainMod, 0.0, 0.34);

	gl_FragColor = vec4(shadowCol, totalAlpha);
}
`

interface TrailNode {
	x: number
	y: number
	energy: number
	vx: number
	vy: number
}

interface ElementWake {
	x: number
	y: number
	i: number
}

const TEXT_WAKE_SELECTOR = [
	'.header-name',
	'.header-role',
	'.header-bio p',
	'.social-btn',
	'.project-name',
	'.project-desc',
	'.experience-role',
	'.experience-company',
	'.experience-summary',
	'.status-name',
	'.status-uptime-value',
	'.status-note',
	'.metric-value',
	'.excuse-quote',
].join(', ')

function compileShader(
	gl: WebGLRenderingContext,
	type: number,
	source: string,
): WebGLShader | null {
	const shader = gl.createShader(type)
	if (!shader) return null
	gl.shaderSource(shader, source)
	gl.compileShader(shader)
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader)
		return null
	}
	return shader
}

function distToRect(x: number, y: number, r: DOMRect): number {
	const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0
	const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0
	return Math.hypot(dx, dy)
}

export function SandWake() {
	const canvasRef = useRef<HTMLCanvasElement | null>(null)

	useEffect(() => {
		if (typeof window === 'undefined') return
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
		const coarsePointer = window.matchMedia('(pointer: coarse)')
		if (reducedMotion.matches || coarsePointer.matches) return

		const canvas = canvasRef.current
		const gl = canvas?.getContext('webgl', {
			alpha: true,
			antialias: false,
			depth: false,
			stencil: false,
			premultipliedAlpha: false,
			powerPreference: 'low-power',
		})

		let program: WebGLProgram | null = null
		let uRes: WebGLUniformLocation | null = null
		let uDpr: WebGLUniformLocation | null = null
		let uTrail: WebGLUniformLocation | null = null
		let uDir: WebGLUniformLocation | null = null
		let buffer: WebGLBuffer | null = null

		if (gl && canvas) {
			const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
			const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
			if (vs && fs) {
				program = gl.createProgram()
				if (program) {
					gl.attachShader(program, vs)
					gl.attachShader(program, fs)
					gl.linkProgram(program)
					if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
						gl.deleteProgram(program)
						program = null
					}
				}
				gl.deleteShader(vs)
				gl.deleteShader(fs)
			}

			if (program) {
				buffer = gl.createBuffer()
				gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
				gl.bufferData(
					gl.ARRAY_BUFFER,
					new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
					gl.STATIC_DRAW,
				)
				const aPos = gl.getAttribLocation(program, 'a_pos')
				gl.enableVertexAttribArray(aPos)
				gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

				uRes = gl.getUniformLocation(program, 'u_res')
				uDpr = gl.getUniformLocation(program, 'u_dpr')
				uTrail = gl.getUniformLocation(program, 'u_trail')
				uDir = gl.getUniformLocation(program, 'u_dir')
				gl.enable(gl.BLEND)
				gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
			}
		}

		let dpr = Math.min(window.devicePixelRatio || 1, 2)
		const resize = () => {
			if (!canvas || !gl) return
			dpr = Math.min(window.devicePixelRatio || 1, 2)
			const w = Math.floor(window.innerWidth * dpr)
			const h = Math.floor(window.innerHeight * dpr)
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w
				canvas.height = h
				gl.viewport(0, 0, w, h)
			}
		}
		resize()

		const trail: TrailNode[] = Array.from({ length: TRAIL_LEN }, () => ({
			x: 0,
			y: 0,
			energy: 0,
			vx: 0,
			vy: 0,
		}))
		const trailUniform = new Float32Array(TRAIL_LEN * 4)
		const dirUniform = new Float32Array(TRAIL_LEN * 2)
		let head = 0

		let cursorX = -9999
		let cursorY = -9999
		let prevX = -9999
		let prevY = -9999
		let prevTime = 0
		let velX = 0
		let velY = 0
		let lastSpawnDist = 0

		const wakeMap = new Map<HTMLElement, ElementWake>()
		let rafId: number | null = null
		let lastFrameTime = 0

		const clearElement = (el: HTMLElement) => {
			el.style.removeProperty('--wake-x')
			el.style.removeProperty('--wake-y')
			el.style.removeProperty('--wake-i')
			wakeMap.delete(el)
		}

		const clearAllElements = () => {
			for (const el of Array.from(wakeMap.keys())) {
				clearElement(el)
			}
		}

		const renderFrame = (now: number) => {
			rafId = null
			if (document.hidden) {
				clearAllElements()
				return
			}

			const dt = lastFrameTime
				? Math.min((now - lastFrameTime) / 1000, 0.05)
				: 0.016
			lastFrameTime = now

			// Slower, smoother velocity decay so motion lingers naturally
			const velDecay = Math.exp(-dt * 3.2)
			velX *= velDecay
			velY *= velDecay
			const speed = Math.hypot(velX, velY)

			// Long gradual fade for the sand wake trail
			let maxEnergy = 0
			const trailDecay = Math.exp(-dt * 1.65)
			for (let i = 0; i < TRAIL_LEN; i++) {
				const node = trail[i]
				if (node.energy > 0) {
					node.energy *= trailDecay
					if (node.energy < 0.002) node.energy = 0
					if (node.energy > maxEnergy) maxEnergy = node.energy
				}
			}

			// Render WebGL sand/haze wake
			if (gl && program && canvas) {
				gl.clearColor(0, 0, 0, 0)
				gl.clear(gl.COLOR_BUFFER_BIT)
				if (maxEnergy > 0.002) {
					gl.useProgram(program)
					gl.uniform2f(uRes, canvas.width, canvas.height)
					gl.uniform1f(uDpr, dpr)
					for (let i = 0; i < TRAIL_LEN; i++) {
						const n = trail[i]
						trailUniform[i * 4] = n.x * dpr
						trailUniform[i * 4 + 1] = n.y * dpr
						trailUniform[i * 4 + 2] = n.energy
						trailUniform[i * 4 + 3] = 0
						dirUniform[i * 2] = n.vx
						dirUniform[i * 2 + 1] = n.vy
					}
					gl.uniform4fv(uTrail, trailUniform)
					gl.uniform2fv(uDir, dirUniform)
					gl.drawArrays(gl.TRIANGLES, 0, 6)
				}
			}

			// Compute targets for nearby text elements while cursor is moving
			const targets = new Map<HTMLElement, ElementWake>()
			if (speed > 0.012) {
				const elements =
					document.querySelectorAll<HTMLElement>(TEXT_WAKE_SELECTOR)
				const clampedSpeed = Math.min(speed, 1)
				const dirX = velX / speed
				const dirY = velY / speed

				for (const el of elements) {
					const rect = el.getBoundingClientRect()
					if (rect.width === 0 || rect.height === 0) continue
					const d = distToRect(cursorX, cursorY, rect)
					if (d >= PROXIMITY_RADIUS) continue

					const t = 1 - d / PROXIMITY_RADIUS
					const proximity = t * t * (3 - 2 * t)
					const intensity = proximity * clampedSpeed
					if (intensity < 0.01) continue

					targets.set(el, {
						x: dirX * clampedSpeed * proximity * MAX_OFFSET_PX,
						y: dirY * clampedSpeed * proximity * MAX_OFFSET_PX,
						i: intensity,
					})
					if (!wakeMap.has(el)) {
						wakeMap.set(el, { x: 0, y: 0, i: 0 })
					}
				}
			}

			// Smoothly ease each element in and let it fade out gradually on its own
			const easeIn = 1 - Math.exp(-dt * 11)
			const fadeIntensity = Math.exp(-dt * 1.85)
			const driftOffset = Math.exp(-dt * 1.1)

			for (const [el, state] of Array.from(wakeMap.entries())) {
				if (!el.isConnected) {
					wakeMap.delete(el)
					continue
				}
				const target = targets.get(el)
				if (target) {
					state.x += (target.x - state.x) * easeIn
					state.y += (target.y - state.y) * easeIn
					state.i +=
						(Math.max(target.i, state.i * fadeIntensity) - state.i) * easeIn
				} else {
					// Shadow stays slightly stretched in the movement direction while fading out
					state.i *= fadeIntensity
					state.x *= driftOffset
					state.y *= driftOffset
				}

				if (state.i < 0.004) {
					clearElement(el)
				} else {
					el.style.setProperty('--wake-x', `${state.x.toFixed(2)}px`)
					el.style.setProperty('--wake-y', `${state.y.toFixed(2)}px`)
					el.style.setProperty('--wake-i', state.i.toFixed(3))
				}
			}

			if (maxEnergy > 0.002 || speed > 0.012 || wakeMap.size > 0) {
				rafId = window.requestAnimationFrame(renderFrame)
			} else {
				lastFrameTime = 0
			}
		}

		const kick = () => {
			if (rafId === null) {
				lastFrameTime = performance.now()
				rafId = window.requestAnimationFrame(renderFrame)
			}
		}

		const onPointerMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return
			const now = performance.now()
			cursorX = e.clientX
			cursorY = e.clientY

			if (prevTime === 0) {
				prevX = cursorX
				prevY = cursorY
				prevTime = now
				return
			}

			const dt = Math.max((now - prevTime) / 1000, 0.004)
			const dx = cursorX - prevX
			const dy = cursorY - prevY
			const dist = Math.hypot(dx, dy)

			if (dist > 0.5) {
				// Normalize velocity to ~0..1 range (1200 px/s = 1.0)
				const instVx = Math.max(-1.35, Math.min(1.35, dx / dt / 1200))
				const instVy = Math.max(-1.35, Math.min(1.35, dy / dt / 1200))
				velX = velX * 0.52 + instVx * 0.48
				velY = velY * 0.52 + instVy * 0.48

				lastSpawnDist += dist
				if (lastSpawnDist >= 10) {
					lastSpawnDist = 0
					const energy = Math.min(1, Math.hypot(velX, velY) * 1.1)
					trail[head] = {
						x: cursorX,
						y: cursorY,
						energy,
						vx: velX,
						vy: velY,
					}
					head = (head + 1) % TRAIL_LEN
				}
				kick()
			}

			prevX = cursorX
			prevY = cursorY
			prevTime = now
		}

		const onPointerLeave = () => {
			prevTime = 0
		}

		const onVisibilityChange = () => {
			if (document.hidden && rafId !== null) {
				window.cancelAnimationFrame(rafId)
				rafId = null
				clearAllElements()
			}
		}

		window.addEventListener('pointermove', onPointerMove, { passive: true })
		window.addEventListener('pointerleave', onPointerLeave, { passive: true })
		window.addEventListener('resize', resize, { passive: true })
		document.addEventListener('visibilitychange', onVisibilityChange)

		return () => {
			if (rafId !== null) window.cancelAnimationFrame(rafId)
			window.removeEventListener('pointermove', onPointerMove)
			window.removeEventListener('pointerleave', onPointerLeave)
			window.removeEventListener('resize', resize)
			document.removeEventListener('visibilitychange', onVisibilityChange)
			clearAllElements()
			if (gl) {
				if (buffer) gl.deleteBuffer(buffer)
				if (program) gl.deleteProgram(program)
			}
		}
	}, [])

	return (
		<canvas
			ref={canvasRef}
			className="sand-wake-canvas no-print"
			aria-hidden="true"
		/>
	)
}
