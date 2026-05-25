import { LightningElement } from 'lwc';

export default class Owner extends LightningElement {
    // can pass both the primitive and Non primitive data types as attributes to the child component using api decorator.
    productList = [
    {id: 1, name: 'Laptop', price: 1000},
    {id: 2, name: 'Phone', price: 500},
    {id: 3, name: 'Tablet', price: 300}
    ];

    isAvailable = true;

    hanleOnClick(){
        // console.log('Button has been clicked');
        this.template.querySelector('c-container').handleCalculations();
    }

}