import { LightningElement, wire } from 'lwc';
import { subscribe, MessageContext } from 'lightning/messageService';
import STATUS_CHANNEL from '@salesforce/messageChannel/StatusMessageChannel__c';

export default class StatusSubscriber extends LightningElement {

    @wire(MessageContext)
    messageContext;
    status = '';
    receivedMessage = '';
    connectedCallback() {
        subscribe(this.messageContext, STATUS_CHANNEL, (payload) => {
            this.status = payload.status;
            if(this.status === 'online'){
                this.receivedMessage = 'User is Online and has published a video';
            }
            else if(this.status === 'offline'){
                this.receivedMessage = 'User is Offline and has unpublished a video';
            }
            else if(this.status === 'busy'){
                this.receivedMessage = 'User is Busy and has published a new video';
            }
        })
    }
}