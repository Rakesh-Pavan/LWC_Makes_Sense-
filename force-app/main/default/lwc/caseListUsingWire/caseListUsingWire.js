import { LightningElement, wire } from 'lwc';
import getCases from '@salesforce/apex/CaseController.getCases';

export default class CaseListUsingWire extends LightningElement {
    caseList;
    @wire(getCases)
    wiredCases({data, error}){
        if(data) {
            this.caseList = data;
        }
        if(error) {
            console.error(error.body.message);
        }
    }
}