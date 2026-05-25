//Class to populate Zone and Sales Manager on Account as per ticket 22333
public class AccountPopulateSalesHierarchy {
    public class AccountInfo {
        @InvocableVariable(label='Accounts' required = true)
        public List<Account> lstAccounts;

        @InvocableVariable(label='ZM Owner Codes' required = true)
        public List<String> lstZmOwnerCode;
    }

    @InvocableMethod(label='populateHierachy')
    public static void populateHierachy(List<AccountInfo> lstAccountInfo ) {
       
        map<String, User> mapNavUserCode_User = new map<String, User>();
        map<String, User> mapParenRoleName_User = new map<String, User>();
        set<Id> setParentRoleId = new set<Id>();
        List<Account> lstAccountsToUpdate = new List<Account>();
        User objUserInfo;

        if(lstAccountInfo.isEmpty())
            return;
        try {
        //Get all users with matching Nav User Code
        for(User objUser : [    SELECT Id, Name, NAV_User_Code__c, UserRole.Name, UserRole.ParentRoleId, UserRole.ParentRole.DeveloperName 
                                FROM User 
                                WHERE isActive = true 
                                AND NAV_User_Code__c != ''
                                AND NAV_User_Code__c IN: lstAccountInfo[0].lstZmOwnerCode
                                AND (UserRole.Name LIKE '%Zone Manager%' OR UserRole.Name LIKE '%Coordinator%')]) {

            mapNavUserCode_User.put(objUser.NAV_User_Code__c, objUser);
            setParentRoleId.add(objUser.UserRole.ParentRoleId);
        }

        //Get all parent users
        for(User objUser : [    SELECT Id, Name, UserRole.DeveloperName 
                                FROM User 
                                WHERE UserRoleId IN: setParentRoleId
                                AND IsActive = TRUE 
                                ORDER BY CreatedDate ASC]) {
            
            if(!mapParenRoleName_User.containskey(objUser.UserRole.DeveloperName))
                mapParenRoleName_User.put(objUser.UserRole.DeveloperName, objUser);
        }

        //Iterate on all accounts to assign owner, zone manager and sales manager based on ZM Owner Code on Account
        for(Account objAccount : lstAccountInfo[0].lstAccounts) {

            if(String.isBlank(objAccount.ZM_Owner_Code__c)) {

                objAccount.Zone_Manager__c = '';
                objAccount.Sales_Manager__c = '';
            }
            else {

                if(mapNavUserCode_User.containskey(objAccount.ZM_Owner_Code__c)) {
                    
                    objUserInfo = mapNavUserCode_User.get(objAccount.ZM_Owner_Code__c);
                    objAccount.Zone_Manager__c = objUserInfo.Id;
                    objAccount.OwnerId = objUserInfo.Id;
                    objAccount.Sales_Manager__c = mapParenRoleName_User.containskey(objUserInfo.UserRole.ParentRole.DeveloperName) ? mapParenRoleName_User.get(objUserInfo.UserRole.ParentRole.DeveloperName).Id : '';
                }
            }

            lstAccountsToUpdate.add(objAccount);
        }

        Database.update(lstAccountsToUpdate);

        }catch(Exception e) {


        }

    }
}