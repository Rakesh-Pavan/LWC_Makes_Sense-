import { LightningElement, api, wire, track } from 'lwc';
import { getRecord }  from 'lightning/uiRecordApi';
import getEmbedConfig from '@salesforce/apex/PowerBiEmbedController.getEmbedConfig';
import { CurrentPageReference } from 'lightning/navigation';
 
export default class PowerBIEmbed extends LightningElement {
 
  // ── Public properties (set in App Builder) ────────────────────────
  @api reportConfigName;      // API name of PBI_Report_Config__mdt record
  @api reportHeight = '600';  // iFrame height in px
  @api filterEnabled = false; // Pass record ID as report filter
 
  // ── Internal state ────────────────────────────────────────────────
  @api recordId;              // Injected by Salesforce on record pages
  @track embedUrl;
  @track isLoading = true;
  @track hasError  = false;
  @track errorMessage = '';
 
  connectedCallback() {
    this.loadReport();
  }
 
  async loadReport() {
    this.isLoading = true;
    this.hasError  = false;
    try {
      const result = await getEmbedConfig({
        reportConfigName : this.reportConfigName  // user identity resolved server-side
      });
 
      // User-Owned-Data: check if authorisation is needed
      if (result.status === 'NEEDS_AUTHORISATION') {
        this.isLoading    = false;
        this.hasError     = true;
        this.errorMessage = 'Power BI not yet authorised. Re-authorise in your Salesforce profile.';
        return;
      }
 
      // User's own Azure AD access token is the embed token
      let url = result.embedUrl
        + '&accessToken=' + encodeURIComponent(result.accessToken)
        + '&autoAuth=true';
 
      }
 
      this.embedUrl  = url;
      this.isLoading = false;
 
    } catch (error) {
      this.isLoading     = false;
      this.hasError      = true;
      this.errorMessage  =
        (error.body && error.body.message) || 'Unable to load report.';
      console.error('[PowerBiEmbed] Token fetch failed:', error);
    }
  }
 
  get frameStyle() {
    return `height:${this.reportHeight}px; width:100%; border:none;`;
  }
}
