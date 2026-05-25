public with sharing class TaskController {

    @AuraEnabled(cacheable=true)
    public static List<Task> getTasksBySubject(String subjectString){
        return [SELECT Id, Subject, Description, Priority FROM Task WHERE Subject LIKE :('%' + subjectString + '%') LIMIT 10];
    }
}