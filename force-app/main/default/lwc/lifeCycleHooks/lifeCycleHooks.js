import { LightningElement } from 'lwc';

export default class LifeCycleHooks extends LightningElement {
    userName = 'Rakesh';
    handleNameChange(){
        this.userName = 'Rakesh Ramanujam';
    }

    renderedCallback() {
        // console.log('renderedCallback');
    }

    connectedCallback() {
        // console.log('connectedCallback');
    }

    constructor(){
        // Error during LWC component constructor phase: [Must call super constructor in derived class before accessing 'this' or returning from derived constructor]
        super();
        // console.log('constructor');
    }

    disconnectedCallback() {
        // console.log('disconnectedCallback');
    }

    errorCallback(stack,trace) {
        console.log('errorCallback');
        console.log(stack+'------'+trace);
    }

}