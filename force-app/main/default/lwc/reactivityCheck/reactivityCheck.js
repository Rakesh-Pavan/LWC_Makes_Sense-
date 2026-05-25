import { LightningElement, track } from 'lwc';

export default class ReactivityCheck extends LightningElement {
    // Public properties and @api variables are reactive
    userAddress = '123 Main St, Anytown, USA';
    @track userDetails = [
       {
                        "_id": "698e18fe3e9ffd61fde6721b",
                        "index": 0,
                        "guid": "547cd28f-bda4-47dc-b923-9267233d8b60",
                        "isActive": false,
                        "balance": "$3,313.87",
                        "picture": "http://placehold.it/32x32",
                        "age": 22,
                        "eyeColor": "green",
                        "name": "Tabitha Hatfield",
                        "gender": "female",
                        "company": "ANDRYX",
                        "email": "tabithahatfield@andryx.com",
                        "phone": "+1 (992) 503-3224",
                        "address": "898 Lombardy Street, Rehrersburg, Arizona, 3135",
                        "about": "Dolor deserunt tempor id occaecat aliquip cillum non laborum occaecat ad aute irure aute ut. Aliquip aliquip dolore eiusmod excepteur Lorem proident eu anim Lorem reprehenderit aliqua est. Laboris amet laborum labore ea minim ex voluptate.\r\n",
                        "registered": "2014-06-01T12:45:05 -06:-30",
                        "latitude": 16.776968,
                        "longitude": 126.998274,
                        "tags": [
                        "nostrud",
                        "reprehenderit",
                        "nulla",
                        "consectetur",
                        "enim",
                        "aliqua",
                        "duis"
                        ],
                        "friends": [
                        {
                            "id": 0,
                            "name": "Franks Manning"
                        },
                        {
                            "id": 1,
                            "name": "Price Hurley"
                        },
                        {
                            "id": 2,
                            "name": "Gladys Chambers"
                        }
                        ],
                        "greeting": "Hello, Tabitha Hatfield! You have 2 unread messages.",
                        "favoriteFruit": "strawberry"
                    }
                    ];
    handleUpdateAddress(){
        this.userAddress = '456 Main St, Anytown, USA';
        this.userDetails[0].guid = '456 Main St, Anytown, USA';
        this.userDetails[0].friends[0].name = 'Rakesh Pavan';
    }
}