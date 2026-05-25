import { LightningElement, api, track } from 'lwc';
import formFactor from '@salesforce/client/formFactor';
import { NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class EmbedPowerBILwc extends NavigationMixin(LightningElement) {
    @api title;
    @api embedUrl;
    @track isLaunching = false;

    // Private references for cleanup
    _visibilityHandler = null;
    _pagehideHandler   = null;
    _pageshowHandler   = null;
    _fallbackTimer     = null;

    // ─── Parsed URL params ───────────────────────────────────────────────────

    get reportId() {
        return this._getUrlParam('reportId');
    }

    get ctid() {
        return this._getUrlParam('ctid');
    }

    _getUrlParam(param) {
        if (!this.embedUrl) return null;
        try {
            return new URL(this.embedUrl).searchParams.get(param);
        } catch (e) {
            console.error(`[EmbedPowerBI] Failed to parse ${param} from embedUrl:`, e);
            return null;
        }
    }

    // ─── Device detection ────────────────────────────────────────────────────

    get isMobile() {
        return formFactor === 'Small';
    }

    get isIOS() {
        return /iPad|iPhone|iPod/i.test(navigator.userAgent);
    }

    get isAndroid() {
        return /Android/i.test(navigator.userAgent);
    }

    // ─── Deep link construction ──────────────────────────────────────────────

    get _deepLinkParams() {
        let params = `ReportObjectId=${this.reportId}`;
        if (this.ctid) params += `&ctid=${this.ctid}`;
        return params;
    }

    get _iosDeepLink() {
        return `mspbi://app/OpenReport?${this._deepLinkParams}`;
    }

    get _androidIntentUrl() {
        const fallback = encodeURIComponent(this._androidStoreUrl);
        return (
            `intent://app/OpenReport?${this._deepLinkParams}` +
            `#Intent;scheme=mspbi;package=com.microsoft.powerbim;` +
            `S.browser_fallback_url=${fallback};end`
        );
    }

    get _iosStoreUrl() {
        return 'https://apps.apple.com/us/app/microsoft-power-bi/id929738808';
    }

    get _androidStoreUrl() {
        return 'https://play.google.com/store/apps/details?id=com.microsoft.powerbim';
    }

    // ─── Button handler ──────────────────────────────────────────────────────

    openReport(event) {
        event.preventDefault();

        if (!this.reportId) {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Configuration Error',
                message: 'Invalid report URL. Please contact your administrator.',
                variant: 'error',
                mode: 'sticky'
            }));
            return;
        }

        if (!this.isIOS && !this.isAndroid) return;

        this._cleanup();
        this.isLaunching = true;

        if (this.isAndroid) {
            this._launchAndroid();
        } else {
            this._launchIOS();
        }
    }

    // ─── Platform-specific launchers ─────────────────────────────────────────

    _launchAndroid() {
        // Android works perfectly — no changes
        window.location.href = this._androidIntentUrl;
        setTimeout(() => {
            this.isLaunching = false;
        }, 1500);
    }

    _launchIOS() {
        /*
         * FIX HISTORY:
         *
         * Attempt 1 — window.location.href = mspbi://...
         *   Problem: Navigated the WKWebView context away, destroying the JS
         *   execution context. Fallback timer never fired. Spinner stuck forever.
         *
         * Attempt 2 — window.open(mspbi://..., '_blank')
         *   Problem: Salesforce Mobile WKWebView completely blocks window.open
         *   for ALL URLs (both custom schemes and https). Timer fired correctly
         *   but neither the deep link nor the App Store fallback ever opened.
         *
         * Final Fix — NavigationMixin.Navigate with type: 'standard__webPage'
         *   This is Salesforce's own navigation API. It routes custom URL
         *   schemes (mspbi://) through iOS's native URL dispatcher which opens
         *   Power BI, and handles https:// URLs via Salesforce's in-app browser
         *   which correctly routes App Store links to the App Store app.
         *   Critically, it does NOT navigate the current page away, so the
         *   timer and all event listeners remain fully alive.
         */

        // visibilitychange: page goes to background when Power BI opens
        this._visibilityHandler = () => {
            this._cleanup();
            this.isLaunching = false;
        };

        // pagehide: more reliable than visibilitychange in WKWebView
        this._pagehideHandler = () => {
            this._cleanup();
            this.isLaunching = false;
        };

        // pageshow: user returns to the page — always reset spinner
        this._pageshowHandler = () => {
            this._cleanup();
            this.isLaunching = false;
        };

        document.addEventListener('visibilitychange', this._visibilityHandler);
        window.addEventListener('pagehide',           this._pagehideHandler);
        window.addEventListener('pageshow',           this._pageshowHandler);

        /*
         * NavigationMixin.Navigate routes mspbi:// through iOS's native
         * URL dispatcher — opens Power BI if installed, silently fails if not.
         * Does NOT navigate the current page, so our timer stays alive.
         */
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: { url: this._iosDeepLink }
        });

        /*
         * Fallback: if the page is still visible after 2.5s,
         * Power BI is not installed — send user to the App Store.
         */
        this._fallbackTimer = setTimeout(() => {
            this._cleanup();
            this.isLaunching = false;
            if (!document.hidden) {
                this[NavigationMixin.Navigate]({
                    type: 'standard__webPage',
                    attributes: { url: this._iosStoreUrl }
                });
            }
        }, 2500);
    }

    // ─── Cleanup ─────────────────────────────────────────────────────────────

    _cleanup() {
        if (this._visibilityHandler) {
            document.removeEventListener('visibilitychange', this._visibilityHandler);
            this._visibilityHandler = null;
        }
        if (this._pagehideHandler) {
            window.removeEventListener('pagehide', this._pagehideHandler);
            this._pagehideHandler = null;
        }
        if (this._pageshowHandler) {
            window.removeEventListener('pageshow', this._pageshowHandler);
            this._pageshowHandler = null;
        }
        if (this._fallbackTimer) {
            clearTimeout(this._fallbackTimer);
            this._fallbackTimer = null;
        }
    }

    disconnectedCallback() {
        this._cleanup();
    }
}