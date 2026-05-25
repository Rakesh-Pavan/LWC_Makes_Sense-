import { LightningElement, api, wire } from 'lwc';
import {getRecord, getFieldValue} from 'lightning/uiRecordApi';
import STATUS_FIELD from '@salesforce/schema/Case.Status';
import ORIGIN_FIELD from '@salesforce/schema/Case.Origin';
import SUBJECT_FIELD from '@salesforce/schema/Case.Subject';
import PRIORITY_FIELD from '@salesforce/schema/Case.Priority';

// this.caseRecord.data is the record data returned by getRecord
// It is used as parameter of getFieldValue(record,field) to get the field value of the record

export default class LoadRecordWithoutOutputField extends LightningElement {
    @api recordId;
    // four fields of case object
    fields = [STATUS_FIELD, ORIGIN_FIELD, SUBJECT_FIELD, PRIORITY_FIELD];

    @wire(getRecord, {
        recordId: '$recordId', 
        fields: '$fields'
    })
    caseRecord;

    get recordData(){
        if(this.caseRecord){
            return JSON.stringify(this.caseRecord);
        }
        return '';
    }

    get priority() {
        return getFieldValue(this.caseRecord.data, PRIORITY_FIELD);
    } 

    // ✅ Safe version
    get priority_temp() {
        if (this.caseRecord && this.caseRecord.data) {
            return this.caseRecord.data.fields.Priority.value;
        }
        return '';
    }

    get status() {
        return getFieldValue(this.caseRecord.data, STATUS_FIELD);
    }

    get origin() {
        return getFieldValue(this.caseRecord.data, ORIGIN_FIELD);
    }

    get subject() {
        return getFieldValue(this.caseRecord.data, SUBJECT_FIELD);
    }

}