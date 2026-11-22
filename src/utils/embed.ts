export const EMBED_STORAGE_KEY = 'wattsan_embed_mode'

/** Reads persisted embed flag safely (cross-origin iframes may restrict storage). */
export const readStoredEmbedMode = (): boolean => {
	if (typeof window === 'undefined') return false
	try {
		return window.sessionStorage.getItem(EMBED_STORAGE_KEY) === '1'
	} catch {
		return false
	}
}

/** Syncs embed flag to sessionStorage and the root `data-embed` attribute. */
export const applyEmbedMode = (enabled: boolean): void => {
	if (typeof window === 'undefined') return
	try {
		if (enabled) {
			window.sessionStorage.setItem(EMBED_STORAGE_KEY, '1')
		} else {
			window.sessionStorage.removeItem(EMBED_STORAGE_KEY)
		}
	} catch {
		// Storage may be blocked inside third-party iframes; in-memory store still tracks it.
	}

	if (enabled) {
		document.documentElement.dataset.embed = 'true'
	} else {
		delete document.documentElement.dataset.embed
	}
}

/** Resolves embed state from the `?mode=` param, falling back to stored/memory state. */
export const resolveEmbedMode = (
	modeParam: string | null,
	currentState: boolean
): boolean => {
	if (modeParam === 'embed') {
		applyEmbedMode(true)
		return true
	}

	if (modeParam !== null) {
		applyEmbedMode(false)
		return false
	}

	const active = readStoredEmbedMode() || currentState
	if (typeof document !== 'undefined') {
		if (active) {
			document.documentElement.dataset.embed = 'true'
		} else {
			delete document.documentElement.dataset.embed
		}
	}
	return active
}

/** Inline script run before hydration to prevent flashing header/footer in embed mode. */
export const EMBED_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(window.location.search).get('mode');if(p==='embed'){try{sessionStorage.setItem('${EMBED_STORAGE_KEY}','1')}catch(e){}document.documentElement.dataset.embed='true'}else if(p!==null){try{sessionStorage.removeItem('${EMBED_STORAGE_KEY}')}catch(e){}}else{try{if(sessionStorage.getItem('${EMBED_STORAGE_KEY}')==='1')document.documentElement.dataset.embed='true'}catch(e){}}}catch(e){}})();`
