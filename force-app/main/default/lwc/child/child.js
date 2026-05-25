import { LightningElement, api } from 'lwc';

export default class Child extends LightningElement {
    @api productList;
    @api productName;
    @api productPrice;
}