public with sharing class CaseController {

    @AuraEnabled(cacheable=true)
    public static List<Case> getCases(){
        return [SELECT Id, Subject, Description, Priority FROM Case LIMIT 20];
    }
}