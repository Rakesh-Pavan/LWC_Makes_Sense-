import { LightningElement, wire } from 'lwc';
import isAgentforceFeatureEnabled from '@salesforce/apex/FeatureFlagController.isAgentforceFeatureEnabled';

export default class FeatureFlagDemo extends LightningElement {
    
    // Property to hold the evaluated flag status
    isFeatureEnabled = false;

    // Wire the Apex method
    @wire(isAgentforceFeatureEnabled)
    wiredFlag({ error, data }) {
        if (data !== undefined) {
            this.isFeatureEnabled = data;
        } else if (error) {
            console.error('Error fetching feature flag', error);
            this.isFeatureEnabled = false; // Default to false on error for safety
        }
    }
}