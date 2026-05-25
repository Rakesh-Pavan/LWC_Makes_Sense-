public with sharing class AccountPaginationController {

    // Wrapper class to hold both the total count and the records
    public class PagedResult {
        @AuraEnabled public Integer totalRecords;
        @AuraEnabled public List<Account> records;
    }

    @AuraEnabled(cacheable=true)
    public static PagedResult getAccountPage(Integer pageNumber, Integer pageSize) {
        // Fallback checks to prevent null pointer exceptions
        Integer pSize = (pageSize != null && pageSize > 0) ? pageSize : 10;
        Integer pNumber = (pageNumber != null && pageNumber > 0) ? pageNumber : 1;
        
        // Calculate the offset (e.g., Page 1 = offset 0, Page 2 = offset 10)
        Integer offsetValue = (pNumber - 1) * pSize;
        
        PagedResult result = new PagedResult();
        
        // 1. Get the total number of records for the frontend to calculate total pages
        // Note: You can add WHERE clauses here if you are filtering the 500 accounts
        result.totalRecords = [SELECT COUNT() FROM Account];
        
        // 2. Fetch only the specific 10 records for the requested page
        result.records = [SELECT Id, Name, Industry, Phone 
                          FROM Account 
                          ORDER BY Name 
                          LIMIT :pSize 
                          OFFSET :offsetValue];
                          
        return result;
    }
}