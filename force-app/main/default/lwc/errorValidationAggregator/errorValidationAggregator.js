import { LightningElement } from 'lwc';

export default class ErrorValidationAggregator extends LightningElement {
    name='';
    email='';
    phone='';
    age = '';
    errors = [];

    handleChange(event){
        // Dynamically getting the field name from the data-field attribute of the input element
        const field = event.target.dataset.field;
        // Dynamically setting the value of the field based on the data-field attribute of the input element
        this[field] = event.target.value;        
    }

    validate(){
        const errs = [];
        if(!this.name){
            errs.push({ field: 'name', errorMessage: 'Name is required' });
        }
        if(!this.email){
            errs.push({ field: 'email', errorMessage: 'Email is required' });
        }
        if(!this.phone){
            errs.push({ field: 'phone', errorMessage: 'Phone is required' });
        }
        if(!this.age){
            errs.push({ field: 'age', errorMessage: 'Age is required' });
        }
        return errs;

    }

    handleSubmit(){
        this.errors = this.validate();
        console.log(JSON.stringify(this.errors));
    }
}