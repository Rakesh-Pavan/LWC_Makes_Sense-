import { LightningElement } from 'lwc';

export default class ParentLifeCycleHook extends LightningElement {
    name;
    handleParentClick() {
        console.log('Parent button clicked');
        this.name = 'Raj Shamani';

    }

     renderedCallback() {
        console.log('parent - renderedCallback');
    }

    connectedCallback() {
        console.log('parent - connectedCallback');
    }

    constructor(){
        // Error during LWC component constructor phase: [Must call super constructor in derived class before accessing 'this' or returning from derived constructor]
        super();
        console.log('parent - constructor');
    }

    disconnectedCallback() {
        console.log('parent - disconnectedCallback');
    }

    errorCallback(stack,trace) {
        console.log('parent - errorCallback');
        console.log(stack+'------'+trace);
    }
}