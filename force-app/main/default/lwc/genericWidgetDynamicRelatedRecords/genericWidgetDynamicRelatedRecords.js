import { LightningElement, api } from 'lwc';
import getRelatedRecords from '@salesforce/apex/RelatedRecordsController.getRelatedRecords';

export default class GenericWidgetDynamicRelatedRecords extends LightningElement {
    @api recordId;
    relatedRecords = [];
    @api childObjectApiName = 'Contact';
    @api lookUpFieldApiName = 'AccountId';
    @api fields = 'Id, Name, Email, AccountId';
    @api columns = [
        { label: 'Name', fieldName: 'Name' },
        { label: 'Email', fieldName: 'Email' },
        { label: 'AccountId', fieldName: 'AccountId' }
    ];

    connectedCallback() {
        this.fetchRelatedRecords();
    }

    async fetchRelatedRecords() {
        try {
            const records = await getRelatedRecords({
                recordId: this.recordId,
                childObjectApiName: this.childObjectApiName,
                lookUpFieldApiName: this.lookUpFieldApiName,
                fields: this.fields
            });
            this.relatedRecords = records || [];
            // eslint-disable-next-line no-console
            console.log('Related Records: ', JSON.stringify(this.relatedRecords));
        } catch (error) {
            const message =
                (error && error.body && error.body.message) ||
                (error && error.message) ||
                'Unknown error fetching related records';
            // eslint-disable-next-line no-console
            console.error('Error fetching related records: ', message);
        }
    }
}
