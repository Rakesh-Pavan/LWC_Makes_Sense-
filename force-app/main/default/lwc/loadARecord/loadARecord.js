import { LightningElement, api } from 'lwc';

export default class LoadARecord extends LightningElement {
    // recordId is a standard property that gets the Id of the current record when the component is placed on a record page.
    @api recordId;
    objectApiName = "Account";
    fields = ['Name', 'BillingAddress', 'Description'];
}