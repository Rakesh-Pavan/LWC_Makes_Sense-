import { LightningElement } from 'lwc';

export default class CaseFormWithEvents extends LightningElement {
    objectApiName = 'Case';

    handleOnSuccess(event){
        // Record is created successfully. 
        // We can use event.detail to get the id of the created record and 
        // perform any action like navigation or showing a toast message.
        console.log('Case created successfully:', event.detail);
    }

    // Submit event contain data entered by user in the form. We can use that data to perform any custom validation or logic before record is created.
    handleOnSubmit(event){
        // Prevent default submission to perform custom logic before record is created
        event.preventDefault();
        alert('Form submitted with values: ' + JSON.stringify(event.detail.fields));
    }
}