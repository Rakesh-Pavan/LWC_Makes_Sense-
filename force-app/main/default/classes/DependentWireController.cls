public with sharing class DependentWireController {
   @AuraEnabled(cacheable=true)
    public static List<Task> getTasksByAccountName(String accountName){
        return [SELECT Id, Subject, Description,ActivityDate, Priority FROM Task WHERE What.Name = :accountName];
    }
}