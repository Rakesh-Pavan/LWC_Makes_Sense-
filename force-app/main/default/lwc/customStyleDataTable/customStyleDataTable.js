import { LightningElement, wire } from 'lwc';
import getContactList from '@salesforce/apex/ContactTriggerHandler.getContactList';

const columns = [
    { label: 'Name', fieldName: 'LastName' },
    { 
        label: 'Account Name', 
        fieldName: 'accountLink', 
        type: 'url', 
        typeAttributes: { 
            label: { fieldName: 'accountName' },  // ✅ string, not variable
            target: "_blank" 
        } 
    },
    { label: 'Rank', fieldName: 'Rank__c', type: 'number' },
    { 
        label: 'Title', 
        fieldName: 'Title', 
        type: 'text', 
        cellAttributes: { 
            class: { fieldName: 'titleColor' } 
        }
    },
    { label: 'Phone', fieldName: 'Phone', type: 'phone' },
    { label: 'Email', fieldName: 'Email', type: 'email' },
    { label: 'Picture', fieldName: 'Picture__c', type: 'url' },
];

export default class CustomStyleDataTable extends LightningElement {

    contacts;
    columns = columns;
    @wire(getContactList)
    contactList({ data, error }) {
        if (data) {
            // this.contacts = data;
            this.contacts = data.map(record => {
                let accountLink = '/' + record.AccountId;
                let accountName = record.Account.Name;
                let titleColor = 'slds-text-color_success';

                return {
                    ...record,
                    accountName: accountName,
                    accountLink: accountLink,
                    titleColor: titleColor
                };
            });
        }
        if (error) {
            console.error(error);
        }
    }
}
