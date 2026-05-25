public with sharing class ToastController {

    @AuraEnabled
    public static void createAccount(String accName){
        Account acc = new Account(Name = accName);
        insert acc;
    }
}