import { LightningElement, api, wire } from 'lwc';
import { getRecord } from 'lightning/uiRecordApi';
import ACCOUNT_NAME from '@salesforce/schema/Account.Name';
import getTasksByAccountName from '@salesforce/apex/DependentWireController.getTasksByAccountName';

export default class DependentWires extends LightningElement {
    @api recordId;
    accName = '';
    fields = [ACCOUNT_NAME]; // Specify the fields you want to retrieve from the Account object.
    taskList;
    tasksFound = false;
    @wire(getRecord, {recordId: '$recordId', fields: '$fields'})
    wiredAccount({data, error}){
        if(data) {
            // console.log('Data-->'+JSON.stringify(data));
            this.accName = data.fields.Name.value; // Access the Account Name field value from the retrieved record data.
        }
        else if (error) {
            console.error('Error-->'+error.body.message);
        }
    }

    @wire(getTasksByAccountName, {accountName: '$accName'})
    wiredTasks({data, error}){
        if(data) {
            this.taskList = data;
            this.tasksFound = this.taskList.length > 0; // Set tasksFound to true if there are tasks in the list, otherwise false.
        }
        else if(error) {
            console.error('Error fetching tasks: '+error.body.message);
        }
    }
}