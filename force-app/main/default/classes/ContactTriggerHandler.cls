public class ContactTriggerHandler {
    
    @AuraEnabled(cacheable = true)
    public static List<Contact> getContactList(){
        List<Contact> lstCon = [SELECT Id,Account.Name,Title, AccountId, LastName,Phone,Email,Rank__c,Picture__c FROM Contact LIMIT 100];
        return lstCon;
    }


    @AuraEnabled(cacheable = true)
    public static List<Contact> getContactListByAccountId(Id accountId){
        List<Contact> lstCon = [SELECT Id,Name,FirstName,LastName,Title,Phone,Email FROM Contact WHERE AccountId = :accountId];
        return lstCon;
    }
}