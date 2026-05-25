public with sharing class RelatedRecordsController {

    @AuraEnabled(cacheable=true)
    public static List<sObject> getRelatedRecords(Id recordId, String childObjectApiName, String lookUpFieldApiName, String fields){
        String queryString = 'SELECT ' 
        + fields + 
        ' FROM ' + 
        childObjectApiName + 
        ' WHERE ' + 
        lookUpFieldApiName + ' = :recordId';
        return Database.query(queryString);
    }
}