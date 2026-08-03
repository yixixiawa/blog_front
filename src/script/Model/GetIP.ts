export interface WebRTCIpCandidate {
	candidate: string
	ip: string
	type: 'host' | 'srflx' | 'relay' | 'prflx' | 'unknown'
	protocol?: string
	port?: number
}

export interface WebRTCProbeResult {
	supported: boolean
	success: boolean
	timeout: boolean
	candidates: WebRTCIpCandidate[]
	hostCandidates: WebRTCIpCandidate[]
	srflxCandidates: WebRTCIpCandidate[]
	relayCandidates: WebRTCIpCandidate[]
	error?: string
}

type PeerConnectionCtor = typeof RTCPeerConnection | undefined

function getPeerConnectionCtor(): PeerConnectionCtor {
	if (typeof window === 'undefined') {
		return undefined
	}

	return window.RTCPeerConnection
}

function parseCandidate(candidateLine: string): WebRTCIpCandidate | null {
	const parts = candidateLine.split(' ')
	const address = parts[4] || ''
	const candidateTypeIndex = parts.indexOf('typ')
	const type = candidateTypeIndex >= 0 ? parts[candidateTypeIndex + 1] : 'unknown'
	const portIndex = parts.findIndex((part) => /^\d+$/.test(part))
	const protocolIndex = parts.findIndex((part) => part === 'udp' || part === 'tcp')

	if (!address) {
		return null
	}

	const candidateType = type === 'host' || type === 'srflx' || type === 'relay' || type === 'prflx'
		? type
		: 'unknown'

	return {
		candidate: candidateLine,
		ip: address,
		type: candidateType,
		protocol: protocolIndex >= 0 ? parts[protocolIndex] : undefined,
		port: portIndex >= 0 ? Number(parts[portIndex]) : undefined,
	}
}

export async function probeWebRTCIp(timeoutMs = 8000): Promise<WebRTCProbeResult> {
	const PeerConnection = getPeerConnectionCtor()

	if (!PeerConnection) {
		return {
			supported: false,
			success: false,
			timeout: false,
			candidates: [],
			hostCandidates: [],
			srflxCandidates: [],
			relayCandidates: [],
			error: '当前浏览器不支持 WebRTC',
		}
	}

	const collected = new Map<string, WebRTCIpCandidate>()

	return await new Promise<WebRTCProbeResult>((resolve) => {
		const pc = new PeerConnection({
			iceServers: [
				{ urls: 'stun:stun.l.google.com:19302' },
				{ urls: 'stun:stun1.l.google.com:19302' },
			],
		})

		const cleanup = (result: WebRTCProbeResult) => {
			try {
				pc.onicecandidate = null
				pc.onicegatheringstatechange = null
				pc.onicecandidateerror = null
				pc.close()
			} catch {
				// Ignore cleanup errors.
			}

			resolve(result)
		}

		const finish = (timeout = false) => {
			const candidates = Array.from(collected.values())
			const hostCandidates = candidates.filter((item) => item.type === 'host')
			const srflxCandidates = candidates.filter((item) => item.type === 'srflx')
			const relayCandidates = candidates.filter((item) => item.type === 'relay')

			cleanup({
				supported: true,
				success: candidates.length > 0,
				timeout,
				candidates,
				hostCandidates,
				srflxCandidates,
				relayCandidates,
			})
		}

		const timer = window.setTimeout(() => {
			finish(true)
		}, timeoutMs)

		pc.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
			if (!event.candidate) {
				window.clearTimeout(timer)
				finish(false)
				return
			}

			const parsed = parseCandidate(event.candidate.candidate)
			if (parsed) {
				collected.set(`${parsed.type}:${parsed.ip}:${parsed.port ?? ''}`, parsed)
			}
		}

		pc.onicegatheringstatechange = () => {
			if (pc.iceGatheringState === 'complete') {
				window.clearTimeout(timer)
				finish(false)
			}
		}

		pc.onicecandidateerror = () => {
			// Some STUN failures are expected in restricted networks, so keep gathering.
		}

		try {
			pc.createDataChannel('webrtc-ip-probe')
			void pc.createOffer({ offerToReceiveAudio: false, offerToReceiveVideo: false })
				.then((offer: RTCSessionDescriptionInit) => pc.setLocalDescription(offer))
				.catch((error: unknown) => {
					window.clearTimeout(timer)
					cleanup({
						supported: true,
						success: false,
						timeout: false,
						candidates: [],
						hostCandidates: [],
						srflxCandidates: [],
						relayCandidates: [],
						error: error instanceof Error ? error.message : '创建 WebRTC 连接失败',
					})
				})
		} catch (error: unknown) {
			window.clearTimeout(timer)
			cleanup({
				supported: true,
				success: false,
				timeout: false,
				candidates: [],
				hostCandidates: [],
				srflxCandidates: [],
				relayCandidates: [],
				error: error instanceof Error ? error.message : '初始化 WebRTC 连接失败',
			})
		}
	})
}

export function isWebRTCSupported(): boolean {
	return Boolean(getPeerConnectionCtor())
}
