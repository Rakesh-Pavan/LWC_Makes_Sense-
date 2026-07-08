import { LightningElement, track, wire } from 'lwc';
import getAccountPage from '@salesforce/apex/AccountPaginationController.getAccountPage';

export default class AccountPaginator extends LightningElement {
    @track accounts = [];
    
    // Pagination variables
    pageNumber = 1;
    pageSize = 20;
    totalRecords = 0;
    totalPages = 0;

    // Call the Apex method
    @wire(getAccountPage, { pageNumber: '$pageNumber', pageSize: '$pageSize' })
    wiredAccounts({ error, data }) {
        if (data) {
            this.accounts = data.records;
            this.totalRecords = data.totalRecords;
            this.totalPages = Math.ceil(this.totalRecords / this.pageSize);
            console.log('Method called with page number:', this.pageNumber); // Temp changes
        } else if (error) {
            console.error('Error fetching accounts:', error);
        }
    }

    // Handlers for button clicks
    handlePrevious() {
        if (this.pageNumber > 1) {
            this.pageNumber -= 1;
        }
    }

    handleNext() {
        if (this.pageNumber < this.totalPages) {
            this.pageNumber += 1;
        }
    }

    // Disable logic for UI buttons
    get isFirstPage() {
        return this.pageNumber === 1;
    }

    get isLastPage() {
        return this.pageNumber >= this.totalPages;
    }
}