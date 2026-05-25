import { LightningElement, api } from 'lwc';

export default class ChildLifeCycleHook extends LightningElement {
    @api name;
    _internalName;
    handleChildClick() {
        console.log('Child button clicked');
        this._internalName = 'Pavan';
    }

     renderedCallback() {
        console.log('Child - renderedCallback');
    }

    connectedCallback() {
        this._internalName = this.name;
        console.log('Child - connectedCallback');
    }

    constructor(){
        // Error during LWC component constructor phase: [Must call super constructor in derived class before accessing 'this' or returning from derived constructor]
        super();
        console.log('Child - constructor');
    }

    disconnectedCallback() {
        console.log('Child - disconnectedCallback');
    }

    errorCallback(stack,trace) {
        console.log('Child - errorCallback');
        console.log(stack+'------'+trace);
    }
}