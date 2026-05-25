import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';

import { createRecord } from 'lightning/uiRecordApi';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';

import CASE_OBJECT from '@salesforce/schema/Case';
import PRIORITY from '@salesforce/schema/Case.Priority';
import SUBJECT from '@salesforce/schema/Case.Subject';
import DESCRIPTION from '@salesforce/schema/Case.Description';
import RECORDTYPEID from '@salesforce/schema/Case.RecordTypeId';

export default class CustomCaseCreator extends NavigationMixin(LightningElement) {
    subject = '';
    description = '';
    priority = '';
    options = [
        { label: 'Low', value: 'Low' },
        { label: 'Medium', value: 'Medium' },
        { label: 'High', value: 'High' }
    ];

    recordTypeId = '';
    /*
    {
    "012000000000000AAA": {
      "available": true,
      "defaultRecordTypeMapping": false,
      "master": true,
      "name": "Master",
      "recordTypeId": "012000000000000AAA"
    },
    "012gK000003kVFBQA2": {
      "available": true,
      "defaultRecordTypeMapping": true,
      "master": false,
      "name": "Customer Portal",
      "recordTypeId": "012gK000003kVFBQA2"
    }
}
     */
    // Use getObjectInfo to retrieve metadata about the Case object, which can be useful for dynamic field handling or validation without calling apex.
    @wire(getObjectInfo, { objectApiName: CASE_OBJECT }) 
    getCaseInfo({ data, error }) {
        if(data) {
            let recordTypeDetails = data.recordTypeInfos;
            Object.keys(recordTypeDetails).forEach(key => {
                if(recordTypeDetails[key].name === 'Customer Portal') {
                    this.recordTypeId = recordTypeDetails[key].recordTypeId;
                    console.log('Found Customer Portal record type ID:', recordTypeDetails[key].recordTypeId);     
                }
            })
        }
        else if(error) {
            console.error(error.body.message);
        }
    };

    handleSubjectChange(event) {
        this.subject = event.detail.value;
    }

    handleDescriptionChange(event) {
        this.description = event.detail.value;
    }

    handlePriorityChange(event) {
        this.priority = event.detail.value;
    }

    async handleCreate(){
        // Here you can implement the logic to create a case record using Apex or Lightning Data Service
            const fields = {};
            // Map the user input to the fields
            fields[SUBJECT.fieldApiName] = this.subject;
            fields[DESCRIPTION.fieldApiName] = this.description;
            fields[PRIORITY.fieldApiName] = this.priority;
            fields[RECORDTYPEID.fieldApiName] = this.recordTypeId; // Set the Record Type ID for Customer Portal
            // Configure your recordInput object with the object and field API names
            const recordInput = { apiName: CASE_OBJECT.objectApiName, fields };
            await createRecord(recordInput)
            .then((result)=>{
                // alert('Case created successfully ' + result);
                this.showToast('Success', 'Case created successfully!', 'success', 'sticky');
                // Navigate to the newly created case record page
                this.navigateToRecord(result.id);
            })
            .catch((error) => {
                // alert('Error creating case: ' + error.body.message);
                this.showToast('Error', 'Failed to create case: ' + error.body.message, 'error', 'sticky');
            });
    }

    showToast(title, message, variant, mode) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant,
            mode: mode
        });
        this.dispatchEvent(event);
   }

    navigateToRecord(recordId) {
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: recordId,
                objectApiName: 'Case',
                actionName: 'view'
            }
        });
    }
    
}