import { LightningElement } from 'lwc';

export default class CreateARecord extends LightningElement {
    objectApiName = 'Case';
    fields = ['Status', 'Origin', 'Subject', 'Priority'];
}