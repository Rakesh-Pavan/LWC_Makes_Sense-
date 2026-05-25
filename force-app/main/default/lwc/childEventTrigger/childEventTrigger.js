import { LightningElement } from 'lwc';

export default class ChildEventTrigger extends LightningElement {
    productSelected;

    handleProductSelection(){
        this.productSelected = 'Apple Macbook Pro';

        // Create a custom event with the name 'prodSelect' and pass the selected product as event detail
        const event = new CustomEvent('prodselect',{
            detail: this.productSelected
        });

        this.dispatchEvent(event);


        // Creating a custom event to send a object as event detail
        const eventWithObject = new CustomEvent('objectselect',{
            detail: {
            name: 'Apple Macbook Pro',
            price: 1999,
            currency: 'USD'
            }
        });

        this.dispatchEvent(eventWithObject);
    }
}