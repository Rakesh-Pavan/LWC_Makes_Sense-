import { LightningElement } from 'lwc';

export default class ChildToParentEvents extends LightningElement {
    productSelected;
    productName;
    productPrice;
    productCurrency;

    handleProdSelect(event){
        this.productSelected = event.detail;
    }

    handleObjectSelect(event){
        const {name,price,currency} = event.detail;        
        this.productName = name;
        this.productPrice = price;
        this.productCurrency = currency;
    }

}