import { LightningElement } from 'lwc';
import createAccount from '@salesforce/apex/ToastController.createAccount';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ToastDisplay extends LightningElement {
    accountName = '';

    handleNameChange(event) {
        this.accountName = event.target.value;
    }

    handleCreateAccount() {
        if (this.accountName) {
            createAccount({ accName: this.accountName })
                .then(() => {
                    // this.showToast('Success', 'Account created successfully!', 'success');
                    this.accountName = ''; // Clear the input field after successful creation.
                    console.log('Account created successfully!');
                    this.showToast('Success', 'Account created successfully!', 'success');
                })
                .catch(error => {
                    // this.showToast('Error', 'Failed to create account: ' + error.body.message, 'error');
                    console.error('Error creating account:', error);
                    this.showToast('Error', 'Failed to create account: ' + error.body.message, 'error');
                });
        } else {
            this.showToast('Error', 'Please enter an account name.', 'error');
        }
    }
    
    // Utility method to show toast messages.
    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant,
            mode: 'sticky'
        });
        this.dispatchEvent(event);
    }
}