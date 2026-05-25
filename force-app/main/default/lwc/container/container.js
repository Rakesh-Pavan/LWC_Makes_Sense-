import { LightningElement, api } from 'lwc';

export default class Container extends LightningElement {
    @api isAvailable;
    @api productList;
    showTemplate = false;
    @api handleCalculations(){
        // perform some calculations here and pass the calculated value to the child component using api decorator.
            this.showTemplate = true;
    }
}