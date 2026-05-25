import { LightningElement } from 'lwc';

export default class PowerBISignInView extends LightningElement {
    
    handleSignInClick() {
        // Dispatch a custom event named 'signin'
        // This matches the 'onsignin' listener we put in the parent HTML: 
        // <c-power-b-i-sign-in-view onsignin={handleAuthRedirect}></c-power-b-i-sign-in-view>
        this.dispatchEvent(new CustomEvent('signin'));
    }
    
}