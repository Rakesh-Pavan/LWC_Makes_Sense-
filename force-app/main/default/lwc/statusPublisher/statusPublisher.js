import { LightningElement, wire } from 'lwc';
// Import message service features required for publishing and the message channel
import { publish, MessageContext } from 'lightning/messageService';
import STATUS_CHANNEL from '@salesforce/messageChannel/StatusMessageChannel__c';

export default class StatusPublisher extends LightningElement {
    options = [
        { label: 'Online', value: 'online' },
        { label: 'Offline', value: 'offline' },
        { label: 'Busy', value: 'busy' }
    ];
     
    @wire(MessageContext)
    messageContext;

    
    
    status = '';
    handleChange(event){
        this.status = event.detail.value;
    }

    handleSubmit(){
        // Going to publish the data from the combobox to the message channel
        const payload = { status: this.status};
        publish(this.messageContext, STATUS_CHANNEL, payload);
    }
}