import { LightningElement, api, wire } from 'lwc';
import { updateRecord } from 'lightning/uiRecordApi';
import getContactListByAccountId from '@salesforce/apex/ContactTriggerHandler.getContactListByAccountId';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

const columns = [
    { label: 'Name', fieldName: 'Name', editable: true },
    { label: 'First Name', fieldName: 'FirstName', editable: true },
    { label: 'Last Name', fieldName: 'LastName', editable: true },
    { label: 'Title', fieldName: 'Title', editable: true },
    { label: 'Phone', fieldName: 'Phone', type: 'phone', editable: true },
    { label: 'Email', fieldName: 'Email', type: 'email', editable: true }
];

export default class EditDataTableRows extends LightningElement {
    @api recordId;
    columns = columns;
    contactList;    
    draftValues = [];
    wiredContactListResult;
    @wire(getContactListByAccountId, { accountId: '$recordId' })
    wiredContactList(result){
        this.wiredContactListResult = result;
        if (result.data) {
            this.contactList = result.data;
        }
        if (result.error) {
            console.error(result.error);
        }
    }

    handleSave(event) {
        console.log("Inside handle save method");
        this.draftValues = event.detail.draftValues;
        let records = event.detail.draftValues;
        // Either we can use updateRecord wire or call apex method to update the records in database
        console.log('Updated Fields: ', this.draftValues);
        const recordInputs = this.draftValues.map(draft => {
            const fields = Object.assign({}, draft);
            return { fields };
        });
        console.log('Record Inputs: ', JSON.stringify(recordInputs));

        // ✅ Promise.all to handle multiple record updates
        // Update the record using the recordInput object
        Promise.all(recordInputs.map(recordInput => updateRecord(recordInput)))
        .then(() => {            
            this.dispatchEvent(new ShowToastEvent({
                title: 'Success',
                message: 'Records updated successfully',
                variant: 'success'
            }));
            this.draftValues = [];
            return refreshApex(this.wiredContactListResult);
        })
        .catch((error) => {
            console.log("Inside update Record Error method");
            console.log(error.body.message);
            
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: 'Error updating records',
                variant: 'error'
            }));
        });
    }
}