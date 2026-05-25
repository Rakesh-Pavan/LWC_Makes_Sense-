import { LightningElement, api, track } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import POWERBI_JS from '@salesforce/resourceUrl/PowerBIJS';
import getPowerBIToken from '@salesforce/apex/PowerBiEmbedController.getPowerBIToken';

export default class EmbedPBIUserOwnData extends LightningElement {
    @api workspaceId;
    @api reportId;

    @track errorMessage;
    @track isAuthError = false;
    @track isGenericError = false;
    @track isLoading = true;

    powerBiInitialized = false;
    accessToken;

    renderedCallback() {
        if (this.powerBiInitialized) {
            return;
        }

        loadScript(this, POWERBI_JS)
            .then(() => {
                this.powerBiInitialized = true;
                this.fetchTokenAndRender();
            })
            .catch(error => {
                this.setGenericError('Failed to load Power BI script: ' + error.message);
            });
    }

    fetchTokenAndRender() {
        getPowerBIToken()
            .then(result => {
                this.accessToken = result.accessToken;
                this.embedReport();
            })
            .catch(error => {
                // Auth failure — show sign-in UI
                this.isAuthError = true;
                this.isLoading = false;
                console.error('Token Error:', error);
            });
    }

    embedReport() {
        const reportContainer = this.template.querySelector('.report-container');

        if (!this.workspaceId || !this.reportId) {
            this.setGenericError('Workspace ID or Report ID is missing.');
            return;
        }

        const embedUrl = `https://app.powerbi.com/reportEmbed?reportId=${this.reportId}`;

        const config = {
            type: 'report',
            tokenType: window.powerbi.models.TokenType.Aad,
            accessToken: this.accessToken,
            embedUrl: embedUrl,
            id: this.reportId,
            settings: {
                panes: {
                    filters: { expanded: false, visible: true },
                    pageNavigation: { visible: true }
                }
            }
        };

        try {
            window.powerbi.embed(reportContainer, config);
            this.isLoading = false;
        } catch (err) {
            this.setGenericError('Error embedding report: ' + err.message);
        }
    }

    setGenericError(message) {
        this.errorMessage = message;
        this.isGenericError = true;
        this.isLoading = false;
    }

    handleAuthRedirect() {
        const initUrl = `/services/auth/oauth/PowerBI_AzureAD`;
        window.open(initUrl, '_blank');
    }
}