import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Global error overlay: shows runtime errors on the page for easier debugging
function showErrorOverlay(message: string) {
	try {
		let el = document.getElementById('global-error-overlay');
		if (!el) {
			el = document.createElement('div');
			el.id = 'global-error-overlay';
			el.style.position = 'fixed';
			el.style.left = '12px';
			el.style.right = '12px';
			el.style.top = '12px';
			el.style.zIndex = '99999';
			el.style.maxHeight = '40vh';
			el.style.overflow = 'auto';
			el.style.background = 'rgba(11,12,17,0.95)';
			el.style.color = '#ffb4b4';
			el.style.padding = '12px';
			el.style.border = '1px solid rgba(255,0,0,0.2)';
			el.style.borderRadius = '8px';
			el.style.fontFamily = 'monospace';
			el.style.fontSize = '12px';
			document.body.appendChild(el);
		}
		el.innerHTML = '';
		const pre = document.createElement('pre');
		pre.style.whiteSpace = 'pre-wrap';
		pre.style.margin = '0 0 8px 0';
		pre.style.fontFamily = 'monospace';
		pre.style.fontSize = '12px';
		pre.innerText = message;
		el.appendChild(pre);

		const btn = document.createElement('button');
		btn.innerText = 'Copy error';
		btn.style.padding = '6px 10px';
		btn.style.borderRadius = '6px';
		btn.style.border = 'none';
		btn.style.cursor = 'pointer';
		btn.style.background = '#0b1222';
		btn.style.color = '#fff';
		btn.onclick = () => {
			try {
				navigator.clipboard.writeText(message);
				btn.innerText = 'Copied';
				setTimeout(() => (btn.innerText = 'Copy error'), 2000);
			} catch (e) {
				// fallback
				const ta = document.createElement('textarea');
				ta.value = message;
				document.body.appendChild(ta);
				ta.select();
				document.execCommand('copy');
				document.body.removeChild(ta);
				btn.innerText = 'Copied';
				setTimeout(() => (btn.innerText = 'Copy error'), 2000);
			}
		};
		el.appendChild(btn);

		// Also persist the last runtime error to localStorage for remote debugging
		try {
			localStorage.setItem('lastRuntimeError', message);
		} catch (e) {
			// ignore storage errors (private mode, quota, etc.)
		}
		// Also emit to console so it appears in DevTools
		// eslint-disable-next-line no-console
		console.error('Runtime overlay:', message);
	} catch (e) {
		// ignore
	}
}

window.addEventListener('error', (ev) => {
	const msg = ev?.error ? `${ev.error?.message}\n\n${ev.error?.stack}` : String(ev.message || ev);
	showErrorOverlay(msg);
});

window.addEventListener('unhandledrejection', (ev) => {
	const reason = (ev as any).reason;
	const msg = reason?.stack ? `${reason.message}\n\n${reason.stack}` : String(reason);
	showErrorOverlay(`UnhandledRejection: ${msg}`);
});

createRoot(document.getElementById("root")!).render(<App />);
