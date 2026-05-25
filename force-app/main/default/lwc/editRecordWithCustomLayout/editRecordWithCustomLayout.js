import { LightningElement, api } from 'lwc';

export default class EditRecordWithCustomLayout extends LightningElement {
    @api recordId;
    objectApiName = 'Case';

    handleOnSuccess(event){
        console.log('Record Updated Successfully');
    }
}