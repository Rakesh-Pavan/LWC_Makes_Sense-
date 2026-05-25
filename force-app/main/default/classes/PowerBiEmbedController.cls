public with sharing class PowerBiEmbedController {
    
    @AuraEnabled(cacheable=true)
    public static PowerBIData getPowerBIToken() {
        PowerBIData configData = new PowerBIData();
        
        try {
            // Fetch the Auth Provider ID dynamically
            AuthProvider authProv = [SELECT Id FROM AuthProvider WHERE DeveloperName = 'PowerBI_AzureAD' LIMIT 1];
            
            // Get the Access Token for the currently logged-in user
            // 'Open ID Connect' is the standard provider type name string required here            
            String accessToken = Auth.AuthToken.getAccessToken(authProv.Id, 'Open ID Connect');

            if (String.isBlank(accessToken)) {
                // Attempt refresh before failing
                Auth.AuthToken.refreshAccessToken(authProv.Id, 'Open ID Connect', null);
                accessToken = Auth.AuthToken.getAccessToken(authProv.Id, 'Open ID Connect');
            }

            if (String.isBlank(accessToken)) {
                throw new AuraHandledException('No Power BI access token found. Please authenticate.');
            }


            configData.accessToken = accessToken;
            return configData;
            
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving token: ' + e.getMessage());
        }
    }
    
    // Wrapper class to hold data
    public class PowerBIData {
        @AuraEnabled public String accessToken;
    }
}